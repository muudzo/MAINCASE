/* Reactive State Store with localStorage persistence & Remote Household Hooks */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'exploding_plate_state_exp_v1';

  const DEFAULT_STATE = {
    screen: 'welcome',
    history: [],
    phaseId: 'fase-1',
    pendingPhaseId: 'fase-1',
    activeProteinTier: 'all', // 'all' | 'hoog' | 'gemiddeld' | 'licht'
    selectedRecipeId: 'drinkyoghurt',
    otherRecipesFilter: 'all', // 'all' | 'hoog' | 'gemiddeld' | 'licht'
    dismissedRecipeIds: [], // recipes removed one at a time from swipe deck
    swipeHistory: [], // [{ type: 'dismiss' | 'like', recipeId }]
    customProteinGoal: null, // null = smart phase default
    plateExploded: false,
    selectedIngredientId: null,
    shoppingMealIds: [],
    shoppingViewMode: 'meals', // 'meals' | 'ingredients'
    selectedStore: 'ah', // 'ah' | 'jumbo'
    storeCompactMode: false,
    checkedProductIds: [],
    customHouseholdItems: [], // [{ id, name, qty, addedBy, checked }]
    household: {
      code: '',
      memberName: 'Ik',
      panelOpen: false,
      syncStatus: 'idle', // 'idle' | 'syncing' | 'synced' | 'local' | 'error'
      lastSyncedAt: null,
      lastUpdatedBy: ''
    },
    activeCookingRecipeId: null,
    cookingMode: 'list',
    cookingStepIndex: 0,
    cookedRecipeIds: [],
    completedCookSteps: {}
  };

  function loadPersisted() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return typeof parsed === 'object' && parsed !== null ? parsed : {};
    } catch (_) {
      return {};
    }
  }

  function savePersisted(state) {
    try {
      const toSave = {
        phaseId: state.phaseId,
        activeProteinTier: state.activeProteinTier,
        selectedRecipeId: state.selectedRecipeId,
        dismissedRecipeIds: state.dismissedRecipeIds,
        customProteinGoal: state.customProteinGoal,
        shoppingMealIds: state.shoppingMealIds,
        shoppingViewMode: state.shoppingViewMode,
        selectedStore: state.selectedStore,
        storeCompactMode: state.storeCompactMode,
        checkedProductIds: state.checkedProductIds,
        customHouseholdItems: state.customHouseholdItems,
        household: {
          code: (state.household && state.household.code) || '',
          memberName: (state.household && state.household.memberName) || 'Ik',
          panelOpen: false,
          syncStatus: (state.household && state.household.code) ? 'synced' : 'idle',
          lastSyncedAt: (state.household && state.household.lastSyncedAt) || null,
          lastUpdatedBy: (state.household && state.household.lastUpdatedBy) || ''
        },
        activeCookingRecipeId: state.activeCookingRecipeId,
        cookedRecipeIds: state.cookedRecipeIds,
        completedCookSteps: state.completedCookSteps
      };
      global.localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch (_) {
      /* Ignore storage quota errors */
    }
  }

  const persisted = loadPersisted();
  const state = Object.assign({}, DEFAULT_STATE, persisted, {
    screen: 'welcome',
    history: [],
    pendingPhaseId: persisted.phaseId || DEFAULT_STATE.phaseId,
    swipeHistory: [],
    household: Object.assign({}, DEFAULT_STATE.household, persisted.household || {}, {
      panelOpen: false
    })
  });

  const listeners = new Set();
  const grocerySyncListeners = new Set();

  function notify(options) {
    savePersisted(state);
    listeners.forEach((fn) => fn(state));
    if (options && options.syncHousehold) {
      grocerySyncListeners.forEach((fn) => fn(state));
    }
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function subscribeGroceryMutations(fn) {
    grocerySyncListeners.add(fn);
    return () => grocerySyncListeners.delete(fn);
  }

  function getState() {
    return state;
  }

  function setState(patch, options) {
    Object.assign(state, patch);
    notify(options);
  }

  function updateHouseholdMeta(patch) {
    state.household = Object.assign({}, state.household, patch);
    notify();
  }

  function navigate(nextScreen, patch) {
    if (state.screen && state.screen !== nextScreen) {
      state.history = state.history.slice(-10).concat(state.screen);
    }
    state.screen = nextScreen;
    if (patch) {
      Object.assign(state, patch);
    }
    notify();
  }

  function goBack(fallbackScreen) {
    const prev = state.history.pop();
    state.screen = prev || fallbackScreen || 'recipes';
    notify();
  }

  /* Swipe Deck Actions */
  function getActiveSwipeDeck(phaseId, tierId) {
    const pId = phaseId || state.phaseId;
    const tId = tierId || state.activeProteinTier || 'all';
    const allMatching = global.AppData.getRecipesForPhaseAndProtein(pId, tId);
    const dismissed = new Set(state.dismissedRecipeIds || []);
    return allMatching.filter((r) => !dismissed.has(r.id));
  }

  function dismissRecipe(recipeId) {
    if (!recipeId) return;
    if (!state.dismissedRecipeIds.includes(recipeId)) {
      state.dismissedRecipeIds = state.dismissedRecipeIds.concat(recipeId);
    }
    state.swipeHistory = state.swipeHistory.slice(-20).concat({ type: 'dismiss', recipeId });
    notify();
  }

  function likeSwipeRecipe(recipeId) {
    if (!recipeId) return false;
    const wasAlreadyAdded = state.shoppingMealIds.includes(recipeId);
    if (!wasAlreadyAdded) {
      state.shoppingMealIds = state.shoppingMealIds.concat(recipeId);
    }
    if (!state.dismissedRecipeIds.includes(recipeId)) {
      state.dismissedRecipeIds = state.dismissedRecipeIds.concat(recipeId);
    }
    state.swipeHistory = state.swipeHistory.slice(-20).concat({
      type: 'like',
      recipeId,
      wasAlreadyAdded
    });
    notify({ syncHousehold: !wasAlreadyAdded });
    return !wasAlreadyAdded;
  }

  function undoLastSwipe() {
    const last = state.swipeHistory.pop();
    if (!last) return null;
    state.dismissedRecipeIds = state.dismissedRecipeIds.filter((id) => id !== last.recipeId);
    let removedFromShopping = false;
    if (last.type === 'like' && !last.wasAlreadyAdded) {
      state.shoppingMealIds = state.shoppingMealIds.filter((id) => id !== last.recipeId);
      removedFromShopping = true;
    }
    notify({ syncHousehold: removedFromShopping });
    return last;
  }

  function restoreDismissedRecipes(phaseId) {
    const targetPhase = phaseId || state.phaseId;
    const phaseIds = new Set(global.AppData.getRecipesForPhase(targetPhase).map((r) => r.id));
    state.dismissedRecipeIds = state.dismissedRecipeIds.filter((id) => !phaseIds.has(id));
    state.swipeHistory = [];
    notify();
  }

  /* Shopping & Household Actions */
  function addMealToShopping(recipeId) {
    if (!state.shoppingMealIds.includes(recipeId)) {
      state.shoppingMealIds = state.shoppingMealIds.concat(recipeId);
      notify({ syncHousehold: true });
      return true;
    }
    return false;
  }

  function removeMealFromShopping(recipeId) {
    state.shoppingMealIds = state.shoppingMealIds.filter((id) => id !== recipeId);
    notify({ syncHousehold: true });
  }

  function loadDefaultDayMeals() {
    const phaseRecipes = global.AppData.getRecipesForPhase(state.phaseId);
    const hoog = phaseRecipes.filter((r) => r.proteinTier === 'hoog').slice(0, 2);
    const mid = phaseRecipes.filter((r) => r.proteinTier === 'gemiddeld').slice(0, 1);
    const licht = phaseRecipes.filter((r) => r.proteinTier === 'licht').slice(0, 1);
    const chosen = [...hoog, ...mid, ...licht].map((r) => r.id);
    state.shoppingMealIds = chosen.length ? chosen : phaseRecipes.slice(0, 4).map((r) => r.id);
    state.checkedProductIds = [];
    notify({ syncHousehold: true });
  }

  function toggleProductChecked(productId) {
    if (state.checkedProductIds.includes(productId)) {
      state.checkedProductIds = state.checkedProductIds.filter((id) => id !== productId);
    } else {
      state.checkedProductIds = state.checkedProductIds.concat(productId);
    }
    notify({ syncHousehold: true });
  }

  function addCustomHouseholdItem(name, qty) {
    const cleanName = String(name || '').trim();
    if (!cleanName) return false;
    const item = {
      id: `item_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      name: cleanName.slice(0, 60),
      qty: String(qty || '').trim().slice(0, 24),
      addedBy: (state.household && state.household.memberName) || 'Ik',
      checked: false
    };
    state.customHouseholdItems = state.customHouseholdItems.concat(item);
    notify({ syncHousehold: true });
    return true;
  }

  function toggleCustomHouseholdItem(itemId) {
    state.customHouseholdItems = state.customHouseholdItems.map((it) =>
      it.id === itemId ? Object.assign({}, it, { checked: !it.checked }) : it
    );
    notify({ syncHousehold: true });
  }

  function removeCustomHouseholdItem(itemId) {
    state.customHouseholdItems = state.customHouseholdItems.filter((it) => it.id !== itemId);
    notify({ syncHousehold: true });
  }

  function applyRemoteHouseholdSnapshot(snapshot, mode) {
    if (!snapshot || typeof snapshot !== 'object') return;
    if (Array.isArray(snapshot.shoppingMealIds)) {
      state.shoppingMealIds = snapshot.shoppingMealIds;
    }
    if (Array.isArray(snapshot.checkedProductIds)) {
      state.checkedProductIds = snapshot.checkedProductIds;
    }
    if (Array.isArray(snapshot.customHouseholdItems)) {
      state.customHouseholdItems = snapshot.customHouseholdItems;
    }
    if (snapshot.selectedStore === 'ah' || snapshot.selectedStore === 'jumbo') {
      state.selectedStore = snapshot.selectedStore;
    }
    state.household = Object.assign({}, state.household, {
      code: snapshot.code || state.household.code,
      syncStatus: mode === 'local' ? 'local' : 'synced',
      lastSyncedAt: snapshot.updatedAt || new Date().toISOString(),
      lastUpdatedBy: snapshot.updatedBy || state.household.lastUpdatedBy || ''
    });
    notify(); // deliberately no syncHousehold flag to avoid push loop
  }

  function toggleCookStep(recipeId, stepIndex) {
    const current = state.completedCookSteps[recipeId] || [];
    const next = current.includes(stepIndex)
      ? current.filter((i) => i !== stepIndex)
      : current.concat(stepIndex);
    state.completedCookSteps = Object.assign({}, state.completedCookSteps, {
      [recipeId]: next
    });
    notify();
  }

  function getAggregatedProductIds() {
    const seen = new Set();
    const ids = [];
    state.shoppingMealIds.forEach((mealId) => {
      const recipe = global.AppData.getRecipeById(mealId);
      if (!recipe) return;
      recipe.ingredients.forEach((ing) => {
        if (!seen.has(ing.productId)) {
          seen.add(ing.productId);
          ids.push(ing.productId);
        }
      });
    });
    return ids;
  }

  function getAggregatedIngredientAmounts() {
    const map = new Map();
    state.shoppingMealIds.forEach((mealId) => {
      const recipe = global.AppData.getRecipeById(mealId);
      if (!recipe) return;
      recipe.ingredients.forEach((ing) => {
        if (!map.has(ing.productId)) {
          map.set(ing.productId, []);
        }
        map.get(ing.productId).push(String(ing.amount || '').trim());
      });
    });

    const formatted = {};
    map.forEach((amounts, pid) => {
      const unitTotals = new Map();
      const extras = [];
      amounts.forEach((raw) => {
        const match = raw.match(/^(\d+(?:[.,]\d+)?)\s*(.+)$/);
        if (match) {
          const val = parseFloat(match[1].replace(',', '.'));
          const unitKey = match[2].trim().toLowerCase();
          unitTotals.set(unitKey, (unitTotals.get(unitKey) || 0) + val);
        } else if (raw) {
          extras.push(raw);
        }
      });

      const parts = [];
      unitTotals.forEach((total, unit) => {
        const displayVal = Number.isInteger(total) ? String(total) : String(total).replace('.', ',');
        const labelUnit =
          unit === 'stuk' && total > 1
            ? 'stuks'
            : unit === 'blokje' && total > 1
              ? 'blokjes'
              : unit === 'druppel' && total > 1
                ? 'druppels'
                : unit;
        parts.push(`${displayVal} ${labelUnit}`);
      });
      parts.push(...extras);
      formatted[pid] = parts.join(' + ');
    });
    return formatted;
  }

  function markRecipeCooked(recipeId) {
    if (!state.cookedRecipeIds.includes(recipeId)) {
      state.cookedRecipeIds = state.cookedRecipeIds.concat(recipeId);
      notify();
    }
  }

  function resetAll() {
    Object.assign(state, DEFAULT_STATE, {
      history: [],
      dismissedRecipeIds: [],
      swipeHistory: [],
      shoppingMealIds: [],
      checkedProductIds: [],
      customHouseholdItems: [],
      cookedRecipeIds: [],
      completedCookSteps: {},
      household: Object.assign({}, DEFAULT_STATE.household)
    });
    notify();
  }

  global.AppState = {
    getState,
    setState,
    updateHouseholdMeta,
    subscribe,
    subscribeGroceryMutations,
    navigate,
    goBack,
    getActiveSwipeDeck,
    dismissRecipe,
    likeSwipeRecipe,
    undoLastSwipe,
    restoreDismissedRecipes,
    addMealToShopping,
    removeMealFromShopping,
    loadDefaultDayMeals,
    toggleProductChecked,
    addCustomHouseholdItem,
    toggleCustomHouseholdItem,
    removeCustomHouseholdItem,
    applyRemoteHouseholdSnapshot,
    toggleCookStep,
    markRecipeCooked,
    getAggregatedProductIds,
    getAggregatedIngredientAmounts,
    resetAll
  };
})(window);
