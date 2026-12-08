/* Main App Router, Bottom Navigation & UI Feedback Controller */

(function (global) {
  'use strict';

  const mainEl = document.getElementById('app-main');
  const bottomNavEl = document.getElementById('bottom-nav');
  const shoppingBadgeEl = document.getElementById('nav-shopping-badge');
  const toastEl = document.getElementById('app-toast');
  const statusTimeEl = document.getElementById('status-time');

  let toastTimeout = null;
  let lastScreen = null;
  let lastRecipeId = null;
  let lastPlateExploded = null;
  let lastIngredientId = null;
  let lastShoppingCount = null;

  const HIDE_NAV_SCREENS = new Set(['welcome', 'phase-select', 'other-recipes']);

  function showToast(message) {
    if (!toastEl) return;
    toastEl.textContent = message;
    toastEl.classList.add('is-visible');
    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(() => {
      toastEl.classList.remove('is-visible');
    }, 2400);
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

    const count = state.shoppingMealIds ? state.shoppingMealIds.length : 0;
    if (shoppingBadgeEl) {
      shoppingBadgeEl.textContent = String(count);
      shoppingBadgeEl.classList.toggle('is-hidden', count === 0);
    }
  }

  function renderScreenHtml(state) {
    switch (state.screen) {
      case 'welcome':
        return global.AppViews.welcome.renderWelcome(state);
      case 'phase-select':
        return global.AppViews.welcome.renderPhaseSelect(state);
      case 'recipes':
        return global.AppViews.recipes.renderRecipes(state);
      case 'other-recipes':
        return global.AppViews.recipes.renderOtherRecipes(state);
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
    const isSamePlateOnlyToggle =
      state.screen === 'exploding-plate' &&
      lastScreen === 'exploding-plate' &&
      lastRecipeId === state.selectedRecipeId &&
      lastIngredientId === state.selectedIngredientId &&
      lastShoppingCount === state.shoppingMealIds.length &&
      lastPlateExploded !== state.plateExploded;

    updateBottomNav(state);

    /* Preserve DOM node when toggling plateExploded so CSS spring transition plays smoothly */
    if (isSamePlateOnlyToggle) {
      const stage = document.getElementById('plate-stage');
      if (stage) {
        stage.classList.toggle('is-exploded', Boolean(state.plateExploded));
        const cardBtn = stage.querySelector('.plate-card');
        if (cardBtn) {
          cardBtn.setAttribute('aria-expanded', String(Boolean(state.plateExploded)));
        }
        const hint = stage.querySelector('.plate-card__hint');
        if (hint) {
          hint.textContent = state.plateExploded
            ? 'Ingrediënten inklappen'
            : 'Tik voor ingrediënten';
        }
        lastPlateExploded = state.plateExploded;
        return;
      }
    }

    const screenChanged = lastScreen !== state.screen;
    mainEl.innerHTML = renderScreenHtml(state);
    if (screenChanged) {
      mainEl.scrollTop = 0;
    }

    lastScreen = state.screen;
    lastRecipeId = state.selectedRecipeId;
    lastPlateExploded = state.plateExploded;
    lastIngredientId = state.selectedIngredientId;
    lastShoppingCount = state.shoppingMealIds.length;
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
        global.AppState.navigate('cooking');
      }
    });
  }

  function init() {
    global.AppUI = { showToast };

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
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
