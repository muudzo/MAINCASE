/* Maaltijden — Calm Protein-First Swipe Deck & Unified Inline List View */

(function (global) {
  'use strict';

  let dragCleanup = null;

  const ICONS = {
    chevronDown: `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    chevronRight: `<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M6 4l4 4-4 4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    pass: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    undo: `<svg width="17" height="17" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 14L4 9l5-5" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11" stroke="currentColor" stroke-width="2.1" stroke-linecap="round"/></svg>`,
    like: `<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    plus: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    check: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    plate: `<svg width="40" height="40" viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="18" stroke="currentColor" stroke-width="2"/><circle cx="24" cy="24" r="11" stroke="currentColor" stroke-width="1.5" stroke-dasharray="3 3"/></svg>`
  };

  function renderDailyProteinStrip(state) {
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

  function renderProteinRail(activeTier) {
    const labels = {
      all: 'Alles',
      hoog: 'Hoog 11g+',
      gemiddeld: 'Middel',
      licht: 'Licht'
    };

    return `
      <div class="segmented protein-rail" role="tablist" aria-label="Filter op eiwitniveau">
        ${global.AppData.PROTEIN_TIERS.map((tier) => {
          const isActive = tier.id === activeTier;
          return `
            <button
              type="button"
              class="segmented__btn ${isActive ? 'is-active' : ''}"
              data-action="select-protein-tier"
              data-tier="${tier.id}"
              role="tab"
              aria-selected="${isActive}"
            >
              ${labels[tier.id] || tier.shortLabel}
            </button>
          `;
        }).join('')}
      </div>
    `;
  }

  function renderSwipeCard(recipe, state, stackIndex) {
    const insight = global.AppData.getRecipeEasyInsight(recipe, state.phaseId);
    const n = recipe.nutrition || { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    const isAdded = (state.shoppingMealIds || []).includes(recipe.id);

    const mediaMod =
      recipe.mediaBg === 'light'
        ? 'swipe-card__media--light'
        : recipe.mediaBg === 'warm'
          ? 'swipe-card__media--warm'
          : '';

    const stackClass =
      stackIndex === 0
        ? 'swipe-card--top'
        : stackIndex === 1
          ? 'swipe-card--second'
          : 'swipe-card--third';

    return `
      <article
        class="swipe-card ${stackClass}"
        data-recipe-id="${recipe.id}"
        data-stack-index="${stackIndex}"
        aria-hidden="${stackIndex !== 0}"
      >
        <div class="swipe-stamp swipe-stamp--like" aria-hidden="true">OP LIJST</div>
        <div class="swipe-stamp swipe-stamp--pass" aria-hidden="true">WEG</div>

        <div class="swipe-card__media ${mediaMod}">
          <img
            class="swipe-card__img ${recipe.rotateImage ? 'swipe-card__img--rotate' : ''}"
            src="${recipe.image}"
            alt="${recipe.title}"
            draggable="false"
          />
          ${isAdded ? `<span class="swipe-card__saved-dot" aria-label="Al op lijst">${ICONS.check}</span>` : ''}
        </div>

        <div class="swipe-card__body">
          <div class="swipe-card__head">
            <h2 class="swipe-card__title">${recipe.title}</h2>
            <p class="swipe-card__meta">
              <span>${n.kcal} kcal</span>
              <span aria-hidden="true">·</span>
              <span>${recipe.prepTime}</span>
              ${recipe.source ? `<span aria-hidden="true">·</span><span class="ifso-tag">IFSO</span>` : ''}
            </p>
          </div>

          <div class="swipe-card__macros" aria-label="Voedingswaarde per portie">
            <div class="swipe-card__macro-top">
              <span class="swipe-card__protein-val">${n.protein}g eiwit</span>
              <span class="swipe-card__goal-pct">${insight.proteinGoalPct}% dagdoel</span>
            </div>
            <div class="macro-bar" aria-hidden="true">
              <span class="macro-bar__seg macro-bar__seg--protein" style="width: ${insight.shares.proteinPct}%;"></span>
              <span class="macro-bar__seg macro-bar__seg--carbs" style="width: ${insight.shares.carbsPct}%;"></span>
              <span class="macro-bar__seg macro-bar__seg--fat" style="width: ${insight.shares.fatPct}%;"></span>
            </div>
            <div class="macro-legend">
              <span class="macro-legend__item"><span class="macro-dot macro-dot--protein"></span><strong>${n.protein}g</strong> Eiwit</span>
              <span class="macro-legend__item"><span class="macro-dot macro-dot--carbs"></span><strong>${n.carbs}g</strong> Koolh.</span>
              <span class="macro-legend__item"><span class="macro-dot macro-dot--fat"></span><strong>${n.fat}g</strong> Vet</span>
            </div>
          </div>

          <button
            type="button"
            class="swipe-card__inspect"
            data-action="choose-recipe"
            data-recipe-id="${recipe.id}"
          >
            <span>Ingrediënten &amp; bord bekijken</span>
            ${ICONS.chevronRight}
          </button>
        </div>
      </article>
    `;
  }

  function renderSwipeMode(state, activeTier) {
    const deck = global.AppState.getActiveSwipeDeck(state.phaseId, activeTier);
    const canUndo = (state.swipeHistory || []).length > 0;

    if (deck.length === 0) {
      const tierObj = global.AppData.getProteinTierById(activeTier);
      return `
        <div class="swipe-empty">
          <div class="swipe-empty__icon" aria-hidden="true">${ICONS.plate}</div>
          <h2 class="swipe-empty__title">Alles bekeken in ${tierObj.shortLabel}</h2>
          <p class="swipe-empty__text">
            Haal de stapel terug of bekijk je boodschappenlijst.
          </p>
          <div class="swipe-empty__actions">
            <button type="button" class="btn btn--primary btn--sm" data-action="restore-deck">
              Herstel recepten
            </button>
            ${
              activeTier !== 'all'
                ? `<button type="button" class="btn btn--outline btn--sm" data-action="select-protein-tier" data-tier="all">Toon alles</button>`
                : `<button type="button" class="btn btn--outline btn--sm" data-action="go-shopping">Naar boodschappen</button>`
            }
          </div>
        </div>
      `;
    }

    const visibleCards = deck.slice(0, 3);
    const topRecipe = visibleCards[0];
    const cardsMarkup = visibleCards
      .slice()
      .reverse()
      .map((recipe, revIdx) => {
        const stackIndex = visibleCards.length - 1 - revIdx;
        return renderSwipeCard(recipe, state, stackIndex);
      })
      .join('');

    return `
      <div class="swipe-stage" id="swipe-stage">
        ${cardsMarkup}
      </div>

      <div class="swipe-controls" aria-label="Swipe acties">
        <button
          type="button"
          class="swipe-btn swipe-btn--pass"
          data-action="swipe-pass"
          data-recipe-id="${topRecipe.id}"
          aria-label="Sla ${topRecipe.title} over"
          title="Weg"
        >
          ${ICONS.pass}
        </button>

        <button
          type="button"
          class="swipe-btn swipe-btn--undo"
          data-action="swipe-undo"
          ${canUndo ? '' : 'disabled'}
          aria-label="Vorige kaart terughalen"
          title="Terug"
        >
          ${ICONS.undo}
        </button>

        <button
          type="button"
          class="swipe-btn swipe-btn--like"
          data-action="swipe-like"
          data-recipe-id="${topRecipe.id}"
          aria-label="Voeg ${topRecipe.title} toe aan boodschappenlijst"
          title="Op lijst"
        >
          ${ICONS.like}
        </button>
      </div>
    `;
  }

  function renderListMode(state, activeTier) {
    const dismissed = new Set(state.dismissedRecipeIds || []);
    const allRecipes = global.AppData.getRecipesForPhaseAndProtein(state.phaseId, activeTier);
    const visibleRecipes = allRecipes.filter((r) => !dismissed.has(r.id));
    const hiddenCount = allRecipes.length - visibleRecipes.length;

    const listHtml = visibleRecipes.length
      ? visibleRecipes
          .map((recipe) => {
            const insight = global.AppData.getRecipeEasyInsight(recipe, state.phaseId);
            const n = recipe.nutrition || { kcal: 0, protein: 0, carbs: 0, fat: 0 };
            const isAdded = (state.shoppingMealIds || []).includes(recipe.id);

            return `
              <div class="recipe-row">
                <button
                  type="button"
                  class="recipe-row__main"
                  data-action="choose-recipe"
                  data-recipe-id="${recipe.id}"
                >
                  <div class="recipe-row__thumb">
                    <img
                      class="recipe-row__img ${recipe.rotateImage ? 'img-rotate-90--thumb' : ''}"
                      src="${recipe.image}"
                      alt="${recipe.title}"
                    />
                  </div>
                  <div class="recipe-row__info">
                    <h2 class="recipe-row__title">${recipe.title}</h2>
                    <p class="recipe-row__meta">
                      <strong>${n.protein}g eiwit</strong> · ${n.kcal} kcal · ${recipe.prepTime}${recipe.source ? ' · <span class="ifso-tag">IFSO</span>' : ''}
                    </p>
                    <div class="macro-bar recipe-row__bar" aria-hidden="true">
                      <span class="macro-bar__seg macro-bar__seg--protein" style="width: ${insight.shares.proteinPct}%;"></span>
                      <span class="macro-bar__seg macro-bar__seg--carbs" style="width: ${insight.shares.carbsPct}%;"></span>
                      <span class="macro-bar__seg macro-bar__seg--fat" style="width: ${insight.shares.fatPct}%;"></span>
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  class="row-toggle-btn ${isAdded ? 'is-added' : ''}"
                  data-action="toggle-list-recipe"
                  data-recipe-id="${recipe.id}"
                  aria-label="${isAdded ? `Verwijder ${recipe.title} van lijst` : `Voeg ${recipe.title} toe aan lijst`}"
                  aria-pressed="${isAdded}"
                >
                  ${isAdded ? ICONS.check : ICONS.plus}
                </button>
              </div>
            `;
          })
          .join('')
      : `
        <div class="swipe-empty">
          <p class="swipe-empty__text">Geen zichtbare recepten in dit eiwitniveau.</p>
          <button type="button" class="btn btn--primary btn--sm" data-action="restore-dismissed">
            Verborgen recepten tonen
          </button>
        </div>
      `;

    return `
      <div class="recipe-list">
        ${listHtml}
      </div>
      ${
        hiddenCount > 0
          ? `
            <div class="list-restore-bar">
              <button type="button" class="btn btn--ghost btn--sm" data-action="restore-dismissed">
                ${hiddenCount} ${hiddenCount === 1 ? 'verborgen recept' : 'verborgen recepten'} tonen
              </button>
            </div>
          `
          : ''
      }
    `;
  }

  function getPhaseChipLabel(phase) {
    const shortMap = {
      'fase-1': 'Fase 1 · Vloeibaar',
      'fase-2': 'Fase 2 · Zacht',
      'fase-3': 'Fase 3 · Vast'
    };
    return shortMap[phase.id] || phase.code;
  }

  function renderRecipes(state) {
    const phase = global.AppData.getPhaseById(state.phaseId);
    const activeTier = state.activeProteinTier || 'all';
    const viewMode = state.recipesViewMode === 'list' ? 'list' : 'swipe';

    return `
      <section class="screen screen--recipes ${viewMode === 'swipe' ? 'screen--swipe-home' : ''}" aria-label="Maaltijden">
        <div class="screen-topbar meals-topbar">
          <button
            type="button"
            class="pill-btn"
            data-action="open-phase-sheet"
            aria-label="Voedingsfase wijzigen: ${phase.bannerLabel}"
          >
            <span>${getPhaseChipLabel(phase)}</span>
            ${ICONS.chevronDown}
          </button>

          <div class="segmented segmented--compact" role="tablist" aria-label="Weergave maaltijden">
            <button
              type="button"
              class="segmented__btn ${viewMode === 'swipe' ? 'is-active' : ''}"
              data-action="set-recipes-view"
              data-mode="swipe"
              aria-selected="${viewMode === 'swipe'}"
            >
              Swipe
            </button>
            <button
              type="button"
              class="segmented__btn ${viewMode === 'list' ? 'is-active' : ''}"
              data-action="set-recipes-view"
              data-mode="list"
              aria-selected="${viewMode === 'list'}"
            >
              Lijst
            </button>
          </div>
        </div>

        ${renderDailyProteinStrip(state)}
        ${renderProteinRail(activeTier)}

        ${viewMode === 'swipe' ? renderSwipeMode(state, activeTier) : renderListMode(state, activeTier)}
      </section>
    `;
  }

  function animateCardExit(card, direction, callback) {
    if (!card) {
      callback();
      return;
    }
    const offsetX = direction === 'right' ? 420 : -420;
    const rot = direction === 'right' ? 18 : -18;
    const stamp = card.querySelector(direction === 'right' ? '.swipe-stamp--like' : '.swipe-stamp--pass');
    if (stamp) stamp.style.opacity = '1';

    card.style.transition = 'transform 240ms cubic-bezier(0.22, 1, 0.36, 1), opacity 210ms ease';
    card.style.transform = `translate3d(${offsetX}px, 18px, 0) rotate(${rot}deg)`;
    card.style.opacity = '0';

    window.setTimeout(callback, 210);
  }

  function completeSwipe(direction, recipeId) {
    const recipe = global.AppData.getRecipeById(recipeId);
    if (direction === 'right') {
      const added = global.AppState.likeSwipeRecipe(recipeId);
      if (global.AppUI && global.AppUI.showToast && recipe) {
        const protein = recipe.nutrition ? recipe.nutrition.protein : 0;
        global.AppUI.showToast(
          added ? `${recipe.title} (+${protein}g eiwit) op je lijst` : `${recipe.title} staat al op je lijst`
        );
      }
    } else {
      global.AppState.dismissRecipe(recipeId);
      if (global.AppUI && global.AppUI.showToast && recipe) {
        global.AppUI.showToast(`${recipe.title} overgeslagen`);
      }
    }
  }

  function cleanupSwipeGestures() {
    if (typeof dragCleanup === 'function') {
      dragCleanup();
      dragCleanup = null;
    }
  }

  function mountSwipeDeck(root) {
    cleanupSwipeGestures();
    const stage = root.querySelector('#swipe-stage');
    if (!stage) return;
    const topCard = stage.querySelector('.swipe-card--top');
    if (!topCard) return;

    const likeStamp = topCard.querySelector('.swipe-stamp--like');
    const passStamp = topCard.querySelector('.swipe-stamp--pass');
    const secondCard = stage.querySelector('.swipe-card--second');

    let dragging = false;
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let currentX = 0;
    let currentY = 0;
    let maxDist = 0;
    let lockedHorizontal = false;

    const onPointerDown = (e) => {
      if (e.target.closest('button, a')) return;
      if (e.button !== undefined && e.button !== 0) return;
      dragging = true;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      currentX = 0;
      currentY = 0;
      maxDist = 0;
      lockedHorizontal = false;
      topCard.style.transition = 'none';
      if (secondCard) secondCard.style.transition = 'none';
      try {
        topCard.setPointerCapture(pointerId);
      } catch (_) {}
    };

    const onPointerMove = (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      maxDist = Math.max(maxDist, Math.hypot(dx, dy));

      if (!lockedHorizontal && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 14) {
        dragging = false;
        topCard.style.transform = '';
        return;
      }
      if (Math.abs(dx) > 6) {
        lockedHorizontal = true;
      }

      currentX = dx;
      currentY = dy * 0.24;
      const rot = Math.max(-16, Math.min(16, dx / 16));
      topCard.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) rotate(${rot}deg)`;

      const progress = Math.min(1, Math.abs(dx) / 90);
      if (likeStamp) likeStamp.style.opacity = dx > 12 ? String(progress) : '0';
      if (passStamp) passStamp.style.opacity = dx < -12 ? String(progress) : '0';

      if (secondCard) {
        const nextScale = 0.96 + 0.04 * progress;
        const nextY = 8 - 8 * progress;
        secondCard.style.transform = `translate3d(0, ${nextY}px, 0) scale(${nextScale})`;
      }
    };

    const onPointerEnd = (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      dragging = false;
      try {
        topCard.releasePointerCapture(pointerId);
      } catch (_) {}

      const recipeId = topCard.dataset.recipeId;

      /* Clean tap on card opens Exploding Plate */
      if (maxDist < 8) {
        global.AppState.navigate('exploding-plate', {
          selectedRecipeId: recipeId,
          plateExploded: false,
          selectedIngredientId: null
        });
        return;
      }

      if (currentX > 82) {
        animateCardExit(topCard, 'right', () => completeSwipe('right', recipeId));
      } else if (currentX < -82) {
        animateCardExit(topCard, 'left', () => completeSwipe('left', recipeId));
      } else {
        topCard.style.transition = 'transform 260ms cubic-bezier(0.34, 1.56, 0.64, 1)';
        topCard.style.transform = '';
        if (likeStamp) likeStamp.style.opacity = '0';
        if (passStamp) passStamp.style.opacity = '0';
        if (secondCard) {
          secondCard.style.transition = 'transform 240ms ease';
          secondCard.style.transform = '';
        }
      }
    };

    topCard.addEventListener('pointerdown', onPointerDown);
    topCard.addEventListener('pointermove', onPointerMove);
    topCard.addEventListener('pointerup', onPointerEnd);
    topCard.addEventListener('pointercancel', onPointerEnd);

    dragCleanup = () => {
      topCard.removeEventListener('pointerdown', onPointerDown);
      topCard.removeEventListener('pointermove', onPointerMove);
      topCard.removeEventListener('pointerup', onPointerEnd);
      topCard.removeEventListener('pointercancel', onPointerEnd);
    };
  }

  function bindRecipesEvents(container) {
    container.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;

      if (action === 'select-protein-tier') {
        const tier = target.dataset.tier || 'all';
        global.AppState.setState({ activeProteinTier: tier });
      } else if (action === 'set-recipes-view') {
        const mode = target.dataset.mode === 'list' ? 'list' : 'swipe';
        global.AppState.setState({ recipesViewMode: mode });
      } else if (action === 'open-phase-sheet') {
        global.AppState.openSheet('phase');
      } else if (action === 'open-nutrition-sheet') {
        global.AppState.openSheet('nutrition');
      } else if (action === 'go-shopping') {
        global.AppState.navigate('shopping');
      } else if (action === 'swipe-pass') {
        const recipeId = target.dataset.recipeId;
        const topCard = container.querySelector('.swipe-card--top');
        animateCardExit(topCard, 'left', () => completeSwipe('left', recipeId));
      } else if (action === 'swipe-like') {
        const recipeId = target.dataset.recipeId;
        const topCard = container.querySelector('.swipe-card--top');
        animateCardExit(topCard, 'right', () => completeSwipe('right', recipeId));
      } else if (action === 'swipe-undo') {
        const undone = global.AppState.undoLastSwipe();
        if (undone && global.AppUI && global.AppUI.showToast) {
          const rec = global.AppData.getRecipeById(undone.recipeId);
          global.AppUI.showToast(`${rec ? rec.title : 'Recept'} teruggezet`);
        }
      } else if (action === 'restore-deck') {
        global.AppState.restoreDismissedRecipes(undefined, { includeLiked: true });
        if (global.AppUI && global.AppUI.showToast) {
          global.AppUI.showToast('Alle recepten zijn weer terug in de stapel');
        }
      } else if (action === 'restore-dismissed') {
        global.AppState.restoreDismissedRecipes(undefined, { includeLiked: false });
        if (global.AppUI && global.AppUI.showToast) {
          global.AppUI.showToast('Verborgen recepten weer zichtbaar');
        }
      } else if (action === 'toggle-list-recipe') {
        const recipeId = target.dataset.recipeId;
        const st = global.AppState.getState();
        const rec = global.AppData.getRecipeById(recipeId);
        if ((st.shoppingMealIds || []).includes(recipeId)) {
          global.AppState.removeMealFromShopping(recipeId);
          if (global.AppUI && global.AppUI.showToast && rec) {
            global.AppUI.showToast(`${rec.title} van lijst gehaald`);
          }
        } else {
          global.AppState.addMealToShopping(recipeId);
          if (global.AppUI && global.AppUI.showToast && rec) {
            global.AppUI.showToast(`${rec.title} op boodschappenlijst gezet`);
          }
        }
      } else if (action === 'choose-recipe') {
        const recipeId = target.dataset.recipeId;
        global.AppState.navigate('exploding-plate', {
          selectedRecipeId: recipeId,
          plateExploded: false,
          selectedIngredientId: null
        });
      } else if (action === 'go-back') {
        global.AppState.goBack('recipes');
      }
    });
  }

  global.AppViews = global.AppViews || {};
  global.AppViews.recipes = {
    renderRecipes,
    renderOtherRecipes: renderRecipes,
    mount: mountSwipeDeck,
    cleanup: cleanupSwipeGestures,
    bindEvents: bindRecipesEvents
  };
})(window);
