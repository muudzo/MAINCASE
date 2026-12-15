/* Koken — Clean Meal Picker ("Wat gaan we koken?") & Guided Step-by-Step Flow */

(function (global) {
  'use strict';

  const ICONS = {
    chevronRight: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 3.5L10.5 8L6 12.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    chevronLeft: `<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M10 3.5L5.5 8L10 12.5" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    list: `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>`
  };

  function getCookableRecipeIds(state) {
    if (state.shoppingMealIds && state.shoppingMealIds.length > 0) {
      return state.shoppingMealIds;
    }
    const phaseRecipes = global.AppData.getRecipesForPhase(state.phaseId);
    return phaseRecipes
      .slice()
      .sort((a, b) => ((b.nutrition && b.nutrition.protein) || 0) - ((a.nutrition && a.nutrition.protein) || 0))
      .slice(0, 3)
      .map((r) => r.id);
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
      text: `Je ${recipe.title.toLowerCase()} is klaar. Eet rustig en geniet ervan.`,
      image: recipe.image,
      rotateImage: Boolean(recipe.rotateImage)
    };
  }

  function renderMealList(state) {
    const hasSelected = state.shoppingMealIds && state.shoppingMealIds.length > 0;
    const phase = global.AppData.getPhaseById(state.phaseId);
    const recipeIds = getCookableRecipeIds(state);
    const cookedIds = state.cookedRecipeIds || [];

    const cardsHtml = recipeIds
      .map((id) => {
        const recipe = global.AppData.getRecipeById(id);
        if (!recipe) return '';
        const n = recipe.nutrition || { kcal: 0, protein: 0 };
        const isCooked = cookedIds.includes(recipe.id);

        return `
          <button
            type="button"
            class="cook-meal-card"
            data-action="start-cooking-recipe"
            data-recipe-id="${recipe.id}"
          >
            <span class="cook-meal-card__thumb">
              <img
                class="cook-meal-card__img ${recipe.rotateImage ? 'img-rotate-90--thumb' : ''}"
                src="${recipe.image}"
                alt="${recipe.title}"
              />
            </span>
            <span class="cook-meal-card__body">
              <span class="cook-meal-card__top">
                <span class="cook-meal-card__title">${recipe.title}</span>
                ${isCooked ? '<span class="cook-meal-card__done">✓ Klaar</span>' : ''}
              </span>
              <span class="cook-meal-card__meta">
                ${recipe.prepTime} · <strong>${n.protein}g eiwit</strong> · ${n.kcal} kcal
              </span>
            </span>
            <span class="cook-meal-card__chev" aria-hidden="true">${ICONS.chevronRight}</span>
          </button>
        `;
      })
      .join('');

    return `
      <section class="screen screen--cooking-list" aria-label="Wat gaan we koken?">
        <header class="cook-list-header">
          <div class="screen-topbar" style="margin-bottom: 4px;">
            <h1 class="screen-title">Wat gaan we koken?</h1>
            ${
              !hasSelected
                ? `<button type="button" class="pill-btn" data-action="cook-choose-meals">Kies recepten</button>`
                : ''
            }
          </div>
          <p class="cook-list-header__subtitle">
            ${hasSelected ? 'Jouw geselecteerde maaltijden' : `Aanbevolen voor ${phase.shortLabel}`}
          </p>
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
    const isLastStep = stepIndex === totalSteps - 1;

    const current = isDoneScreen ? getDoneCard(recipe) : steps[stepIndex];
    const progressPct = isDoneScreen ? 100 : Math.round(((stepIndex + 1) / totalSteps) * 100);
    const counterLabel = isDoneScreen ? 'Klaar!' : `Stap ${stepIndex + 1} van ${totalSteps}`;

    let navHtml = '';
    if (isDoneScreen) {
      navHtml = `
        <div class="cook-step-nav cook-step-nav--split">
          <button
            type="button"
            class="btn btn--outline"
            data-action="cook-prev-step"
          >
            ${ICONS.chevronLeft} Vorige
          </button>
          <button
            type="button"
            class="btn btn--added"
            data-action="cook-finish"
            data-recipe-id="${recipe.id}"
          >
            Klaar!
          </button>
        </div>
      `;
    } else if (stepIndex === 0) {
      navHtml = `
        <div class="cook-step-nav">
          <button
            type="button"
            class="btn btn--primary"
            data-action="cook-next-step"
            data-total-steps="${totalSteps}"
          >
            ${isLastStep ? 'Afronden ✓' : 'Volgende stap'} ${isLastStep ? '' : ICONS.chevronRight}
          </button>
        </div>
      `;
    } else {
      navHtml = `
        <div class="cook-step-nav cook-step-nav--split">
          <button
            type="button"
            class="btn btn--outline"
            data-action="cook-prev-step"
          >
            ${ICONS.chevronLeft} Vorige
          </button>
          <button
            type="button"
            class="btn btn--primary"
            data-action="cook-next-step"
            data-total-steps="${totalSteps}"
          >
            ${isLastStep ? 'Afronden ✓' : 'Volgende'} ${isLastStep ? '' : ICONS.chevronRight}
          </button>
        </div>
      `;
    }

    return `
      <section class="screen screen--cooking-steps" aria-label="${recipe.title} — ${counterLabel}">
        <div class="screen-topbar cook-steps-topbar">
          <button
            type="button"
            class="back-btn"
            data-action="cook-back-to-list"
            aria-label="Terug"
          >
            <img src="assets/icons/back-arrow.svg" width="26" height="20" alt="" />
          </button>
          <button
            type="button"
            class="pill-btn"
            data-action="open-cook-ingredients"
          >
            ${ICONS.list}
            <span>Ingrediënten</span>
          </button>
        </div>

        <h1 class="cook-step-view__title">${recipe.title}</h1>

        <div class="cook-progress" role="progressbar" aria-valuenow="${progressPct}" aria-valuemin="0" aria-valuemax="100">
          <div class="meter-track">
            <div class="meter-fill ${isDoneScreen ? 'meter-fill--success' : ''}" style="width: ${progressPct}%;"></div>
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

      if (action === 'cook-choose-meals') {
        global.AppState.navigate('recipes');
      } else if (action === 'start-cooking-recipe') {
        const recipeId = target.dataset.recipeId;
        global.AppState.setState({
          activeCookingRecipeId: recipeId,
          cookingMode: 'steps',
          cookingStepIndex: 0,
          cookingReturnScreen: null
        });
      } else if (action === 'open-cook-ingredients') {
        global.AppState.openSheet('cook-ingredients');
      } else if (action === 'cook-back-to-list') {
        const st = global.AppState.getState();
        if (st.cookingReturnScreen === 'exploding-plate') {
          global.AppState.navigate('exploding-plate', {
            cookingMode: 'list',
            cookingStepIndex: 0,
            cookingReturnScreen: null
          });
        } else {
          global.AppState.setState({
            cookingMode: 'list',
            cookingStepIndex: 0,
            cookingReturnScreen: null
          });
        }
      } else if (action === 'cook-prev-step') {
        const st = global.AppState.getState();
        const cur = Number(st.cookingStepIndex) || 0;
        if (cur > 0) {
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
          cookingStepIndex: 0,
          cookingReturnScreen: null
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
