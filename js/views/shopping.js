/* Boodschappen (List-First), Household Presence Pill & Mijn Winkel (Store Mode) */

(function (global) {
  'use strict';

  const ICONS = {
    users: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="2"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    chevronRight: `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 4l4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    compact: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
    large: `<svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="3" y="4" width="18" height="7" rx="2" stroke="currentColor" stroke-width="2"/><rect x="3" y="14" width="18" height="7" rx="2" stroke="currentColor" stroke-width="2"/></svg>`,
    cart: `<svg class="shopping-empty__cart" width="64" height="58" viewBox="0 0 164 148" fill="none" aria-hidden="true"><path d="M12 14H34L54 96C55.5 102 61 106 67 106H126C132 106 137.5 102 139 96L150 46H42" stroke="currentColor" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="64" cy="130" r="10" stroke="currentColor" stroke-width="4.5"/><circle cx="122" cy="130" r="10" stroke="currentColor" stroke-width="4.5"/></svg>`
  };

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderHouseholdPill(state) {
    const hh = state.household || {};
    if (hh.code) {
      return `
        <button
          type="button"
          class="pill-btn pill-btn--live"
          data-action="open-household-sheet"
          aria-label="Huishouden ${escapeHtml(hh.code)} beheren"
        >
          <span class="sync-dot ${hh.syncStatus === 'syncing' ? 'sync-dot--syncing' : ''}" aria-hidden="true"></span>
          <span>${escapeHtml(hh.code)}</span>
        </button>
      `;
    }
    return `
      <button
        type="button"
        class="pill-btn"
        data-action="open-household-sheet"
        aria-label="Samen boodschappen delen"
      >
        ${ICONS.users}
        <span>Delen</span>
      </button>
    `;
  }

  function renderDailyStrip(state) {
    const day = global.AppData.calculateDayNutrition(
      state.shoppingMealIds,
      state.phaseId,
      state.customProteinGoal
    );
    const barWidth = Math.min(100, day.proteinPct);
    const isSuccess = day.proteinPct >= 100;

    return `
      <button
        type="button"
        class="daily-strip ${isSuccess ? 'daily-strip--success' : ''}"
        data-action="open-nutrition-sheet"
        aria-label="Dagvoeding en eiwitdoel bekijken"
      >
        <span class="daily-strip__label">
          <strong>${day.protein}</strong> / ${day.targetProtein}g eiwit
        </span>
        <span class="daily-strip__track" aria-hidden="true">
          <span class="meter-track">
            <span class="meter-fill ${isSuccess ? 'meter-fill--success' : ''}" style="width: ${barWidth}%;"></span>
          </span>
        </span>
        <span class="daily-strip__kcal">
          ${day.kcal} kcal ${ICONS.chevronRight}
        </span>
      </button>
    `;
  }

  function renderCustomItemsSection(state, options) {
    const items = state.customHouseholdItems || [];
    const hh = state.household || {};
    const isConnected = Boolean(hh.code);
    const myName = (hh.memberName || 'Ik').trim().toLowerCase();
    const showHeader = !options || options.showHeader !== false;

    const listHtml = items
      .map((it) => {
        const addedBy = String(it.addedBy || '').trim();
        const showAuthor = isConnected && addedBy && addedBy.toLowerCase() !== myName;
        const metaParts = [];
        if (it.qty) metaParts.push(escapeHtml(it.qty));
        if (showAuthor) metaParts.push(`door ${escapeHtml(addedBy)}`);

        return `
          <li class="custom-item-row ${it.checked ? 'is-checked' : ''}">
            <button
              type="button"
              class="custom-item-row__main"
              data-action="toggle-custom-item"
              data-item-id="${escapeHtml(it.id)}"
              aria-pressed="${Boolean(it.checked)}"
            >
              <span class="circle-check ${it.checked ? 'is-checked' : ''}" aria-hidden="true">${it.checked ? '✓' : ''}</span>
              <span class="custom-item-row__text">
                <span class="custom-item-row__name">${escapeHtml(it.name)}</span>
                ${metaParts.length ? `<span class="custom-item-row__meta">${metaParts.join(' · ')}</span>` : ''}
              </span>
            </button>
            <button
              type="button"
              class="custom-item-row__del"
              data-action="remove-custom-item"
              data-item-id="${escapeHtml(it.id)}"
              aria-label="Verwijder ${escapeHtml(it.name)}"
            >
              &times;
            </button>
          </li>
        `;
      })
      .join('');

    return `
      <div class="ingredient-group extra-items-group">
        ${showHeader ? '<h2 class="ingredient-group__title">Extra boodschappen</h2>' : ''}
        ${items.length ? `<ul class="custom-item-list">${listHtml}</ul>` : ''}
        <form class="custom-item-form" data-form="add-custom-item">
          <input
            type="text"
            class="field-input custom-item-form__name"
            name="itemName"
            placeholder="Voeg los product toe (bijv. bananen)…"
            maxlength="60"
            aria-label="Extra product naam"
          />
          <button type="submit" class="btn btn--outline btn--sm custom-item-form__btn">Toevoegen</button>
        </form>
      </div>
    `;
  }

  function renderShoppingEmpty(state) {
    return `
      <section class="screen screen--shopping" aria-label="Boodschappen">
        <div class="screen-topbar">
          <h1 class="screen-title">Boodschappen</h1>
          ${renderHouseholdPill(state)}
        </div>

        <div class="shopping-empty">
          ${ICONS.cart}
          <p class="shopping-empty__text">
            Nog geen boodschappen. Kies maaltijden of voeg losse producten toe.
          </p>

          <div class="shopping-empty__quickadd">
            ${renderCustomItemsSection(state, { showHeader: false })}
          </div>

          <div class="shopping-empty__actions">
            <button type="button" class="btn btn--primary" data-action="go-add-meal">
              + Recepten kiezen
            </button>
            <button type="button" class="btn btn--ghost btn--sm" data-action="load-sample-day">
              Of laad een voorbeeld-dag (4 recepten)
            </button>
          </div>
        </div>
      </section>
    `;
  }

  function renderShoppingPopulated(state) {
    const meals = (state.shoppingMealIds || []).map((id) => global.AppData.getRecipeById(id)).filter(Boolean);
    const productIds = global.AppState.getAggregatedProductIds();
    const customItems = state.customHouseholdItems || [];
    const totalGroceryCount = productIds.length + customItems.length;
    const viewMode = meals.length === 0 ? 'ingredients' : state.shoppingViewMode || 'ingredients';

    let contentHtml = '';

    if (viewMode === 'meals') {
      const mealCards = meals
        .map((meal) => {
          const n = meal.nutrition || { kcal: 0, protein: 0 };
          return `
            <div class="shopping-meal-card">
              <button
                type="button"
                class="shopping-meal-card__main"
                data-action="open-meal-plate"
                data-recipe-id="${meal.id}"
              >
                <span class="shopping-meal-card__thumb">
                  <img
                    class="shopping-meal-card__img ${meal.rotateImage ? 'img-rotate-90--thumb' : ''}"
                    src="${meal.image}"
                    alt="${meal.title}"
                  />
                </span>
                <span class="shopping-meal-card__body">
                  <span class="shopping-meal-card__name">${meal.title}</span>
                  <span class="shopping-meal-card__meta">
                    <strong>${n.protein}g eiwit</strong> · ${n.kcal} kcal · ${meal.prepTime}
                  </span>
                </span>
              </button>
              <button
                type="button"
                class="shopping-meal-card__remove"
                data-action="remove-shopping-meal"
                data-recipe-id="${meal.id}"
                aria-label="Verwijder ${meal.title}"
              >
                &times;
              </button>
            </div>
          `;
        })
        .join('');

      contentHtml = `
        <div class="shopping-meal-list">
          ${mealCards}
        </div>
        <div class="shopping-inline-add">
          <button type="button" class="btn btn--outline btn--sm" data-action="go-add-meal">
            + Meer recepten kiezen
          </button>
        </div>
      `;
    } else {
      const summedAmounts = global.AppState.getAggregatedIngredientAmounts
        ? global.AppState.getAggregatedIngredientAmounts()
        : {};

      const groupsHtml = global.AppData.AISLES.map((aisle) => {
        const items = productIds
          .map((pid) => global.AppData.PRODUCTS[pid])
          .filter((p) => p && p.aisle === aisle.id);

        if (!items.length) return '';

        const linesHtml = items
          .map(
            (prod) => `
              <li class="ingredient-line">
                <span>${prod.listName}</span>
                <span class="ingredient-line__qty">${summedAmounts[prod.id] || prod.listQty}</span>
              </li>
            `
          )
          .join('');

        return `
          <div class="ingredient-group">
            <h2 class="ingredient-group__title">${aisle.listHeading}</h2>
            <ul class="ingredient-lines">
              ${linesHtml}
            </ul>
          </div>
        `;
      }).join('');

      const noMealsNotice =
        meals.length === 0
          ? `
            <div class="card card--subtle shopping-notice">
              <span>Alleen losse boodschappen op je lijst.</span>
              <button type="button" class="shopping-notice__link" data-action="go-add-meal">+ Recepten</button>
            </div>
          `
          : '';

      contentHtml = `
        ${noMealsNotice}
        ${groupsHtml}
        ${renderCustomItemsSection(state, { showHeader: true })}
      `;
    }

    return `
      <section class="screen screen--shopping" aria-label="Boodschappen">
        <div class="screen-topbar">
          <h1 class="screen-title">Boodschappen</h1>
          ${renderHouseholdPill(state)}
        </div>

        ${meals.length > 0 ? renderDailyStrip(state) : ''}

        ${
          meals.length > 0
            ? `
              <div class="segmented shopping-segment" role="tablist" aria-label="Weergave boodschappenlijst">
                <button
                  type="button"
                  class="segmented__btn ${viewMode === 'ingredients' ? 'is-active' : ''}"
                  data-action="set-shopping-view"
                  data-mode="ingredients"
                  aria-selected="${viewMode === 'ingredients'}"
                >
                  Boodschappen (${totalGroceryCount})
                </button>
                <button
                  type="button"
                  class="segmented__btn ${viewMode === 'meals' ? 'is-active' : ''}"
                  data-action="set-shopping-view"
                  data-mode="meals"
                  aria-selected="${viewMode === 'meals'}"
                >
                  Recepten (${meals.length})
                </button>
              </div>
            `
            : ''
        }

        <div class="shopping-content">
          ${contentHtml}
        </div>

        <div class="sticky-cta-bar">
          <button type="button" class="btn btn--primary" data-action="start-shopping">
            Naar de winkel (${totalGroceryCount})
          </button>
        </div>
      </section>
    `;
  }

  function renderShopping(state) {
    const hasMeals = state.shoppingMealIds && state.shoppingMealIds.length > 0;
    const hasCustom = state.customHouseholdItems && state.customHouseholdItems.length > 0;
    if (!hasMeals && !hasCustom) {
      return renderShoppingEmpty(state);
    }
    return renderShoppingPopulated(state);
  }

  function renderStore(state) {
    const storeKey = state.selectedStore || 'ah';
    const compact = Boolean(state.storeCompactMode);
    const productIds = global.AppState.getAggregatedProductIds();
    const customItems = state.customHouseholdItems || [];
    const checkedProducts = productIds.filter((id) => state.checkedProductIds.includes(id)).length;
    const checkedCustom = customItems.filter((it) => it.checked).length;
    const totalCount = productIds.length + customItems.length;
    const checkedCount = checkedProducts + checkedCustom;
    const progressPct = totalCount > 0 ? Math.round((checkedCount / totalCount) * 100) : 0;
    const hh = state.household || {};
    const isConnected = Boolean(hh.code);
    const myName = (hh.memberName || 'Ik').trim().toLowerCase();

    const aislesHtml = global.AppData.AISLES.map((aisle) => {
      const items = productIds
        .map((pid) => global.AppData.PRODUCTS[pid])
        .filter((p) => p && p.aisle === aisle.id);

      if (!items.length) return '';
      const aisleChecked = items.filter((p) => state.checkedProductIds.includes(p.id)).length;

      const cardsHtml = items
        .map((prod) => {
          const storeProd = prod[storeKey] || prod.ah;
          const isChecked = state.checkedProductIds.includes(prod.id);

          return `
            <button
              type="button"
              class="product-card ${compact ? 'product-card--compact' : ''} ${isChecked ? 'is-checked' : ''}"
              data-action="toggle-product-check"
              data-product-id="${prod.id}"
              aria-pressed="${isChecked}"
            >
              <div class="product-card__media">
                <img class="product-card__img" src="${storeProd.image}" alt="${storeProd.name}" />
              </div>
              <div class="product-card__body">
                <p class="product-card__name">${storeProd.name}</p>
                <p class="product-card__size">${storeProd.size}</p>
              </div>
              <span class="circle-check ${isChecked ? 'is-checked' : ''}" aria-hidden="true">${isChecked ? '✓' : ''}</span>
            </button>
          `;
        })
        .join('');

      return `
        <div class="aisle-section">
          <div class="aisle-section__head">
            <h2 class="aisle-section__title">${aisle.listHeading}</h2>
            <span class="aisle-section__count">${aisleChecked}/${items.length}</span>
          </div>
          <div class="product-list">
            ${cardsHtml}
          </div>
        </div>
      `;
    }).join('');

    const extraStoreSectionHtml = customItems.length
      ? `
        <div class="aisle-section">
          <div class="aisle-section__head">
            <h2 class="aisle-section__title">Extra boodschappen</h2>
            <span class="aisle-section__count">${checkedCustom}/${customItems.length}</span>
          </div>
          <div class="product-list">
            ${customItems
              .map((it) => {
                const addedBy = String(it.addedBy || '').trim();
                const showAuthor = isConnected && addedBy && addedBy.toLowerCase() !== myName;
                return `
                  <button
                    type="button"
                    class="product-card ${compact ? 'product-card--compact' : ''} product-card--custom ${it.checked ? 'is-checked' : ''}"
                    data-action="toggle-custom-item"
                    data-item-id="${escapeHtml(it.id)}"
                    aria-pressed="${Boolean(it.checked)}"
                  >
                    <div class="product-card__body">
                      <p class="product-card__name">${escapeHtml(it.name)}</p>
                      ${showAuthor ? `<p class="product-card__size">Door ${escapeHtml(addedBy)}</p>` : ''}
                    </div>
                    <span class="circle-check ${it.checked ? 'is-checked' : ''}" aria-hidden="true">${it.checked ? '✓' : ''}</span>
                  </button>
                `;
              })
              .join('')}
          </div>
        </div>
      `
      : '';

    const allDone = totalCount > 0 && checkedCount === totalCount;

    return `
      <section class="screen screen--store" aria-label="Mijn winkel">
        <div class="screen-topbar store-topbar">
          <div class="screen-topbar__left">
            <button type="button" class="back-btn" data-action="back-to-shopping" aria-label="Terug naar boodschappen">
              <img src="assets/icons/back-arrow.svg" width="26" height="20" alt="" />
            </button>
            <h1 class="screen-title">Mijn winkel</h1>
          </div>
          ${renderHouseholdPill(state)}
        </div>

        <div class="store-progress-row">
          <div class="meter-track">
            <span class="meter-fill ${allDone ? 'meter-fill--success' : ''}" style="width: ${progressPct}%;"></span>
          </div>
          <span class="store-progress-row__label">${checkedCount}/${totalCount} in kar</span>
        </div>

        <div class="store__controls">
          <div class="segmented store-segment" role="tablist" aria-label="Kies supermarkt">
            <button
              type="button"
              class="segmented__btn ${storeKey === 'ah' ? 'is-active' : ''}"
              data-action="select-store"
              data-store="ah"
              aria-selected="${storeKey === 'ah'}"
            >
              Albert Heijn
            </button>
            <button
              type="button"
              class="segmented__btn ${storeKey === 'jumbo' ? 'is-active' : ''}"
              data-action="select-store"
              data-store="jumbo"
              aria-selected="${storeKey === 'jumbo'}"
            >
              Jumbo
            </button>
          </div>
          <button
            type="button"
            class="pill-btn store-view-btn"
            data-action="toggle-store-compact"
            aria-label="${compact ? 'Grote weergave' : 'Compacte weergave'}"
          >
            ${compact ? ICONS.large : ICONS.compact}
            <span>${compact ? 'Groot' : 'Compact'}</span>
          </button>
        </div>

        ${aislesHtml}
        ${extraStoreSectionHtml}

        <div class="sticky-cta-bar">
          <button
            type="button"
            class="btn ${allDone ? 'btn--added' : 'btn--primary'}"
            data-action="finish-shopping"
          >
            ${allDone ? 'Alles gekocht! Naar koken' : `Klaar met winkelen (${checkedCount}/${totalCount})`}
          </button>
        </div>
      </section>
    `;
  }

  function bindShoppingEvents(container) {
    container.addEventListener('submit', (e) => {
      const form = e.target.closest('form[data-form="add-custom-item"]');
      if (!form) return;
      e.preventDefault();
      const input = form.querySelector('input[name="itemName"]');
      const val = input ? input.value.trim() : '';
      if (!val) return;
      global.AppState.addCustomHouseholdItem(val, '');
      if (global.AppUI && global.AppUI.showToast) {
        global.AppUI.showToast(`"${val}" toegevoegd`);
      }
    });

    container.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;

      if (action === 'go-add-meal') {
        global.AppState.navigate('recipes');
      } else if (action === 'load-sample-day') {
        global.AppState.loadDefaultDayMeals();
        if (global.AppUI && global.AppUI.showToast) {
          global.AppUI.showToast('4 voorbeeldrecepten toegevoegd');
        }
      } else if (action === 'open-household-sheet') {
        global.AppState.openSheet('household');
      } else if (action === 'open-nutrition-sheet') {
        global.AppState.openSheet('nutrition');
      } else if (action === 'set-shopping-view') {
        global.AppState.setState({ shoppingViewMode: target.dataset.mode });
      } else if (action === 'remove-shopping-meal') {
        global.AppState.removeMealFromShopping(target.dataset.recipeId);
      } else if (action === 'open-meal-plate') {
        const recipeId = target.dataset.recipeId;
        global.AppState.navigate('exploding-plate', {
          selectedRecipeId: recipeId,
          plateExploded: false,
          selectedIngredientId: null
        });
      } else if (action === 'start-shopping') {
        global.AppState.navigate('store');
      } else if (action === 'back-to-shopping') {
        global.AppState.navigate('shopping');
      } else if (action === 'select-store') {
        global.AppState.setState({ selectedStore: target.dataset.store }, { syncHousehold: true });
      } else if (action === 'toggle-store-compact') {
        const st = global.AppState.getState();
        global.AppState.setState({ storeCompactMode: !st.storeCompactMode });
      } else if (action === 'toggle-product-check') {
        global.AppState.toggleProductChecked(target.dataset.productId);
      } else if (action === 'toggle-custom-item') {
        global.AppState.toggleCustomHouseholdItem(target.dataset.itemId);
      } else if (action === 'remove-custom-item') {
        global.AppState.removeCustomHouseholdItem(target.dataset.itemId);
      } else if (action === 'finish-shopping') {
        const st = global.AppState.getState();
        const firstMeal = st.shoppingMealIds[0] || st.selectedRecipeId;
        global.AppState.finishShopping();
        global.AppState.navigate('cooking', {
          activeCookingRecipeId: firstMeal,
          cookingMode: 'list',
          cookingStepIndex: 0,
          cookingReturnScreen: null
        });
        if (global.AppUI && global.AppUI.showToast) {
          global.AppUI.showToast('Boodschappen binnen — tijd om te koken!');
        }
      }
    });
  }

  global.AppViews = global.AppViews || {};
  global.AppViews.shopping = {
    renderShopping,
    renderStore,
    bindEvents: bindShoppingEvents
  };
})(window);
