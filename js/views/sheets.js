/* Reusable In-Shell Bottom Sheets: Voedingsfase, Dagvoeding & Doel, Huishouden, Koken Ingrediënten */

(function (global) {
  'use strict';

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderPhaseSheet(state) {
    const selectedId = state.phaseId || 'fase-1';
    const cardsHtml = global.AppData.PHASES.map((phase) => {
      const isSelected = phase.id === selectedId;
      return `
        <button
          type="button"
          class="phase-card phase-card--compact ${isSelected ? 'is-selected' : ''}"
          data-sheet-action="choose-phase"
          data-phase-id="${phase.id}"
          role="radio"
          aria-checked="${isSelected}"
        >
          <div class="phase-card__media">
            <img class="phase-card__img" src="${phase.image}" alt="${phase.name}" />
          </div>
          <div class="phase-card__body">
            <span class="phase-card__badge">${phase.code}</span>
            <h3 class="phase-card__title">${phase.name}</h3>
            <p class="phase-card__desc">${phase.description}</p>
          </div>
          <span class="radio-dot ${isSelected ? 'is-selected' : ''}" aria-hidden="true">${isSelected ? '✓' : ''}</span>
        </button>
      `;
    }).join('');

    return {
      title: 'Voedingsfase kiezen',
      body: `
        <div class="phase-list phase-list--sheet" role="radiogroup" aria-label="Voedingsfases">
          ${cardsHtml}
        </div>
        <div class="welcome__disclaimer welcome__disclaimer--sheet">
          <img class="welcome__disclaimer-icon" src="assets/icons/info.svg" width="18" height="18" alt="" />
          <p class="welcome__disclaimer-text">
            Wijzig je voedingsfase alleen op advies van je behandelteam.
          </p>
        </div>
      `
    };
  }

  function renderNutritionSheet(state) {
    const day = global.AppData.calculateDayNutrition(
      state.shoppingMealIds,
      state.phaseId,
      state.customProteinGoal
    );
    const phase = global.AppData.getPhaseById(state.phaseId);
    const mealCount = (state.shoppingMealIds || []).length;
    const proteinBar = Math.min(100, day.proteinPct);
    const kcalBar = Math.min(100, day.kcalPct);

    return {
      title: 'Dagvoeding & eiwitdoel',
      body: `
        <p class="sheet-copy">
          ${phase.bannerLabel} · ${mealCount} ${mealCount === 1 ? 'recept' : 'recepten'} op je lijst.
        </p>

        <div class="sheet-meter-group">
          <div>
            <div class="sheet-meter__row">
              <span class="sheet-meter__name">Eiwit</span>
              <span class="sheet-meter__val"><strong>${day.protein} g</strong> / ${day.targetProtein} g (${day.proteinPct}%)</span>
            </div>
            <div class="meter-track">
              <span class="meter-fill ${day.proteinPct >= 100 ? 'meter-fill--success' : ''}" style="width: ${proteinBar}%;"></span>
            </div>
          </div>

          <div>
            <div class="sheet-meter__row">
              <span class="sheet-meter__name">Energie</span>
              <span class="sheet-meter__val"><strong>${day.kcal}</strong> / ${day.targetKcal} kcal</span>
            </div>
            <div class="meter-track">
              <span class="meter-fill meter-fill--carbs" style="width: ${kcalBar}%;"></span>
            </div>
          </div>
        </div>

        <div class="card card--subtle">
          <div class="macro-bar" style="margin-bottom: 10px;" aria-hidden="true">
            <span class="macro-bar__seg macro-bar__seg--protein" style="width: ${day.shares.proteinPct}%;"></span>
            <span class="macro-bar__seg macro-bar__seg--carbs" style="width: ${day.shares.carbsPct}%;"></span>
            <span class="macro-bar__seg macro-bar__seg--fat" style="width: ${day.shares.fatPct}%;"></span>
          </div>
          <div class="macro-legend">
            <span class="macro-legend__item"><span class="macro-dot macro-dot--protein"></span><strong>${day.protein}g</strong> Eiwit</span>
            <span class="macro-legend__item"><span class="macro-dot macro-dot--carbs"></span><strong>${day.carbs}g</strong> Koolh.</span>
            <span class="macro-legend__item"><span class="macro-dot macro-dot--fat"></span><strong>${day.fat}g</strong> Vet</span>
          </div>
        </div>

        <p class="sheet-copy">${day.easyMessage}</p>

        <div class="goal-stepper">
          <span class="goal-stepper__label">Dagdoel eiwit</span>
          <div class="goal-stepper__controls">
            <button type="button" class="goal-step-btn" data-sheet-action="adjust-protein-goal" data-delta="-5" aria-label="5 gram minder">−5g</button>
            <strong class="goal-stepper__val">${day.targetProtein} g</strong>
            <button type="button" class="goal-step-btn" data-sheet-action="adjust-protein-goal" data-delta="5" aria-label="5 gram meer">+5g</button>
          </div>
        </div>
      `
    };
  }

  function renderHouseholdSheet(state) {
    const hh = state.household || {};
    const isConnected = Boolean(hh.code);

    if (!isConnected) {
      return {
        title: 'Samen boodschappen doen',
        body: `
          <p class="sheet-copy">
            Deel je boodschappenlijst met een partner of huisgenoot. Alles wat jullie toevoegen of afvinken blijft live gelijk.
          </p>

          <label class="sheet-field">
            <span class="sheet-field__label">Jouw naam</span>
            <input
              type="text"
              class="field-input"
              id="sheet-hh-name"
              value="${escapeHtml(hh.memberName || 'Ik')}"
              placeholder="Bijv. Lisa of Partner"
              maxlength="24"
            />
          </label>

          <button type="button" class="btn btn--primary" data-sheet-action="create-household">
            Start nieuw huishouden
          </button>

          <div class="sheet-divider"><span>of koppel met een code</span></div>

          <div class="sheet-inline-row">
            <input
              type="text"
              class="field-input field-input--code"
              id="sheet-hh-code"
              placeholder="CODE (bijv. K7M4P2)"
              maxlength="12"
              autocomplete="off"
            />
            <button type="button" class="btn btn--outline btn--sm" data-sheet-action="join-household">
              Koppel
            </button>
          </div>
        `
      };
    }

    const syncLabel =
      hh.syncStatus === 'syncing'
        ? 'Synchroniseren…'
        : hh.syncStatus === 'local'
          ? 'Gedeeld op dit apparaat'
          : 'Live gesynchroniseerd';
    const updatedBy = hh.lastUpdatedBy ? ` · laatst door ${escapeHtml(hh.lastUpdatedBy)}` : '';

    return {
      title: 'Huishouden',
      body: `
        <div class="hh-status-card">
          <span class="hh-status-card__top">
            <span class="sync-dot ${hh.syncStatus === 'syncing' ? 'sync-dot--syncing' : ''}" aria-hidden="true"></span>
            ${syncLabel}
          </span>
          <span class="hh-status-card__meta">
            Code: <strong>${escapeHtml(hh.code)}</strong> · Jij: ${escapeHtml(hh.memberName || 'Ik')}${updatedBy}
          </span>
        </div>

        <p class="sheet-copy">
          Deel de link of code zodat een huisgenoot live kan meelezen en afvinken.
        </p>

        <button type="button" class="btn btn--primary" data-sheet-action="share-household-link">
          Deel uitnodigingslink
        </button>

        <button type="button" class="btn btn--outline" data-sheet-action="copy-household-code">
          Kopieer code ${escapeHtml(hh.code)}
        </button>

        <div class="sheet-utility-row">
          <button type="button" class="btn btn--ghost btn--sm" style="width:auto;" data-sheet-action="refresh-household">
            Nu verversen
          </button>
          <button type="button" class="btn--danger-text" data-sheet-action="leave-household">
            Ontkoppel
          </button>
        </div>
      `
    };
  }

  function renderCookIngredientsSheet(state) {
    const recipe = global.AppData.getRecipeById(state.activeCookingRecipeId || state.selectedRecipeId);
    if (!recipe) {
      return { title: 'Ingrediënten', body: '<p class="sheet-copy">Geen ingrediënten gevonden.</p>' };
    }

    const rowsHtml = (recipe.ingredients || [])
      .map((ing) => {
        const prod = global.AppData.PRODUCTS[ing.productId];
        const label = ing.label || (prod ? prod.culinaryName || prod.listName : ing.productId);
        return `
          <li class="ingredient-line">
            <span>${escapeHtml(label)}</span>
            <span class="ingredient-line__qty">${escapeHtml(ing.amount)}</span>
          </li>
        `;
      })
      .join('');

    return {
      title: `Ingrediënten · ${recipe.title}`,
      body: `
        <ul class="ingredient-lines">
          ${rowsHtml}
        </ul>
      `
    };
  }

  function render(layerEl, state) {
    if (!layerEl) return;
    const sheetType = state.activeSheet;

    if (!sheetType) {
      layerEl.classList.remove('is-open');
      layerEl.setAttribute('aria-hidden', 'true');
      return;
    }

    let content = null;
    if (sheetType === 'phase') {
      content = renderPhaseSheet(state);
    } else if (sheetType === 'nutrition') {
      content = renderNutritionSheet(state);
    } else if (sheetType === 'household') {
      content = renderHouseholdSheet(state);
    } else if (sheetType === 'cook-ingredients') {
      content = renderCookIngredientsSheet(state);
    }

    if (!content) {
      layerEl.classList.remove('is-open');
      layerEl.setAttribute('aria-hidden', 'true');
      return;
    }

    layerEl.innerHTML = `
      <div class="app-sheet-backdrop" data-sheet-action="close"></div>
      <div class="app-sheet" role="dialog" aria-modal="true" aria-label="${escapeHtml(content.title)}">
        <div class="app-sheet__handle" aria-hidden="true"></div>
        <div class="app-sheet__header">
          <h2 class="app-sheet__title">${escapeHtml(content.title)}</h2>
          <button type="button" class="app-sheet__close" data-sheet-action="close" aria-label="Sluiten">&times;</button>
        </div>
        <div class="app-sheet__body">
          ${content.body}
        </div>
      </div>
    `;

    layerEl.setAttribute('aria-hidden', 'false');
    window.requestAnimationFrame(() => {
      layerEl.classList.add('is-open');
    });
  }

  function bindEvents(layerEl) {
    if (!layerEl) return;

    layerEl.addEventListener('click', (e) => {
      const target = e.target.closest('[data-sheet-action]');
      if (!target) return;
      const action = target.dataset.sheetAction;

      if (action === 'close') {
        global.AppState.closeSheet();
      } else if (action === 'choose-phase') {
        const chosenPhaseId = target.dataset.phaseId;
        const chosenPhase = global.AppData.getPhaseById(chosenPhaseId);
        const st = global.AppState.getState();
        const featured = global.AppData.getFeaturedRecipe(chosenPhaseId, st.activeProteinTier || 'all');
        global.AppState.setState({
          phaseId: chosenPhaseId,
          pendingPhaseId: chosenPhaseId,
          phaseConfirmed: true,
          selectedRecipeId: featured.id,
          activeSheet: null
        });
        if (global.AppUI && global.AppUI.showToast) {
          global.AppUI.showToast(`${chosenPhase.code} — ${chosenPhase.name}`);
        }
      } else if (action === 'adjust-protein-goal') {
        const st = global.AppState.getState();
        const phase = global.AppData.getPhaseById(st.phaseId);
        const current = Number(st.customProteinGoal) || phase.dailyTargets.protein;
        const delta = Number(target.dataset.delta) || 0;
        const next = Math.max(30, Math.min(160, current + delta));
        global.AppState.setState({ customProteinGoal: next });
      } else if (action === 'create-household') {
        const nameInput = layerEl.querySelector('#sheet-hh-name');
        const memberName = nameInput ? nameInput.value.trim() : 'Ik';
        if (global.HouseholdSync) {
          global.HouseholdSync.createHousehold(memberName).then((res) => {
            if (res.ok && global.AppUI && global.AppUI.showToast) {
              global.AppUI.showToast(`Huishoudcode ${res.code} aangemaakt`);
            }
          });
        }
      } else if (action === 'join-household') {
        const codeInput = layerEl.querySelector('#sheet-hh-code');
        const nameInput = layerEl.querySelector('#sheet-hh-name');
        const rawCode = codeInput ? codeInput.value : '';
        const memberName = nameInput ? nameInput.value.trim() : 'Partner';
        if (global.HouseholdSync) {
          global.HouseholdSync.joinHousehold(rawCode, memberName).then((res) => {
            if (res.ok) {
              global.AppState.closeSheet();
            }
            if (global.AppUI && global.AppUI.showToast) {
              global.AppUI.showToast(res.ok ? `Gekoppeld aan ${res.code}` : res.error);
            }
          });
        }
      } else if (action === 'share-household-link') {
        const st = global.AppState.getState();
        const code = st.household && st.household.code;
        if (!code || !global.HouseholdSync) return;
        const shareUrl = global.HouseholdSync.getShareUrl(code);
        if (typeof navigator.share === 'function') {
          navigator
            .share({
              title: 'Samen boodschappen doen',
              text: `Doe mee met onze boodschappenlijst (code: ${code})`,
              url: shareUrl
            })
            .catch(() => {
              if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(shareUrl).catch(() => {});
              }
              if (global.AppUI && global.AppUI.showToast) {
                global.AppUI.showToast(`Deellink gekopieerd (${code})`);
              }
            });
        } else {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            navigator.clipboard.writeText(shareUrl).catch(() => {});
          }
          if (global.AppUI && global.AppUI.showToast) {
            global.AppUI.showToast(`Deellink gekopieerd (${code})`);
          }
        }
      } else if (action === 'copy-household-code') {
        const st = global.AppState.getState();
        const code = st.household && st.household.code;
        if (!code) return;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(code).catch(() => {});
        }
        if (global.AppUI && global.AppUI.showToast) {
          global.AppUI.showToast(`Code ${code} gekopieerd`);
        }
      } else if (action === 'refresh-household') {
        if (global.HouseholdSync) {
          global.HouseholdSync.pullNow({ silent: false }).then((res) => {
            if (global.AppUI && global.AppUI.showToast) {
              global.AppUI.showToast(res.ok ? 'Huishoudlijst bijgewerkt' : 'Kon huishouden niet bereiken');
            }
          });
        }
      } else if (action === 'leave-household') {
        if (global.HouseholdSync) {
          global.HouseholdSync.leaveHousehold();
          global.AppState.closeSheet();
          if (global.AppUI && global.AppUI.showToast) {
            global.AppUI.showToast('Huishouden ontkoppeld');
          }
        }
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const st = global.AppState.getState();
        if (st.activeSheet) {
          global.AppState.closeSheet();
        }
      }
    });
  }

  global.AppViews = global.AppViews || {};
  global.AppViews.sheets = {
    render,
    bindEvents
  };
})(window);
