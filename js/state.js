/* Reactive State Store with localStorage persistence */

(function (global) {
  'use strict';

  const STORAGE_KEY = 'exploding_plate_state_v2';

  const DEFAULT_STATE = {
    screen: 'welcome',
    history: [],
    phaseId: 'fase-1',
    pendingPhaseId: 'fase-1',
    activeMealMoment: 'ontbijt',
    selectedRecipeId: 'vanillekwark',
    otherRecipesFilter: 'recommended', // 'recommended' | 'all'
    plateExploded: false,
    selectedIngredientId: null,
    shoppingMealIds: [], // starts empty like Booschaapen sectie (247:1117); users can add meals or load sample day
    shoppingViewMode: 'meals', // 'meals' (244:453) | 'ingredients' (247:1016)
    selectedStore: 'ah', // 'ah' (244:505) | 'jumbo' (272:635)
    storeCompactMode: false, // toggle matching 272:812 compact Jumbo cards
    checkedProductIds: [],
    activeCookingRecipeId: null,
    cookingMode: 'list', // 'list' (Wat gaan we koken?) | 'steps' (Step by step)
    cookingStepIndex: 0,
    cookedRecipeIds: [],
    completedCookSteps: {} // { [recipeId]: [stepIndex, ...] }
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
        activeMealMoment: state.activeMealMoment,
        selectedRecipeId: state.selectedRecipeId,
        shoppingMealIds: state.shoppingMealIds,
        shoppingViewMode: state.shoppingViewMode,
        selectedStore: state.selectedStore,
        storeCompactMode: state.storeCompactMode,
        checkedProductIds: state.checkedProductIds,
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
    pendingPhaseId: persisted.phaseId || DEFAULT_STATE.phaseId
  });

  const listeners = new Set();

  function notify() {
    savePersisted(state);
    listeners.forEach((fn) => fn(state));
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function getState() {
    return state;
  }

  function setState(patch) {
    Object.assign(state, patch);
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

  function addMealToShopping(recipeId) {
    if (!state.shoppingMealIds.includes(recipeId)) {
      state.shoppingMealIds = state.shoppingMealIds.concat(recipeId);
      notify();
      return true;
    }
    return false;
  }

  function removeMealFromShopping(recipeId) {
    state.shoppingMealIds = state.shoppingMealIds.filter((id) => id !== recipeId);
    notify();
  }

  function loadDefaultDayMeals() {
    const phaseRecipes = global.AppData.getRecipesForPhase(state.phaseId);
    const moments = ['ontbijt', 'lunch', 'avondeten', 'tussendoor'];
    const ids = moments
      .map((m) => {
        const match = phaseRecipes.find((r) => r.moment === m && r.recommended) || phaseRecipes.find((r) => r.moment === m);
        return match ? match.id : null;
      })
      .filter(Boolean);
    state.shoppingMealIds = ids;
    state.checkedProductIds = [];
    notify();
  }

  function toggleProductChecked(productId) {
    if (state.checkedProductIds.includes(productId)) {
      state.checkedProductIds = state.checkedProductIds.filter((id) => id !== productId);
    } else {
      state.checkedProductIds = state.checkedProductIds.concat(productId);
    }
    notify();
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
      shoppingMealIds: [],
      checkedProductIds: [],
      cookedRecipeIds: [],
      completedCookSteps: {}
    });
    notify();
  }

  global.AppState = {
    getState,
    setState,
    subscribe,
    navigate,
    goBack,
    addMealToShopping,
    removeMealFromShopping,
    loadDefaultDayMeals,
    toggleProductChecked,
    toggleCookStep,
    markRecipeCooked,
    getAggregatedProductIds,
    getAggregatedIngredientAmounts,
    resetAll
  };
})(window);
