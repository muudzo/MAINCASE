/* Welcome & Phase Selection Onboarding Screens */

(function (global) {
  'use strict';

  function renderWelcome(state) {
    const phase = global.AppData.getPhaseById(state.phaseId);

    return `
      <section class="screen screen--welcome" aria-label="Welkom">
        <h1 class="welcome__title">Welkom terug!</h1>
        <p class="welcome__subtitle">Zit je nog in deze voedingsfase?</p>

        <div class="welcome__phase-box">
          <img src="assets/icons/phase-utensils.svg" width="44" height="44" alt="" />
          <span class="welcome__phase-code">${phase.code}</span>
          <p class="welcome__phase-label">${phase.name}</p>
          <p class="welcome__phase-desc">${phase.description}</p>
        </div>

        <div class="welcome__actions">
          <button type="button" class="btn btn--primary" data-action="welcome-continue">
            Ja, doorgaan
          </button>
          <button type="button" class="btn btn--outline" data-action="welcome-change-phase">
            Voedingsfase wijzigen
          </button>
        </div>

        <div class="welcome__disclaimer">
          <img class="welcome__disclaimer-icon" src="assets/icons/info.svg" width="18" height="18" alt="" />
          <p class="welcome__disclaimer-text">
            Wijzig je voedingsfase alleen op advies van je behandelteam.
          </p>
        </div>
      </section>
    `;
  }

  function renderPhaseSelect(state) {
    const selectedId = state.pendingPhaseId || state.phaseId;
    const canGoBack = (state.history || []).length > 0;

    const cardsHtml = global.AppData.PHASES.map((phase) => {
      const isSelected = phase.id === selectedId;
      return `
        <button
          type="button"
          class="phase-card ${isSelected ? 'is-selected' : ''}"
          data-action="select-phase"
          data-phase-id="${phase.id}"
          role="radio"
          aria-checked="${isSelected}"
        >
          <div class="phase-card__media">
            <img class="phase-card__img" src="${phase.image}" alt="${phase.name}" />
          </div>
          <div class="phase-card__body">
            <span class="phase-card__badge">${phase.code}</span>
            <h2 class="phase-card__title">${phase.name}</h2>
            <p class="phase-card__desc">${phase.description}</p>
          </div>
          <span class="radio-dot ${isSelected ? 'is-selected' : ''}" aria-hidden="true">${isSelected ? '✓' : ''}</span>
        </button>
      `;
    }).join('');

    return `
      <section class="screen screen--phase" aria-label="Kies je voedingsfase">
        ${
          canGoBack
            ? `
              <div class="screen-topbar">
                <button type="button" class="back-btn" data-action="go-back" aria-label="Terug">
                  <img src="assets/icons/back-arrow.svg" width="26" height="20" alt="" />
                </button>
              </div>
            `
            : ''
        }

        <h1 class="screen-title phase-screen__title">Kies je voedingsfase</h1>
        <p class="phase-screen__subtitle">Kies de fase die past bij wat je nu mag eten.</p>

        <div class="phase-list" role="radiogroup" aria-label="Voedingsfases">
          ${cardsHtml}
        </div>

        <button
          type="button"
          class="btn ${selectedId ? 'btn--primary' : 'btn--outline'}"
          data-action="confirm-phase"
        >
          Doorgaan
        </button>
      </section>
    `;
  }

  function bindWelcomeEvents(container) {
    container.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;

      if (action === 'welcome-continue') {
        global.AppState.navigate('recipes', { phaseConfirmed: true });
      } else if (action === 'welcome-change-phase') {
        const current = global.AppState.getState().phaseId;
        global.AppState.navigate('phase-select', { pendingPhaseId: current });
      } else if (action === 'select-phase') {
        global.AppState.setState({ pendingPhaseId: target.dataset.phaseId });
      } else if (action === 'confirm-phase') {
        const st = global.AppState.getState();
        const chosenPhaseId = st.pendingPhaseId || st.phaseId;
        const chosenPhase = global.AppData.getPhaseById(chosenPhaseId);
        const featured = global.AppData.getFeaturedRecipe(chosenPhaseId, st.activeProteinTier || 'all');
        global.AppState.navigate('recipes', {
          phaseId: chosenPhaseId,
          phaseConfirmed: true,
          selectedRecipeId: featured.id
        });
      }
    });
  }

  global.AppViews = global.AppViews || {};
  global.AppViews.welcome = {
    renderWelcome,
    renderPhaseSelect,
    bindEvents: bindWelcomeEvents
  };
})(window);
