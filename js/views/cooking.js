/* Koken / Bereidingswijze Step-by-Step Preparation View */

(function (global) {
  'use strict';

  let timerInterval = null;
  let timerSecondsLeft = 0;
  let timerRecipeId = null;

  function formatTimer(totalSec) {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
    timerSecondsLeft = 0;
    timerRecipeId = null;
  }

  function updateTimerButton() {
    const btn = document.getElementById('cook-timer-btn');
    if (!btn) return;
    if (timerInterval && timerSecondsLeft > 0) {
      btn.textContent = `⏱ ${formatTimer(timerSecondsLeft)}`;
      btn.classList.add('is-running');
    } else {
      const mins = Number(btn.dataset.minutes || 5);
      btn.textContent = `Start timer (${mins} min)`;
      btn.classList.remove('is-running');
    }
  }

  function renderCooking(state) {
    const availableIds =
      state.shoppingMealIds.length > 0
        ? state.shoppingMealIds
        : global.AppData.getRecipesForPhase(state.phaseId)
            .filter((r) => r.recommended)
            .map((r) => r.id);

    const activeId =
      state.activeCookingRecipeId &&
      availableIds.includes(state.activeCookingRecipeId) &&
      global.AppData.getRecipeById(state.activeCookingRecipeId)
        ? state.activeCookingRecipeId
        : availableIds[0] || state.selectedRecipeId;

    const recipe = global.AppData.getRecipeById(activeId);
    const phase = global.AppData.getPhaseById(recipe.phaseId);
    const completed = (state.completedCookSteps && state.completedCookSteps[recipe.id]) || [];

    const tabsHtml = availableIds
      .map((id) => {
        const r = global.AppData.getRecipeById(id);
        const isActive = r.id === recipe.id;
        return `
          <button
            type="button"
            class="cooking-tab ${isActive ? 'is-active' : ''}"
            data-action="select-cook-recipe"
            data-recipe-id="${r.id}"
            aria-selected="${isActive}"
          >
            ${r.title}
          </button>
        `;
      })
      .join('');

    const ingredientsSummary = recipe.ingredients
      .map((ing) => {
        const prod = global.AppData.PRODUCTS[ing.productId];
        return prod ? `${prod.listName} (${ing.amount})` : ing.amount;
      })
      .join(' · ');

    const stepsHtml = recipe.steps
      .map((stepText, index) => {
        const isDone = completed.includes(index);
        return `
          <li>
            <button
              type="button"
              class="cook-step ${isDone ? 'is-done' : ''}"
              data-action="toggle-cook-step"
              data-recipe-id="${recipe.id}"
              data-step-index="${index}"
              aria-pressed="${isDone}"
            >
              <span class="cook-step__num">${isDone ? '✓' : index + 1}</span>
              <span class="cook-step__text">${stepText}</span>
            </button>
          </li>
        `;
      })
      .join('');

    const isTimerRunningHere = timerInterval && timerRecipeId === recipe.id && timerSecondsLeft > 0;
    const timerLabel = isTimerRunningHere
      ? `⏱ ${formatTimer(timerSecondsLeft)}`
      : `Start timer (${recipe.prepMinutes} min)`;

    return `
      <section class="screen screen--cooking" aria-label="Koken en bereidingswijze">
        <h1 class="cooking__title">Koken</h1>
        <p class="cooking__subtitle">Stap-voor-stap bereidingswijze voor ${phase.code.toLowerCase()}.</p>

        <div class="cooking-tabs" role="tablist" aria-label="Kies gerecht om te koken">
          ${tabsHtml}
        </div>

        <article class="cooking-hero">
          <div class="cooking-hero__media">
            <img
              class="cooking-hero__img ${recipe.rotateImage ? 'img-rotate-90' : ''}"
              src="${recipe.image}"
              alt="${recipe.title}"
            />
          </div>
          <div class="cooking-hero__info">
            <div>
              <h2 class="cooking-hero__name">${recipe.title}</h2>
              <div class="prep-time">
                <img src="assets/icons/clock.svg" width="16" height="16" alt="" />
                <span>${recipe.prepTime}</span>
              </div>
            </div>
            <button
              type="button"
              class="cook-timer-btn ${isTimerRunningHere ? 'is-running' : ''}"
              id="cook-timer-btn"
              data-action="toggle-cook-timer"
              data-recipe-id="${recipe.id}"
              data-minutes="${recipe.prepMinutes}"
            >
              ${timerLabel}
            </button>
          </div>
        </article>

        <div class="cooking-tip">
          <img src="assets/icons/info.svg" width="20" height="20" alt="" />
          <div>
            <strong>${phase.name}:</strong> ${phase.safetyTip}<br />
            <span style="opacity:0.85">Benodigd: ${ingredientsSummary}</span>
          </div>
        </div>

        <h3 class="recipes__section-label">Bereidingswijze</h3>
        <ol class="cook-steps">
          ${stepsHtml}
        </ol>

        <button
          type="button"
          class="btn btn--outline"
          data-action="view-plate-from-cook"
          data-recipe-id="${recipe.id}"
        >
          Bekijk ingrediënten &amp; producten
        </button>
      </section>
    `;
  }

  function bindCookingEvents(container) {
    container.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;

      if (action === 'select-cook-recipe') {
        stopTimer();
        global.AppState.setState({ activeCookingRecipeId: target.dataset.recipeId });
      } else if (action === 'toggle-cook-step') {
        global.AppState.toggleCookStep(target.dataset.recipeId, Number(target.dataset.stepIndex));
      } else if (action === 'view-plate-from-cook') {
        global.AppState.navigate('exploding-plate', {
          selectedRecipeId: target.dataset.recipeId,
          plateExploded: false,
          selectedIngredientId: null
        });
      } else if (action === 'toggle-cook-timer') {
        const recipeId = target.dataset.recipeId;
        const mins = Number(target.dataset.minutes || 5);
        if (timerInterval && timerRecipeId === recipeId) {
          stopTimer();
          updateTimerButton();
          if (global.AppUI && global.AppUI.showToast) {
            global.AppUI.showToast('Timer gestopt');
          }
        } else {
          stopTimer();
          timerRecipeId = recipeId;
          timerSecondsLeft = mins * 60;
          updateTimerButton();
          timerInterval = setInterval(() => {
            timerSecondsLeft -= 1;
            if (timerSecondsLeft <= 0) {
              stopTimer();
              if (global.AppUI && global.AppUI.showToast) {
                global.AppUI.showToast('Timer klaar! Je maaltijd is gereed.');
              }
            }
            updateTimerButton();
          }, 1000);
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
