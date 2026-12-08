/* Recipes Home (212:933 + Component 1 248:1365) & Other Recipes (248:1655) */

(function (global) {
  'use strict';

  function renderRecipes(state) {
    const phase = global.AppData.getPhaseById(state.phaseId);
    const featured = global.AppData.getFeaturedRecipe(state.phaseId, state.activeMealMoment);

    const mealTabsHtml = global.AppData.MEAL_MOMENTS.map((m) => {
      const isActive = m.id === state.activeMealMoment;
      return `
        <button
          type="button"
          class="meal-tab ${isActive ? 'is-active' : ''}"
          data-action="select-meal-moment"
          data-moment="${m.id}"
          aria-pressed="${isActive}"
        >
          <span class="meal-tab__icon">
            <img src="${m.icon}" width="${m.width}" height="${m.height}" alt="" />
          </span>
          <span class="meal-tab__label">${m.label}</span>
        </button>
      `;
    }).join('');

    const mediaMod =
      featured.mediaBg === 'light'
        ? 'suggestion-card__media--light'
        : featured.mediaBg === 'warm'
          ? 'suggestion-card__media--warm'
          : '';

    return `
      <section class="screen screen--recipes" aria-label="Maaltijden">
        <div class="phase-banner">
          <div class="phase-banner__info">
            <span class="phase-banner__label">Jouw voedingsfase</span>
            <span class="phase-banner__value">${phase.bannerLabel}</span>
          </div>
          <button type="button" class="phase-banner__action" data-action="open-phase-select">
            Wijzigen
          </button>
        </div>

        <h1 class="recipes__heading">Wat zou je willen eten?</h1>

        <div class="meal-tabs" role="tablist" aria-label="Maaltijdmoment">
          ${mealTabsHtml}
        </div>

        <h2 class="recipes__section-label">Maaltijdsuggestie</h2>

        <article class="suggestion-card">
          <div class="suggestion-card__media ${mediaMod}">
            <img
              class="suggestion-card__img ${featured.rotateImage ? 'img-rotate-90' : ''}"
              src="${featured.image}"
              alt="${featured.title}"
            />
          </div>

          <div class="suggestion-card__body">
            <h3 class="suggestion-card__title">${featured.title}</h3>
            <p class="suggestion-card__desc">${featured.description}</p>
            <div class="prep-time">
              <img src="assets/icons/clock.svg" width="16" height="16" alt="" />
              <span>${featured.prepTime}</span>
            </div>

            <div class="suggestion-card__actions">
              <button
                type="button"
                class="btn btn--primary"
                data-action="choose-recipe"
                data-recipe-id="${featured.id}"
              >
                Kies deze maaltijd
              </button>
              <button
                type="button"
                class="btn btn--ghost"
                data-action="view-other-recipes"
              >
                Andere maaltijd bekijken
              </button>
            </div>
          </div>
        </article>
      </section>
    `;
  }

  function renderOtherRecipes(state) {
    const moment = global.AppData.getMomentById(state.activeMealMoment);
    const filter = state.otherRecipesFilter || 'recommended';

    const recipes =
      filter === 'all'
        ? global.AppData.getRecipesForPhase(state.phaseId)
        : global.AppData.getRecipesForPhaseAndMoment(state.phaseId, state.activeMealMoment);

    const listHtml = recipes
      .map((recipe, idx) => {
        const isHighlighted = filter === 'recommended' ? idx === 0 : recipe.recommended;
        const count = recipe.ingredients.length;
        const countLabel = count === 1 ? '1 ingrediënt' : `${count} ingrediënten`;
        const momentObj = global.AppData.getMomentById(recipe.moment);

        return `
          <button
            type="button"
            class="recipe-row ${isHighlighted ? 'recipe-row--recommended' : ''}"
            data-action="choose-recipe"
            data-recipe-id="${recipe.id}"
          >
            <div class="recipe-row__thumb">
              <img
                class="recipe-row__img ${recipe.rotateImage ? 'img-rotate-90--thumb' : ''} ${recipe.containThumb ? 'recipe-row__img--contain' : ''}"
                src="${recipe.image}"
                alt="${recipe.title}"
              />
            </div>
            <div class="recipe-row__info">
              ${filter === 'all' ? `<span class="recipe-row__meta-tag">${momentObj.label}</span>` : ''}
              <h2 class="recipe-row__title">${recipe.title}</h2>
              <p class="recipe-row__count">${countLabel}</p>
            </div>
          </button>
        `;
      })
      .join('');

    return `
      <section class="screen screen--other-recipes" aria-label="Andere maaltijden">
        <button type="button" class="back-btn" data-action="go-back" aria-label="Terug">
          <img src="assets/icons/back-arrow.svg" width="31" height="24" alt="" />
        </button>

        <h1 class="other-recipes__title">${filter === 'all' ? 'Alle maaltijden' : moment.label}</h1>

        <div class="segment-control" role="tablist" aria-label="Filter maaltijden">
          <button
            type="button"
            class="segment-btn ${filter === 'recommended' ? 'is-active' : ''}"
            data-action="set-other-filter"
            data-filter="recommended"
            aria-selected="${filter === 'recommended'}"
          >
            Aanbevolen voor jou
          </button>
          <button
            type="button"
            class="segment-btn ${filter === 'all' ? 'is-active' : ''}"
            data-action="set-other-filter"
            data-filter="all"
            aria-selected="${filter === 'all'}"
          >
            Alle maaltijden
          </button>
        </div>

        <div class="recipe-list">
          ${listHtml}
        </div>
      </section>
    `;
  }

  function bindRecipesEvents(container) {
    container.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;

      if (action === 'select-meal-moment') {
        const moment = target.dataset.moment;
        const st = global.AppState.getState();
        const featured = global.AppData.getFeaturedRecipe(st.phaseId, moment);
        global.AppState.setState({
          activeMealMoment: moment,
          selectedRecipeId: featured.id
        });
      } else if (action === 'open-phase-select') {
        const current = global.AppState.getState().phaseId;
        global.AppState.navigate('phase-select', { pendingPhaseId: current });
      } else if (action === 'view-other-recipes') {
        global.AppState.navigate('other-recipes', { otherRecipesFilter: 'recommended' });
      } else if (action === 'set-other-filter') {
        global.AppState.setState({ otherRecipesFilter: target.dataset.filter });
      } else if (action === 'choose-recipe') {
        const recipeId = target.dataset.recipeId;
        global.AppState.navigate('exploding-plate', {
          selectedRecipeId: recipeId,
          plateExploded: false,
          selectedIngredientId: null
        });
        /* Trigger the signature Exploding Plate spring animation right after entry! */
        window.setTimeout(() => {
          if (global.AppState.getState().screen === 'exploding-plate') {
            global.AppState.setState({ plateExploded: true });
          }
        }, 260);
      } else if (action === 'go-back') {
        global.AppState.goBack('recipes');
      }
    });
  }

  global.AppViews = global.AppViews || {};
  global.AppViews.recipes = {
    renderRecipes,
    renderOtherRecipes,
    bindEvents: bindRecipesEvents
  };
})(window);
