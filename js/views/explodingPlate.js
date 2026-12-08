/* Exploding Plate Recipe Detail Screen (275:896 + 247:710 + 280:1234) */

(function (global) {
  'use strict';

  function renderExplodingPlate(state) {
    const recipe = global.AppData.getRecipeById(state.selectedRecipeId);
    const phase = global.AppData.getPhaseById(recipe.phaseId);
    const moment = global.AppData.getMomentById(recipe.moment);
    const storeKey = state.selectedStore || 'ah';
    const isAdded = state.shoppingMealIds.includes(recipe.id);

    const gridMod =
      recipe.ingredients.length === 1
        ? 'plate-ingredients--one'
        : recipe.ingredients.length === 2
          ? 'plate-ingredients--two'
          : '';

    const tilesHtml = recipe.ingredients
      .map((ing) => {
        const product = global.AppData.PRODUCTS[ing.productId];
        if (!product) return '';
        const storeProd = product[storeKey] || product.ah;
        const imgSrc = storeProd.explodeImage || storeProd.image;
        const isActive = state.selectedIngredientId === ing.productId;

        return `
          <button
            type="button"
            class="ingredient-tile ${isActive ? 'is-active' : ''}"
            data-action="inspect-ingredient"
            data-product-id="${ing.productId}"
            aria-label="${storeProd.name} (${ing.amount})"
            aria-pressed="${isActive}"
          >
            <img class="ingredient-tile__img" src="${imgSrc}" alt="${storeProd.name}" />
          </button>
        `;
      })
      .join('');

    let detailHtml = '';
    if (state.plateExploded && state.selectedIngredientId) {
      const ingItem = recipe.ingredients.find((i) => i.productId === state.selectedIngredientId);
      const product = global.AppData.PRODUCTS[state.selectedIngredientId];
      if (ingItem && product) {
        const storeProd = product[storeKey] || product.ah;
        const aisleObj = global.AppData.AISLES.find((a) => a.id === product.aisle);
        detailHtml = `
          <div class="ingredient-detail" role="region" aria-label="Ingrediënt details">
            <div>
              <p class="ingredient-detail__name">${storeProd.name}</p>
              <p class="ingredient-detail__meta">
                ${aisleObj ? aisleObj.listHeading : ''} · Verpakking ${storeProd.size}
              </p>
            </div>
            <span class="ingredient-detail__amount">${ingItem.amount}</span>
          </div>
        `;
      }
    }

    return `
      <section class="screen screen--plate" aria-label="${recipe.title}">
        <button type="button" class="back-btn" data-action="go-back" aria-label="Terug">
          <img src="assets/icons/back-arrow.svg" width="31" height="24" alt="" />
        </button>

        <p class="plate__eyebrow">${moment.label}- ${phase.shortLabel}</p>
        <h1 class="plate__title">${recipe.title}</h1>

        <div class="plate-stage ${state.plateExploded ? 'is-exploded' : ''}" id="plate-stage">
          <button
            type="button"
            class="plate-card"
            data-action="toggle-plate-explode"
            aria-expanded="${state.plateExploded}"
          >
            <div class="plate-card__media">
              <img
                class="plate-card__img ${recipe.rotateImage ? 'img-rotate-90' : ''}"
                src="${recipe.image}"
                alt="${recipe.title}"
              />
              <span class="plate-card__hint">
                ${state.plateExploded ? 'Ingrediënten inklappen' : 'Tik voor ingrediënten'}
              </span>
            </div>
            <div class="plate-card__body">
              <p class="plate-card__desc">${recipe.description}</p>
              <div class="prep-time">
                <img src="assets/icons/clock.svg" width="16" height="16" alt="" />
                <span>${recipe.prepTime}</span>
              </div>
            </div>
          </button>

          <div class="plate-ingredients ${gridMod}" aria-label="Benodigde producten">
            ${tilesHtml}
          </div>

          ${detailHtml}
        </div>

        <div class="plate__actions">
          <button
            type="button"
            class="btn ${isAdded ? 'btn--added' : 'btn--primary'}"
            data-action="add-to-shopping"
            data-recipe-id="${recipe.id}"
          >
            ${isAdded ? '✓ Toegevoegd — bekijk boodschappenlijst' : '+ Voeg toe aan mijn boodschappenlijst'}
          </button>
          <button
            type="button"
            class="btn btn--outline"
            data-action="open-cooking"
            data-recipe-id="${recipe.id}"
          >
            Hoe maak je het?
          </button>
        </div>
      </section>
    `;
  }

  function bindExplodingPlateEvents(container) {
    container.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;

      if (action === 'toggle-plate-explode') {
        const st = global.AppState.getState();
        global.AppState.setState({
          plateExploded: !st.plateExploded,
          selectedIngredientId: st.plateExploded ? null : st.selectedIngredientId
        });
      } else if (action === 'inspect-ingredient') {
        const productId = target.dataset.productId;
        const st = global.AppState.getState();
        global.AppState.setState({
          selectedIngredientId: st.selectedIngredientId === productId ? null : productId
        });
      } else if (action === 'add-to-shopping') {
        const recipeId = target.dataset.recipeId;
        const st = global.AppState.getState();
        if (st.shoppingMealIds.includes(recipeId)) {
          global.AppState.navigate('shopping');
        } else {
          global.AppState.addMealToShopping(recipeId);
          const recipe = global.AppData.getRecipeById(recipeId);
          if (global.AppUI && global.AppUI.showToast) {
            global.AppUI.showToast(`${recipe.title} toegevoegd aan je boodschappenlijst`);
          }
        }
      } else if (action === 'open-cooking') {
        const recipeId = target.dataset.recipeId;
        global.AppState.navigate('cooking', { activeCookingRecipeId: recipeId });
      }
    });
  }

  global.AppViews = global.AppViews || {};
  global.AppViews.explodingPlate = {
    render: renderExplodingPlate,
    bindEvents: bindExplodingPlateEvents
  };
})(window);
