/* Shopping List (247:1117, 244:453, 247:1016) & Mijn Winkel AH/Jumbo (244:505, 272:635, 272:812) */

(function (global) {
  'use strict';

  function renderEmptyCartSvg() {
    return `
      <svg class="shopping-empty__cart" width="164" height="148" viewBox="0 0 164 148" fill="none" aria-hidden="true">
        <path d="M12 14H34L54 96C55.5 102 61 106 67 106H126C132 106 137.5 102 139 96L150 46H42" stroke="#00476C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="64" cy="130" r="10" stroke="#00476C" stroke-width="3"/>
        <circle cx="122" cy="130" r="10" stroke="#00476C" stroke-width="3"/>
      </svg>
    `;
  }

  function renderShoppingEmpty() {
    return `
      <section class="screen screen--shopping" aria-label="Mijn boodschappenlijst">
        <h1 class="shopping__title">Mijn<br />boodschappenlijst</h1>

        <div class="shopping-empty">
          <p class="shopping-empty__text">
            Je boodschappenlijst is leeg.<br />
            Voeg een maaltijd toe.
          </p>

          ${renderEmptyCartSvg()}

          <div class="shopping__actions">
            <button type="button" class="btn btn--primary" data-action="go-add-meal">
              + Maaltijd toevoegen
            </button>
            <button type="button" class="btn btn--outline" data-action="start-shopping-empty">
              Start shopping
            </button>
            <button type="button" class="btn btn--ghost" data-action="load-sample-day">
              Vul voorbeeld dagmenu in (4 maaltijden)
            </button>
          </div>
        </div>
      </section>
    `;
  }

  function renderShoppingPopulated(state) {
    const viewMode = state.shoppingViewMode || 'meals';
    const meals = state.shoppingMealIds.map((id) => global.AppData.getRecipeById(id)).filter(Boolean);

    let contentHtml = '';

    if (viewMode === 'meals') {
      const mealCards = meals
        .map((meal) => {
          const moment = global.AppData.getMomentById(meal.moment);
          return `
            <div class="shopping-meal-card">
              <button
                type="button"
                class="shopping-meal-card__thumb"
                data-action="open-meal-plate"
                data-recipe-id="${meal.id}"
                aria-label="Open ${meal.title}"
              >
                <img
                  class="shopping-meal-card__img ${meal.rotateImage ? 'img-rotate-90--thumb' : ''}"
                  src="${meal.image}"
                  alt="${meal.title}"
                />
              </button>
              <button
                type="button"
                class="shopping-meal-card__body"
                data-action="open-meal-plate"
                data-recipe-id="${meal.id}"
              >
                <span class="shopping-meal-card__moment">${moment.label}</span>
                <h3 class="shopping-meal-card__name">${meal.title}</h3>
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
        <h2 class="shopping__subhead">Geselecteerde maaltijden</h2>
        <div class="shopping-meal-list">
          ${mealCards}
        </div>
      `;
    } else {
      const productIds = global.AppState.getAggregatedProductIds();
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

      contentHtml = `
        <p class="shopping__light-subhead">
          Alle ingrediënten voor jouw geselecteerde maaltijden.
        </p>
        ${groupsHtml}
      `;
    }

    return `
      <section class="screen screen--shopping" aria-label="Mijn boodschappenlijst">
        <h1 class="shopping__title">Mijn<br />boodschappenlijst</h1>

        <div class="segment-control" role="tablist" aria-label="Weergave boodschappenlijst">
          <button
            type="button"
            class="segment-btn ${viewMode === 'meals' ? 'is-active' : ''}"
            data-action="set-shopping-view"
            data-mode="meals"
            aria-selected="${viewMode === 'meals'}"
          >
            Maaltijden (${meals.length})
          </button>
          <button
            type="button"
            class="segment-btn ${viewMode === 'ingredients' ? 'is-active' : ''}"
            data-action="set-shopping-view"
            data-mode="ingredients"
            aria-selected="${viewMode === 'ingredients'}"
          >
            Ingrediënten
          </button>
        </div>

        ${contentHtml}

        <div class="shopping__actions">
          <button type="button" class="btn btn--outline" data-action="go-add-meal">
            + Nog een maaltijd toevoegen
          </button>
          <button type="button" class="btn btn--primary" data-action="start-shopping">
            Start shopping
          </button>
        </div>
      </section>
    `;
  }

  function renderShopping(state) {
    if (!state.shoppingMealIds || state.shoppingMealIds.length === 0) {
      return renderShoppingEmpty();
    }
    return renderShoppingPopulated(state);
  }

  function renderStore(state) {
    const storeKey = state.selectedStore || 'ah';
    const compact = Boolean(state.storeCompactMode);
    const productIds = global.AppState.getAggregatedProductIds();
    const checkedCount = productIds.filter((id) => state.checkedProductIds.includes(id)).length;

    const aislesHtml = global.AppData.AISLES.map((aisle) => {
      const items = productIds
        .map((pid) => global.AppData.PRODUCTS[pid])
        .filter((p) => p && p.aisle === aisle.id);

      if (!items.length) return '';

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
              <span class="product-card__check" aria-hidden="true">${isChecked ? '✓' : ''}</span>
            </button>
          `;
        })
        .join('');

      return `
        <div class="aisle-section">
          <h2 class="aisle-section__title">${aisle.storeHeading}</h2>
          <div class="product-list">
            ${cardsHtml}
          </div>
        </div>
      `;
    }).join('');

    return `
      <section class="screen screen--store" aria-label="Mijn winkel">
        <button type="button" class="back-btn" data-action="back-to-shopping" aria-label="Terug naar boodschappenlijst">
          <img src="assets/icons/back-arrow.svg" width="31" height="24" alt="" />
        </button>

        <div class="store__header">
          <h1 class="store__title">Mijn winkel</h1>
          <span class="store__progress">${checkedCount}/${productIds.length} in kar</span>
        </div>

        <div class="store__controls">
          <div class="store__switcher" role="tablist" aria-label="Kies supermarkt">
            <button
              type="button"
              class="store-pill ${storeKey === 'ah' ? 'is-active' : ''}"
              data-action="select-store"
              data-store="ah"
              aria-selected="${storeKey === 'ah'}"
            >
              ALBERT HEIJN
            </button>
            <button
              type="button"
              class="store-pill ${storeKey === 'jumbo' ? 'is-active' : ''}"
              data-action="select-store"
              data-store="jumbo"
              aria-selected="${storeKey === 'jumbo'}"
            >
              JUMBO
            </button>
          </div>
          <button
            type="button"
            class="store__view-toggle"
            data-action="toggle-store-compact"
          >
            ${compact ? 'Groot' : 'Compact'}
          </button>
        </div>

        ${aislesHtml}

        <div class="store__cta">
          <button type="button" class="btn btn--primary" data-action="finish-shopping">
            Alles gekocht!
          </button>
        </div>
      </section>
    `;
  }

  function bindShoppingEvents(container) {
    container.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;

      if (action === 'go-add-meal') {
        global.AppState.navigate('recipes');
      } else if (action === 'start-shopping-empty') {
        if (global.AppUI && global.AppUI.showToast) {
          global.AppUI.showToast('Voeg eerst minstens één maaltijd toe aan je lijst');
        }
      } else if (action === 'load-sample-day') {
        global.AppState.loadDefaultDayMeals();
        if (global.AppUI && global.AppUI.showToast) {
          global.AppUI.showToast('4 maaltijden toegevoegd aan je boodschappenlijst');
        }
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
        global.AppState.setState({ selectedStore: target.dataset.store });
      } else if (action === 'toggle-store-compact') {
        const st = global.AppState.getState();
        global.AppState.setState({ storeCompactMode: !st.storeCompactMode });
      } else if (action === 'toggle-product-check') {
        global.AppState.toggleProductChecked(target.dataset.productId);
      } else if (action === 'finish-shopping') {
        const st = global.AppState.getState();
        const firstMeal = st.shoppingMealIds[0] || st.selectedRecipeId;
        global.AppState.setState({ checkedProductIds: [] });
        global.AppState.navigate('cooking', {
          activeCookingRecipeId: firstMeal,
          cookingMode: 'list',
          cookingStepIndex: 0
        });
        if (global.AppUI && global.AppUI.showToast) {
          global.AppUI.showToast('Alle boodschappen zijn binnen! Tijd om te koken.');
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
