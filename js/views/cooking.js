/* Koken — Meal Picker ("Wat gaan we koken?") & Guided Step-by-Step Flow */

(function (global) {
  'use strict';

  function getCookableRecipeIds(state) {
    if (state.shoppingMealIds && state.shoppingMealIds.length > 0) {
      return state.shoppingMealIds;
    }
    const phaseRecipes = global.AppData.getRecipesForPhase(state.phaseId);
    const preferredMoments = ['ontbijt', 'lunch', 'avondeten'];
    const ids = preferredMoments
      .map((m) => {
        const match =
          phaseRecipes.find((r) => r.moment === m && r.recommended) ||
          phaseRecipes.find((r) => r.moment === m);
        return match ? match.id : null;
      })
      .filter(Boolean);
    return ids.length ? ids : phaseRecipes.slice(0, 3).map((r) => r.id);
  }

  function getStructuredSteps(recipe) {
    if (Array.isArray(recipe.cookSteps) && recipe.cookSteps.length > 0) {
      return recipe.cookSteps;
    }
    return (recipe.steps || []).map((text, idx) => ({
      title: `Stap ${idx + 1}`,
      text,
      image: recipe.image,
      rotateImage: Boolean(recipe.rotateImage)
    }));
  }

  function getDoneCard(recipe) {
    if (recipe.cookDone) {
      return recipe.cookDone;
    }
    return {
      title: 'Klaar om te eten!',
      text: `Je ${recipe.title.toLowerCase()} is klaar. Eet rustig en geniet ervan!`,
      image: recipe.image,
      rotateImage: Boolean(recipe.rotateImage)
    };
  }

  function renderChevronSvg(direction) {
    const d = direction === 'left' ? 'M14 6L8 12L14 18' : 'M10 6L16 12L10 18';
    return `
      <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <path d="${d}" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    `;
  }

  function renderMealList(state) {
    const recipeIds = getCookableRecipeIds(state);
    const cookedIds = state.cookedRecipeIds || [];

    const cardsHtml = recipeIds
      .map((id) => {
        const recipe = global.AppData.getRecipeById(id);
        if (!recipe) return '';
        const moment = global.AppData.getMomentById(recipe.moment);
        const isCooked = cookedIds.includes(recipe.id);

        return `
          <article class="cook-meal-card">
            <button
              type="button"
              class="cook-meal-card__thumb"
              data-action="start-cooking-recipe"
              data-recipe-id="${recipe.id}"
              aria-label="Start met koken: ${recipe.title}"
            >
              <img
                class="cook-meal-card__img ${recipe.rotateImage ? 'img-rotate-90--thumb' : ''}"
                src="${recipe.image}"
                alt="${recipe.title}"
              />
            </button>
            <div class="cook-meal-card__body">
              <div class="cook-meal-card__top">
                <h2 class="cook-meal-card__title">${recipe.title}</h2>
                ${isCooked ? '<span class="cook-meal-card__done">✓ Klaar</span>' : ''}
              </div>
              <p class="cook-meal-card__moment">${moment.label}</p>
              <button
                type="button"
                class="cook-meal-card__cta"
                data-action="start-cooking-recipe"
                data-recipe-id="${recipe.id}"
              >
                Start met koken
              </button>
            </div>
          </article>
        `;
      })
      .join('');

    return `
      <section class="screen screen--cooking-list" aria-label="Wat gaan we koken?">
        <header class="cook-list-header">
          <h1 class="cook-list-header__title">Wat gaan we koken?</h1>
          <p class="cook-list-header__subtitle">Jouw geselecteerde maaltijden</p>
        </header>

        <div class="cook-meal-list">
          ${cardsHtml}
        </div>
      </section>
    `;
  }

  function renderStepByStep(state) {
    const fallbackIds = getCookableRecipeIds(state);
    const activeId =
      state.activeCookingRecipeId && global.AppData.getRecipeById(state.activeCookingRecipeId)
        ? state.activeCookingRecipeId
        : fallbackIds[0] || state.selectedRecipeId;

    const recipe = global.AppData.getRecipeById(activeId);
    const steps = getStructuredSteps(recipe);
    const totalSteps = steps.length;
    const stepIndex = Math.max(0, Math.min(totalSteps, Number(state.cookingStepIndex) || 0));
    const isDoneScreen = stepIndex >= totalSteps;

    const current = isDoneScreen ? getDoneCard(recipe) : steps[stepIndex];
    const progressPct = Math.round(((stepIndex + 1) / (totalSteps + 1)) * 100);
    const counterLabel = isDoneScreen ? 'Klaar!' : `stap ${stepIndex + 1} van ${totalSteps}`;

    const navHtml = isDoneScreen
      ? `
        <div class="cook-step-nav cook-step-nav--done">
          <button
            type="button"
            class="cook-done-btn"
            data-action="cook-finish"
            data-recipe-id="${recipe.id}"
          >
            Klaar!
          </button>
        </div>
      `
      : `
        <div class="cook-step-nav">
          <button
            type="button"
            class="cook-circle-btn cook-circle-btn--prev ${stepIndex === 0 ? 'is-first' : ''}"
            data-action="cook-prev-step"
            aria-label="${stepIndex === 0 ? 'Terug naar maaltijden' : 'Vorige stap'}"
          >
            ${renderChevronSvg('left')}
          </button>
          <button
            type="button"
            class="cook-circle-btn cook-circle-btn--next"
            data-action="cook-next-step"
            data-total-steps="${totalSteps}"
            aria-label="${stepIndex === totalSteps - 1 ? 'Afronden' : 'Volgende stap'}"
          >
            ${renderChevronSvg('right')}
          </button>
        </div>
      `;

    return `
      <section class="screen screen--cooking-steps" aria-label="${recipe.title} — ${counterLabel}">
        <div class="cook-steps-topbar">
          <button
            type="button"
            class="back-btn"
            data-action="cook-back-to-list"
            aria-label="Terug naar Wat gaan we koken?"
          >
            <img src="assets/icons/back-arrow.svg" width="31" height="24" alt="" />
          </button>
        </div>

        <h1 class="cook-step-view__title">${recipe.title}</h1>

        <div class="cook-progress" role="progressbar" aria-valuenow="${progressPct}" aria-valuemin="0" aria-valuemax="100">
          <div class="cook-progress__track">
            <div class="cook-progress__fill" style="width: ${progressPct}%;"></div>
          </div>
          <span class="cook-progress__label">${counterLabel}</span>
        </div>

        <div class="cook-step-card" data-step="${stepIndex}">
          <div class="cook-step-media">
            <img
              class="cook-step-media__img ${current.rotateImage ? 'cook-step-media__img--rotate' : ''}"
              src="${current.image}"
              alt="${current.title}"
            />
          </div>

          <div class="cook-step-copy">
            <h2 class="cook-step-copy__title">${current.title}</h2>
            <p class="cook-step-copy__text">${current.text}</p>
          </div>
        </div>

        ${navHtml}
      </section>
    `;
  }

  function renderCooking(state) {
    if (state.cookingMode === 'steps') {
      return renderStepByStep(state);
    }
    return renderMealList(state);
  }

  function bindCookingEvents(container) {
    container.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;

      if (action === 'start-cooking-recipe') {
        const recipeId = target.dataset.recipeId;
        global.AppState.setState({
          activeCookingRecipeId: recipeId,
          cookingMode: 'steps',
          cookingStepIndex: 0
        });
      } else if (action === 'cook-back-to-list') {
        global.AppState.setState({
          cookingMode: 'list',
          cookingStepIndex: 0
        });
      } else if (action === 'cook-prev-step') {
        const st = global.AppState.getState();
        const cur = Number(st.cookingStepIndex) || 0;
        if (cur <= 0) {
          global.AppState.setState({ cookingMode: 'list', cookingStepIndex: 0 });
        } else {
          global.AppState.setState({ cookingStepIndex: cur - 1 });
        }
      } else if (action === 'cook-next-step') {
        const st = global.AppState.getState();
        const cur = Number(st.cookingStepIndex) || 0;
        const total = Number(target.dataset.totalSteps) || 4;
        global.AppState.setState({ cookingStepIndex: Math.min(total, cur + 1) });
      } else if (action === 'cook-finish') {
        const recipeId = target.dataset.recipeId;
        const recipe = global.AppData.getRecipeById(recipeId);
        if (global.AppState.markRecipeCooked) {
          global.AppState.markRecipeCooked(recipeId);
        }
        global.AppState.setState({
          cookingMode: 'list',
          cookingStepIndex: 0
        });
        if (global.AppUI && global.AppUI.showToast) {
          global.AppUI.showToast(`Eet smakelijk! ${recipe.title} is klaar.`);
        }
      }
    });
  }

  global.AppViews = global.AppViews || {};
  global.AppViews.cooking = {
    render: renderCooking,
    bindEvents: bindCookingEvents
  };
})(window);
