/* Main App Router, Bottom Navigation, Bottom Sheets & UI Feedback Controller */

(function (global) {
  'use strict';

  const mainEl = document.getElementById('app-main');
  const bottomNavEl = document.getElementById('bottom-nav');
  const shoppingBadgeEl = document.getElementById('nav-shopping-badge');
  const sheetLayerEl = document.getElementById('app-sheet-layer');
  const toastEl = document.getElementById('app-toast');
  const statusTimeEl = document.getElementById('status-time');

  let toastTimeout = null;
  let lastScreen = null;
  let lastRecipeId = null;
  let lastPlateExploded = null;
  let lastIngredientId = null;
  let lastStore = null;
  let lastShoppingCount = null;
  let lastSheet = null;

  const HIDE_NAV_SCREENS = new Set(['welcome', 'phase-select']);
  const preloadedImages = new Map();

  function preloadImageUrl(src) {
    if (!src || preloadedImages.has(src)) return;
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    preloadedImages.set(src, img);
    if (typeof img.decode === 'function') {
      img.decode().catch(() => {});
    }
  }

  function preloadAppImages() {
    if (!global.AppData) return;
    const priorityUrls = new Set(['assets/images/woven-mat-ring.webp']);
    const secondaryUrls = new Set();

    (global.AppData.RECIPES || []).forEach((r) => {
      if (r.image) priorityUrls.add(r.image);
      if (r.bowlImage) priorityUrls.add(r.bowlImage);
      (r.cookSteps || []).forEach((cs) => {
        if (cs.image) secondaryUrls.add(cs.image);
      });
      if (r.cookDone && r.cookDone.image) {
        secondaryUrls.add(r.cookDone.image);
      }
    });

    Object.values(global.AppData.PRODUCTS || {}).forEach((p) => {
      if (p.culinaryImage) priorityUrls.add(p.culinaryImage);
      if (p.ah && p.ah.image) secondaryUrls.add(p.ah.image);
      if (p.jumbo && p.jumbo.image) secondaryUrls.add(p.jumbo.image);
    });

    (global.AppData.PHASES || []).forEach((ph) => {
      if (ph.image) secondaryUrls.add(ph.image);
    });

    priorityUrls.forEach(preloadImageUrl);

    const warmSecondary = () => secondaryUrls.forEach(preloadImageUrl);
    if (typeof global.requestIdleCallback === 'function') {
      global.requestIdleCallback(warmSecondary, { timeout: 1200 });
    } else {
      setTimeout(warmSecondary, 350);
    }
  }

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2200);
  }

  function updateStatusClock() {
    if (!statusTimeEl) return;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');
    statusTimeEl.textContent = `${hh}:${mm}`;
  }

  function updateBottomNav(state) {
    if (!bottomNavEl) return;

    if (HIDE_NAV_SCREENS.has(state.screen)) {
      bottomNavEl.classList.add('is-hidden');
    } else {
      bottomNavEl.classList.remove('is-hidden');
    }

    let activeTab = 'recipes';
    if (state.screen === 'shopping' || state.screen === 'store') {
      activeTab = 'shopping';
    } else if (state.screen === 'cooking') {
      activeTab = 'cooking';
    }

    bottomNavEl.querySelectorAll('.bottom-nav__item').forEach((btn) => {
      const isActive = btn.dataset.nav === activeTab;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-current', isActive ? 'page' : 'false');
    });

    const mealCount = state.shoppingMealIds ? state.shoppingMealIds.length : 0;
    const customCount = state.customHouseholdItems ? state.customHouseholdItems.length : 0;
    const badgeCount = mealCount + customCount;
    if (shoppingBadgeEl) {
      shoppingBadgeEl.textContent = String(badgeCount);
      shoppingBadgeEl.classList.toggle('is-hidden', badgeCount === 0);
    }
  }

  function renderScreenHtml(state) {
    switch (state.screen) {
      case 'welcome':
        return global.AppViews.welcome.renderWelcome(state);
      case 'phase-select':
        return global.AppViews.welcome.renderPhaseSelect(state);
      case 'recipes':
      case 'other-recipes':
        return global.AppViews.recipes.renderRecipes(state);
      case 'exploding-plate':
        return global.AppViews.explodingPlate.render(state);
      case 'shopping':
        return global.AppViews.shopping.renderShopping(state);
      case 'store':
        return global.AppViews.shopping.renderStore(state);
      case 'cooking':
        return global.AppViews.cooking.render(state);
      default:
        return global.AppViews.welcome.renderWelcome(state);
    }
  }

  function render(state) {
    const isSamePlateScreen =
      state.screen === 'exploding-plate' &&
      lastScreen === 'exploding-plate' &&
      lastRecipeId === state.selectedRecipeId;

    updateBottomNav(state);

    if (global.AppViews.sheets) {
      global.AppViews.sheets.render(sheetLayerEl, state);
    }

    /* Preserve DOM inside Exploded View so spring burst, spotlight, reassemble, and store morph animate at 60fps */
    if (isSamePlateScreen && global.AppViews.explodingPlate.syncDOM) {
      global.AppViews.explodingPlate.syncDOM(mainEl, state, {
        plateExploded: lastPlateExploded,
        selectedIngredientId: lastIngredientId,
        selectedStore: lastStore,
        shoppingCount: lastShoppingCount
      });
      lastPlateExploded = state.plateExploded;
      lastIngredientId = state.selectedIngredientId;
      lastStore = state.selectedStore;
      lastShoppingCount = state.shoppingMealIds.length;
      lastSheet = state.activeSheet;
      return;
    }

    if (lastScreen === 'exploding-plate' && state.screen !== 'exploding-plate') {
      if (global.AppViews.explodingPlate.cleanup) {
        global.AppViews.explodingPlate.cleanup();
      }
    }
    if (lastScreen === 'recipes' && state.screen !== 'recipes') {
      if (global.AppViews.recipes.cleanup) {
        global.AppViews.recipes.cleanup();
      }
    }

    const screenChanged = lastScreen !== state.screen;
    const prevScrollTop = mainEl.scrollTop;
    mainEl.innerHTML = renderScreenHtml(state);
    if (screenChanged) {
      mainEl.scrollTop = 0;
      if (typeof global.scrollTo === 'function') {
        global.scrollTo(0, 0);
      }
    } else {
      const activeSection = mainEl.querySelector('.screen');
      if (activeSection) activeSection.style.animation = 'none';
      if (lastSheet !== state.activeSheet) {
        mainEl.scrollTop = prevScrollTop;
      }
    }

    if (state.screen === 'exploding-plate' && global.AppViews.explodingPlate.mount) {
      global.AppViews.explodingPlate.mount(mainEl, state);
    } else if (state.screen === 'recipes' && global.AppViews.recipes.mount) {
      global.AppViews.recipes.mount(mainEl, state);
    }

    lastScreen = state.screen;
    lastRecipeId = state.selectedRecipeId;
    lastPlateExploded = state.plateExploded;
    lastIngredientId = state.selectedIngredientId;
    lastStore = state.selectedStore;
    lastShoppingCount = state.shoppingMealIds.length;
    lastSheet = state.activeSheet;
  }

  function bindGlobalNav() {
    if (!bottomNavEl) return;
    bottomNavEl.addEventListener('click', (e) => {
      const btn = e.target.closest('.bottom-nav__item');
      if (!btn) return;
      const targetTab = btn.dataset.nav;
      if (targetTab === 'recipes') {
        global.AppState.navigate('recipes');
      } else if (targetTab === 'shopping') {
        global.AppState.navigate('shopping');
      } else if (targetTab === 'cooking') {
        global.AppState.navigate('cooking', { cookingMode: 'list', cookingReturnScreen: null });
      }
    });
  }

  function init() {
    global.AppUI = { showToast };

    global.AppViews.sheets.bindEvents(sheetLayerEl);
    global.AppViews.welcome.bindEvents(mainEl);
    global.AppViews.recipes.bindEvents(mainEl);
    global.AppViews.explodingPlate.bindEvents(mainEl);
    global.AppViews.shopping.bindEvents(mainEl);
    global.AppViews.cooking.bindEvents(mainEl);
    bindGlobalNav();

    updateStatusClock();
    setInterval(updateStatusClock, 30000);

    global.AppState.subscribe(render);
    render(global.AppState.getState());
    if (global.HouseholdSync && global.HouseholdSync.init) {
      global.HouseholdSync.init();
    }
    preloadAppImages();
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
