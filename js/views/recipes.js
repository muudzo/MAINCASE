/* Tinder-Style Meal Swipe Inspiration (Divided by Protein, Zero-Friction Macros & Calories) */

(function (global) {
  'use strict';

  let dragCleanup = null;

  function renderProteinBarSvg(tierId) {
    if (tierId === 'hoog') {
      return `
        <svg width="20" height="16" viewBox="0 0 20 16" fill="none" aria-hidden="true">
          <rect x="1" y="9" width="4.5" height="6" rx="1.5" fill="currentColor"/>
          <rect x="7.5" y="5" width="4.5" height="10" rx="1.5" fill="currentColor"/>
          <rect x="14" y="1" width="4.5" height="14" rx="1.5" fill="currentColor"/>
        </svg>
      `;
    }
    if (tierId === 'gemiddeld') {
      return `
        <svg width="20" height="16" viewBox="0 0 20 16" fill="none" aria-hidden="true">
          <rect x="1" y="9" width="4.5" height="6" rx="1.5" fill="currentColor"/>
          <rect x="7.5" y="5" width="4.5" height="10" rx="1.5" fill="currentColor"/>
          <rect x="14" y="1" width="4.5" height="14" rx="1.5" fill="currentColor" opacity="0.24"/>
        </svg>
      `;
    }
    if (tierId === 'licht') {
      return `
        <svg width="20" height="16" viewBox="0 0 20 16" fill="none" aria-hidden="true">
          <rect x="1" y="9" width="4.5" height="6" rx="1.5" fill="currentColor"/>
          <rect x="7.5" y="5" width="4.5" height="10" rx="1.5" fill="currentColor" opacity="0.24"/>
          <rect x="14" y="1" width="4.5" height="14" rx="1.5" fill="currentColor" opacity="0.24"/>
        </svg>
      `;
    }
    return `
      <svg width="20" height="16" viewBox="0 0 20 16" fill="none" aria-hidden="true">
        <circle cx="5" cy="8" r="3" fill="currentColor"/>
        <circle cx="10" cy="8" r="3" fill="currentColor" opacity="0.55"/>
        <circle cx="15" cy="8" r="3" fill="currentColor" opacity="0.28"/>
      </svg>
    `;
  }

  function renderDailyMiniMeter(state) {
    const day = global.AppData.calculateDayNutrition(
      state.shoppingMealIds,
      state.phaseId,
      state.customProteinGoal
    );
    const barWidth = Math.min(100, day.proteinPct);
    const mealCount = (state.shoppingMealIds || []).length;

    return `
      <button
        type="button"
        class="daily-mini-meter daily-mini-meter--${day.statusTone}"
        data-action="open-shopping-nutrition"
        aria-label="Dagoverzicht eiwit en calorieën openen"
      >
        <div class="daily-mini-meter__top">
          <span class="daily-mini-meter__label">
            <strong>${day.protein} / ${day.targetProtein} g</strong> eiwit vandaag
          </span>
          <span class="daily-mini-meter__kcal">
            ${day.kcal} kcal · ${mealCount} ${mealCount === 1 ? 'recept' : 'recepten'}
          </span>
        </div>
        <div class="daily-mini-meter__track" aria-hidden="true">
          <span class="daily-mini-meter__fill" style="width: ${barWidth}%;"></span>
        </div>
        <p class="daily-mini-meter__hint">${day.easyMessage}</p>
      </button>
    `;
  }

  function renderSwipeCard(recipe, state, stackIndex) {
    const tier = global.AppData.getProteinTierById(recipe.proteinTier);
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
        <div class="swipe-stamp swipe-stamp--like" aria-hidden="true">OP LIJST ✓</div>
        <div class="swipe-stamp swipe-stamp--pass" aria-hidden="true">WEG ✕</div>

        <div class="swipe-card__media ${mediaMod}">
          <img
            class="swipe-card__img ${recipe.rotateImage ? 'img-rotate-90' : ''}"
            src="${recipe.image}"
            alt="${recipe.title}"
            draggable="false"
          />
          <div class="swipe-card__badges">
            <span class="protein-pill protein-pill--${recipe.proteinTier}">
              ${tier.badge} · ${n.protein} g
            </span>
            <span class="time-pill">
              <img src="assets/icons/clock.svg" width="13" height="13" alt="" />
              ${recipe.prepTime}
            </span>
          </div>
          ${recipe.source ? `<span class="ifso-source-pill">📖 ${recipe.source}</span>` : ''}
          ${isAdded ? '<span class="swipe-card__saved-pill">✓ Al op je lijst</span>' : ''}
        </div>

        <div class="swipe-card__body">
          <div class="swipe-card__title-row">
            <h3 class="swipe-card__title">${recipe.title}</h3>
            <span class="swipe-card__kcal-badge">${n.kcal} kcal</span>
          </div>
          <p class="swipe-card__desc">${recipe.description}</p>

          <div class="easy-macro-box" aria-label="Voedingswaarde per portie">
            <div class="easy-macro-box__headline">
              <span class="easy-macro-box__tag">${insight.easyTag}</span>
              <span class="easy-macro-box__goal">${insight.plainSentence}</span>
            </div>

            <div class="macro-bar" aria-hidden="true">
              <span class="macro-bar__seg macro-bar__seg--protein" style="width: ${insight.shares.proteinPct}%;"></span>
              <span class="macro-bar__seg macro-bar__seg--carbs" style="width: ${insight.shares.carbsPct}%;"></span>
              <span class="macro-bar__seg macro-bar__seg--fat" style="width: ${insight.shares.fatPct}%;"></span>
            </div>

            <div class="macro-chips">
              <span class="macro-chip macro-chip--protein">
                <span class="macro-chip__dot"></span>
                <strong>${n.protein}g</strong> Eiwit
              </span>
              <span class="macro-chip macro-chip--carbs">
                <span class="macro-chip__dot"></span>
                <strong>${n.carbs}g</strong> Koolh.
              </span>
              <span class="macro-chip macro-chip--fat">
                <span class="macro-chip__dot"></span>
                <strong>${n.fat}g</strong> Vet
              </span>
            </div>
          </div>

          <button
            type="button"
            class="swipe-card__inspect-link"
            data-action="choose-recipe"
            data-recipe-id="${recipe.id}"
          >
            Bekijk ingrediënten in exploded view →
          </button>
        </div>
      </article>
    `;
  }

  function renderRecipes(state) {
    const phase = global.AppData.getPhaseById(state.phaseId);
    const activeTier = state.activeProteinTier || 'all';
    const deck = global.AppState.getActiveSwipeDeck(state.phaseId, activeTier);
    const totalInTier = global.AppData.getRecipesForPhaseAndProtein(state.phaseId, activeTier).length;
    const canUndo = (state.swipeHistory || []).length > 0;

    const proteinTabsHtml = global.AppData.PROTEIN_TIERS.map((tier) => {
      const isActive = tier.id === activeTier;
      const count = global.AppState.getActiveSwipeDeck(state.phaseId, tier.id).length;
      return `
        <button
          type="button"
          class="protein-tab ${isActive ? 'is-active' : ''}"
          data-action="select-protein-tier"
          data-tier="${tier.id}"
          aria-pressed="${isActive}"
        >
          <span class="protein-tab__icon">
            ${renderProteinBarSvg(tier.id)}
          </span>
          <span class="protein-tab__label">${tier.shortLabel}</span>
          <span class="protein-tab__sub">${tier.id === 'all' ? `${count} over` : tier.rangeLabel}</span>
        </button>
      `;
    }).join('');

    let deckHtml = '';
    if (deck.length > 0) {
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

      deckHtml = `
        <div class="swipe-header">
          <span class="swipe-header__label">
            Swipe links = weg · rechts = op lijst
          </span>
          <span class="swipe-header__counter">${deck.length} van ${totalInTier} over</span>
        </div>

        <div class="swipe-stage" id="swipe-stage">
          ${cardsMarkup}
        </div>

        <div class="swipe-controls" aria-label="Swipe acties">
          <button
            type="button"
            class="swipe-btn swipe-btn--pass"
            data-action="swipe-pass"
            data-recipe-id="${topRecipe.id}"
            aria-label="Verwijder ${topRecipe.title} uit inspiratie"
            title="Weg (verwijder dit recept)"
          >
            <span class="swipe-btn__glyph" aria-hidden="true">✕</span>
            <span class="swipe-btn__caption">Weg</span>
          </button>

          <button
            type="button"
            class="swipe-btn swipe-btn--undo"
            data-action="swipe-undo"
            ${canUndo ? '' : 'disabled'}
            aria-label="Vorige kaart terughalen"
            title="Herstel vorige"
          >
            <span class="swipe-btn__glyph" aria-hidden="true">↺</span>
            <span class="swipe-btn__caption">Terug</span>
          </button>

          <button
            type="button"
            class="swipe-btn swipe-btn--like"
            data-action="swipe-like"
            data-recipe-id="${topRecipe.id}"
            aria-label="Voeg ${topRecipe.title} toe aan boodschappenlijst"
            title="Voeg toe aan boodschappenlijst"
          >
            <span class="swipe-btn__glyph" aria-hidden="true">✓</span>
            <span class="swipe-btn__caption">Op lijst</span>
          </button>
        </div>
      `;
    } else {
      const tierObj = global.AppData.getProteinTierById(activeTier);
      deckHtml = `
        <div class="swipe-empty">
          <div class="swipe-empty__icon" aria-hidden="true">🍽️</div>
          <h2 class="swipe-empty__title">Alle recepten in "${tierObj.label}" bekeken</h2>
          <p class="swipe-empty__text">
            Je hebt alle kaarten in dit eiwitniveau doorgeswipet. Haal ze terug of bekijk je boodschappenlijst.
          </p>
          <div class="swipe-empty__actions">
            <button type="button" class="btn btn--primary" data-action="restore-deck">
              ↺ Herstel recepten
            </button>
            ${
              activeTier !== 'all'
                ? `<button type="button" class="btn btn--outline" data-action="select-protein-tier" data-tier="all">Toon alle eiwitniveaus</button>`
                : `<button type="button" class="btn btn--outline" data-action="open-shopping-nutrition">Naar boodschappenlijst</button>`
            }
          </div>
        </div>
      `;
    }

    return `
      <section class="screen screen--recipes screen--swipe-home" aria-label="Maaltijden ontdekken">
        <div class="phase-banner phase-banner--compact">
          <div class="phase-banner__info">
            <span class="phase-banner__label">Jouw voedingsfase</span>
            <span class="phase-banner__value">${phase.bannerLabel}</span>
          </div>
          <button type="button" class="phase-banner__action" data-action="open-phase-select">
            Wijzigen
          </button>
        </div>

        ${renderDailyMiniMeter(state)}

        <div class="recipes__title-row">
          <h1 class="recipes__heading">Kies op eiwit</h1>
          <button type="button" class="recipes__list-link" data-action="view-other-recipes">
            Lijstweergave
          </button>
        </div>

        <div class="protein-tabs" role="tablist" aria-label="Filter op eiwitniveau">
          ${proteinTabsHtml}
        </div>

        ${deckHtml}
      </section>
    `;
  }

  function renderOtherRecipes(state) {
    const filter = state.otherRecipesFilter || 'all';
    const dismissed = new Set(state.dismissedRecipeIds || []);
    const allRecipes = global.AppData.getRecipesForPhaseAndProtein(state.phaseId, filter);
    const activeRecipes = allRecipes.filter((r) => !dismissed.has(r.id));
    const hiddenCount = allRecipes.length - activeRecipes.length;

    const filterPillsHtml = global.AppData.PROTEIN_TIERS.map((tier) => {
      const isActive = filter === tier.id;
      return `
        <button
          type="button"
          class="filter-chip ${isActive ? 'is-active' : ''}"
          data-action="set-other-filter"
          data-filter="${tier.id}"
          aria-pressed="${isActive}"
        >
          ${tier.shortLabel}
        </button>
      `;
    }).join('');

    const listHtml = activeRecipes.length
      ? activeRecipes
          .map((recipe) => {
            const tier = global.AppData.getProteinTierById(recipe.proteinTier);
            const n = recipe.nutrition || { kcal: 0, protein: 0, carbs: 0, fat: 0 };
            const isAdded = (state.shoppingMealIds || []).includes(recipe.id);

            return `
              <div class="recipe-row-wrap">
                <button
                  type="button"
                  class="recipe-row ${isAdded ? 'recipe-row--recommended' : ''}"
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
                    <span class="recipe-row__meta-tag">
                      ${tier.badge} · ${n.protein} g eiwit · ${n.kcal} kcal${recipe.source ? ' · IFSO' : ''}
                    </span>
                    <h2 class="recipe-row__title">${recipe.title}</h2>
                    <p class="recipe-row__count">
                      ${n.carbs}g koolh. · ${n.fat}g vet · ${recipe.prepTime}
                    </p>
                  </div>
                </button>
                <div class="recipe-row__quick-actions">
                  <button
                    type="button"
                    class="row-icon-btn ${isAdded ? 'is-added' : ''}"
                    data-action="quick-add-recipe"
                    data-recipe-id="${recipe.id}"
                    aria-label="${isAdded ? 'Al op lijst' : 'Voeg toe aan boodschappenlijst'}"
                    title="${isAdded ? 'Al op lijst' : 'Op lijst zetten'}"
                  >
                    ${isAdded ? '✓' : '+'}
                  </button>
                  <button
                    type="button"
                    class="row-icon-btn row-icon-btn--remove"
                    data-action="dismiss-single-recipe"
                    data-recipe-id="${recipe.id}"
                    aria-label="Verwijder ${recipe.title} uit overzicht"
                    title="Verwijder recept"
                  >
                    ✕
                  </button>
                </div>
              </div>
            `;
          })
          .join('')
      : `
        <div class="swipe-empty swipe-empty--compact">
          <p class="swipe-empty__text">Geen zichtbare recepten in dit eiwitniveau.</p>
          <button type="button" class="btn btn--primary" data-action="restore-deck">
            ↺ Herstel verwijderde recepten
          </button>
        </div>
      `;

    return `
      <section class="screen screen--other-recipes" aria-label="Recepten op eiwit">
        <div class="other-recipes__topbar">
          <button type="button" class="back-btn" data-action="go-back" aria-label="Terug">
            <img src="assets/icons/back-arrow.svg" width="31" height="24" alt="" />
          </button>
          ${
            hiddenCount > 0
              ? `<button type="button" class="restore-link" data-action="restore-deck">Herstel ${hiddenCount} weggehaald</button>`
              : ''
          }
        </div>

        <h1 class="other-recipes__title">Recepten op eiwit</h1>

        <div class="filter-chip-row" role="tablist" aria-label="Filter op eiwitniveau">
          ${filterPillsHtml}
        </div>

        <div class="recipe-list">
          ${listHtml}
        </div>
      </section>
    `;
  }

  function animateCardExit(card, direction, callback) {
    if (!card) {
      callback();
      return;
    }
    const offsetX = direction === 'right' ? 420 : -420;
    const rot = direction === 'right' ? 22 : -22;
    const stamp = card.querySelector(direction === 'right' ? '.swipe-stamp--like' : '.swipe-stamp--pass');
    if (stamp) stamp.style.opacity = '1';

    card.style.transition = 'transform 260ms cubic-bezier(0.22, 1, 0.36, 1), opacity 240ms ease';
    card.style.transform = `translate3d(${offsetX}px, 24px, 0) rotate(${rot}deg)`;
    card.style.opacity = '0';

    window.setTimeout(callback, 230);
  }

  function completeSwipe(direction, recipeId) {
    const recipe = global.AppData.getRecipeById(recipeId);
    if (direction === 'right') {
      const added = global.AppState.likeSwipeRecipe(recipeId);
      if (global.AppUI && global.AppUI.showToast && recipe) {
        const protein = recipe.nutrition ? recipe.nutrition.protein : 0;
        global.AppUI.showToast(
          added
            ? `✓ ${recipe.title} (+${protein}g eiwit) op je lijst!`
            : `${recipe.title} stond al op je lijst`
        );
      }
    } else {
      global.AppState.dismissRecipe(recipeId);
      if (global.AppUI && global.AppUI.showToast && recipe) {
        global.AppUI.showToast(`${recipe.title} weggehaald — tik ↺ om terug te halen`);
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

      if (!lockedHorizontal && Math.abs(dy) > Math.abs(dx) && Math.abs(dy) > 14) {
        dragging = false;
        topCard.style.transform = '';
        return;
      }
      if (Math.abs(dx) > 6) {
        lockedHorizontal = true;
      }

      currentX = dx;
      currentY = dy * 0.28;
      const rot = Math.max(-18, Math.min(18, dx / 15));
      topCard.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) rotate(${rot}deg)`;

      const progress = Math.min(1, Math.abs(dx) / 95);
      if (likeStamp) likeStamp.style.opacity = dx > 12 ? String(progress) : '0';
      if (passStamp) passStamp.style.opacity = dx < -12 ? String(progress) : '0';

      if (secondCard) {
        const nextScale = 0.95 + 0.05 * progress;
        const nextY = 12 - 12 * progress;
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
      if (currentX > 82) {
        animateCardExit(topCard, 'right', () => completeSwipe('right', recipeId));
      } else if (currentX < -82) {
        animateCardExit(topCard, 'left', () => completeSwipe('left', recipeId));
      } else {
        topCard.style.transition = 'transform 280ms cubic-bezier(0.34, 1.56, 0.64, 1)';
        topCard.style.transform = '';
        if (likeStamp) likeStamp.style.opacity = '0';
        if (passStamp) passStamp.style.opacity = '0';
        if (secondCard) {
          secondCard.style.transition = 'transform 260ms ease';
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
        global.AppState.restoreDismissedRecipes();
        if (global.AppUI && global.AppUI.showToast) {
          global.AppUI.showToast('Alle recepten zijn weer terug in de stapel');
        }
      } else if (action === 'open-shopping-nutrition') {
        global.AppState.navigate('shopping');
      } else if (action === 'open-phase-select') {
        const current = global.AppState.getState().phaseId;
        global.AppState.navigate('phase-select', { pendingPhaseId: current });
      } else if (action === 'view-other-recipes') {
        const currentTier = global.AppState.getState().activeProteinTier || 'all';
        global.AppState.navigate('other-recipes', { otherRecipesFilter: currentTier });
      } else if (action === 'set-other-filter') {
        global.AppState.setState({ otherRecipesFilter: target.dataset.filter });
      } else if (action === 'quick-add-recipe') {
        const recipeId = target.dataset.recipeId;
        const added = global.AppState.addMealToShopping(recipeId);
        const rec = global.AppData.getRecipeById(recipeId);
        if (global.AppUI && global.AppUI.showToast && rec) {
          global.AppUI.showToast(
            added ? `✓ ${rec.title} toegevoegd aan boodschappenlijst` : `${rec.title} staat al op je lijst`
          );
        }
      } else if (action === 'dismiss-single-recipe') {
        const recipeId = target.dataset.recipeId;
        const rec = global.AppData.getRecipeById(recipeId);
        global.AppState.dismissRecipe(recipeId);
        if (global.AppUI && global.AppUI.showToast && rec) {
          global.AppUI.showToast(`${rec.title} verwijderd uit overzicht`);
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
    renderOtherRecipes,
    mount: mountSwipeDeck,
    cleanup: cleanupSwipeGestures,
    bindEvents: bindRecipesEvents
  };
})(window);
