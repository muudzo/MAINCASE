/* Shopping List + Easy Daily Nutrition Summary + Remote Household Grocery Sync + Mijn Winkel */

(function (global) {
  'use strict';

  let showGoalEditor = false;

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function formatSyncLabel(household) {
    if (!household || !household.code) return '';
    if (household.syncStatus === 'syncing') return 'Synchroniseren…';
    const who = household.lastUpdatedBy ? ` · door ${escapeHtml(household.lastUpdatedBy)}` : '';
    if (household.syncStatus === 'local') {
      return `Gedeeld (lokaal)${who}`;
    }
    return `Live op afstand${who}`;
  }

  function renderHouseholdBanner(state) {
    const hh = state.household || {};
    const isConnected = Boolean(hh.code);
    const isOpen = Boolean(hh.panelOpen);

    if (!isConnected) {
      return `
        <div class="household-card">
          <div class="household-card__row">
            <div class="household-card__info">
              <span class="household-card__title">🏠 Huishouden boodschappen</span>
              <span class="household-card__sub">Deel en vink samen op afstand af</span>
            </div>
            <button
              type="button"
              class="household-pill-btn"
              data-action="toggle-household-panel"
              aria-expanded="${isOpen}"
            >
              ${isOpen ? 'Sluiten' : 'Koppelen'}
            </button>
          </div>

          ${
            isOpen
              ? `
                <div class="household-drawer">
                  <label class="household-field">
                    <span class="household-field__label">Jouw naam (zichtbaar voor huisgenoten)</span>
                    <input
                      type="text"
                      class="household-input"
                      id="household-member-name"
                      value="${escapeHtml(hh.memberName || 'Ik')}"
                      placeholder="Bijv. Lisa of Partner"
                      maxlength="24"
                    />
                  </label>

                  <button type="button" class="btn btn--primary household-btn-sm" data-action="create-household">
                    Nieuwe huishoudcode aanmaken
                  </button>

                  <div class="household-divider"><span>of koppel met bestaande code</span></div>

                  <div class="household-join-row">
                    <input
                      type="text"
                      class="household-input household-input--code"
                      id="household-join-code"
                      placeholder="CODE (bijv. K7M4P2)"
                      maxlength="12"
                      autocomplete="off"
                    />
                    <button type="button" class="btn btn--outline household-btn-join" data-action="join-household">
                      Koppel
                    </button>
                  </div>
                </div>
              `
              : ''
          }
        </div>
      `;
    }

    return `
      <div class="household-card household-card--connected">
        <div class="household-card__row">
          <div class="household-card__info">
            <span class="household-card__title">
              <span class="sync-dot sync-dot--${hh.syncStatus === 'syncing' ? 'syncing' : 'live'}" aria-hidden="true"></span>
              Huishouden · <strong>${escapeHtml(hh.code)}</strong>
            </span>
            <span class="household-card__sub">${formatSyncLabel(hh)}</span>
          </div>
          <button
            type="button"
            class="household-pill-btn household-pill-btn--ghost"
            data-action="toggle-household-panel"
            aria-expanded="${isOpen}"
          >
            ${isOpen ? 'Sluiten' : 'Beheer'}
          </button>
        </div>

        <div class="household-quick-actions">
          <button type="button" class="household-chip-btn" data-action="copy-household-link">
            📋 Kopieer deellink
          </button>
          <button type="button" class="household-chip-btn" data-action="refresh-household">
            ↻ Ververs
          </button>
        </div>

        ${
          isOpen
            ? `
              <div class="household-drawer household-drawer--connected">
                <p class="household-drawer__hint">
                  Laat een huisgenoot code <strong>${escapeHtml(hh.code)}</strong> invullen of open de deellink op een andere telefoon. Alles wat je toevoegt of in de winkel afvinkt wordt direct bijgewerkt.
                </p>
                <button type="button" class="household-leave-btn" data-action="leave-household">
                  Ontkoppel huishouden
                </button>
              </div>
            `
            : ''
        }
      </div>
    `;
  }

  function renderNutritionOverviewCard(state) {
    const day = global.AppData.calculateDayNutrition(
      state.shoppingMealIds,
      state.phaseId,
      state.customProteinGoal
    );
    const proteinBar = Math.min(100, day.proteinPct);
    const kcalBar = Math.min(100, day.kcalPct);

    return `
      <div class="nutrition-summary-card nutrition-summary-card--${day.statusTone}" aria-label="Automatisch berekende dagvoeding">
        <div class="nutrition-summary__header">
          <div>
            <span class="nutrition-summary__eyebrow">Automatisch uitgerekend · geen etiketten rekenen</span>
            <h2 class="nutrition-summary__title">Jouw voedingswaarde</h2>
          </div>
          <button
            type="button"
            class="nutrition-goal-toggle"
            data-action="toggle-goal-editor"
            aria-expanded="${showGoalEditor}"
          >
            Doel: ${day.targetProtein}g
          </button>
        </div>

        ${
          showGoalEditor
            ? `
              <div class="goal-stepper">
                <span class="goal-stepper__label">Dagdoel eiwit:</span>
                <div class="goal-stepper__controls">
                  <button type="button" class="goal-step-btn" data-action="adjust-protein-goal" data-delta="-5" aria-label="5 gram minder">−5g</button>
                  <strong class="goal-stepper__val">${day.targetProtein} g</strong>
                  <button type="button" class="goal-step-btn" data-action="adjust-protein-goal" data-delta="5" aria-label="5 gram meer">+5g</button>
                </div>
              </div>
            `
            : ''
        }

        <div class="nutrition-meters">
          <div class="nutrition-meter">
            <div class="nutrition-meter__row">
              <span class="nutrition-meter__name">Eiwit (belangrijkst)</span>
              <span class="nutrition-meter__val"><strong>${day.protein} g</strong> / ${day.targetProtein} g (${day.proteinPct}%)</span>
            </div>
            <div class="nutrition-meter__track">
              <span class="nutrition-meter__fill nutrition-meter__fill--protein" style="width: ${proteinBar}%;"></span>
            </div>
          </div>

          <div class="nutrition-meter">
            <div class="nutrition-meter__row">
              <span class="nutrition-meter__name">Energie (calorieën)</span>
              <span class="nutrition-meter__val"><strong>${day.kcal}</strong> / ${day.targetKcal} kcal</span>
            </div>
            <div class="nutrition-meter__track">
              <span class="nutrition-meter__fill nutrition-meter__fill--kcal" style="width: ${kcalBar}%;"></span>
            </div>
          </div>
        </div>

        <div class="macro-bar" aria-hidden="true">
          <span class="macro-bar__seg macro-bar__seg--protein" style="width: ${day.shares.proteinPct}%;"></span>
          <span class="macro-bar__seg macro-bar__seg--carbs" style="width: ${day.shares.carbsPct}%;"></span>
          <span class="macro-bar__seg macro-bar__seg--fat" style="width: ${day.shares.fatPct}%;"></span>
        </div>

        <div class="macro-chips macro-chips--summary">
          <span class="macro-chip macro-chip--protein"><span class="macro-chip__dot"></span><strong>${day.protein}g</strong> Eiwit</span>
          <span class="macro-chip macro-chip--carbs"><span class="macro-chip__dot"></span><strong>${day.carbs}g</strong> Koolh.</span>
          <span class="macro-chip macro-chip--fat"><span class="macro-chip__dot"></span><strong>${day.fat}g</strong> Vet</span>
        </div>

        <p class="nutrition-summary__tip">${day.easyMessage}</p>
      </div>
    `;
  }

  function renderCustomItemsBlock(state) {
    const items = state.customHouseholdItems || [];
    const listHtml = items
      .map(
        (it) => `
          <li class="custom-item-row ${it.checked ? 'is-checked' : ''}">
            <button
              type="button"
              class="custom-item-row__main"
              data-action="toggle-custom-item"
              data-item-id="${escapeHtml(it.id)}"
              aria-pressed="${Boolean(it.checked)}"
            >
              <span class="custom-item-row__check" aria-hidden="true">${it.checked ? '✓' : ''}</span>
              <span class="custom-item-row__text">
                <span class="custom-item-row__name">${escapeHtml(it.name)}</span>
                <span class="custom-item-row__meta">
                  ${it.qty ? `${escapeHtml(it.qty)} · ` : ''}door ${escapeHtml(it.addedBy || 'Huishouden')}
                </span>
              </span>
            </button>
            <button
              type="button"
              class="custom-item-row__del"
              data-action="remove-custom-item"
              data-item-id="${escapeHtml(it.id)}"
              aria-label="Verwijder ${escapeHtml(it.name)}"
            >
              &times;
            </button>
          </li>
        `
      )
      .join('');

    return `
      <div class="custom-items-box">
        <h2 class="ingredient-group__title">Extra voor het huishouden</h2>
        ${items.length ? `<ul class="custom-item-list">${listHtml}</ul>` : '<p class="custom-items-empty">Nog geen losse huishoudboodschappen toegevoegd.</p>'}
        <form class="custom-item-form" data-form="add-custom-item">
          <input
            type="text"
            class="household-input custom-item-form__name"
            name="itemName"
            placeholder="Bijv. bananen, keukenrol…"
            maxlength="60"
            aria-label="Extra product naam"
          />
          <button type="submit" class="custom-item-form__btn">+ Voeg toe</button>
        </form>
      </div>
    `;
  }

  function renderEmptyCartSvg() {
    return `
      <svg class="shopping-empty__cart" width="144" height="128" viewBox="0 0 164 148" fill="none" aria-hidden="true">
        <path d="M12 14H34L54 96C55.5 102 61 106 67 106H126C132 106 137.5 102 139 96L150 46H42" stroke="#00476C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="64" cy="130" r="10" stroke="#00476C" stroke-width="3"/>
        <circle cx="122" cy="130" r="10" stroke="#00476C" stroke-width="3"/>
      </svg>
    `;
  }

  function renderShoppingEmpty(state) {
    const hasCustom = (state.customHouseholdItems || []).length > 0;
    return `
      <section class="screen screen--shopping" aria-label="Mijn boodschappenlijst">
        <h1 class="shopping__title">Mijn<br />boodschappenlijst</h1>

        ${renderHouseholdBanner(state)}

        <div class="shopping-empty">
          <p class="shopping-empty__text">
            Je maaltijdlijst is nog leeg.<br />
            Swipe een recept naar rechts om te beginnen.
          </p>

          ${renderEmptyCartSvg()}

          ${renderCustomItemsBlock(state)}

          <div class="shopping__actions">
            <button type="button" class="btn btn--primary" data-action="go-add-meal">
              + Swipe maaltijden
            </button>
            ${
              hasCustom
                ? `<button type="button" class="btn btn--outline" data-action="start-shopping">Start shopping</button>`
                : `<button type="button" class="btn btn--outline" data-action="start-shopping-empty">Start shopping</button>`
            }
            <button type="button" class="btn btn--ghost" data-action="load-sample-day">
              Vul eiwitrijk voorbeeld in (4 recepten)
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
          const tier = global.AppData.getProteinTierById(meal.proteinTier);
          const n = meal.nutrition || { kcal: 0, protein: 0, carbs: 0, fat: 0 };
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
                <span class="shopping-meal-card__moment">${tier.badge} · ${n.protein}g eiwit · ${n.kcal} kcal</span>
                <h3 class="shopping-meal-card__name">${meal.title}</h3>
                <span class="shopping-meal-card__macros">${n.carbs}g koolh. · ${n.fat}g vet</span>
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
        <h2 class="shopping__subhead">Geselecteerde recepten</h2>
        <div class="shopping-meal-list">
          ${mealCards}
        </div>
        ${renderCustomItemsBlock(state)}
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
          Alle ingrediënten voor jouw geselecteerde recepten.
        </p>
        ${groupsHtml}
        ${renderCustomItemsBlock(state)}
      `;
    }

    return `
      <section class="screen screen--shopping" aria-label="Mijn boodschappenlijst">
        <h1 class="shopping__title">Mijn<br />boodschappenlijst</h1>

        ${renderHouseholdBanner(state)}
        ${renderNutritionOverviewCard(state)}

        <div class="segment-control" role="tablist" aria-label="Weergave boodschappenlijst">
          <button
            type="button"
            class="segment-btn ${viewMode === 'meals' ? 'is-active' : ''}"
            data-action="set-shopping-view"
            data-mode="meals"
            aria-selected="${viewMode === 'meals'}"
          >
            Recepten (${meals.length})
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
            + Nog een recept swipen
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
      return renderShoppingEmpty(state);
    }
    return renderShoppingPopulated(state);
  }

  function renderStore(state) {
    const storeKey = state.selectedStore || 'ah';
    const compact = Boolean(state.storeCompactMode);
    const productIds = global.AppState.getAggregatedProductIds();
    const customItems = state.customHouseholdItems || [];
    const checkedProducts = productIds.filter((id) => state.checkedProductIds.includes(id)).length;
    const checkedCustom = customItems.filter((it) => it.checked).length;
    const totalCount = productIds.length + customItems.length;
    const checkedCount = checkedProducts + checkedCustom;
    const hh = state.household || {};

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

    const extraStoreSectionHtml = customItems.length
      ? `
        <div class="aisle-section">
          <h2 class="aisle-section__title">4. EXTRA VOOR HET HUISHOUDEN</h2>
          <div class="product-list">
            ${customItems
              .map(
                (it) => `
                  <button
                    type="button"
                    class="product-card ${compact ? 'product-card--compact' : ''} product-card--custom ${it.checked ? 'is-checked' : ''}"
                    data-action="toggle-custom-item"
                    data-item-id="${escapeHtml(it.id)}"
                    aria-pressed="${Boolean(it.checked)}"
                  >
                    <div class="product-card__body">
                      <p class="product-card__name">${escapeHtml(it.name)}</p>
                      <p class="product-card__size">Toegevoegd door ${escapeHtml(it.addedBy || 'Huishouden')}</p>
                    </div>
                    <span class="product-card__check" aria-hidden="true">${it.checked ? '✓' : ''}</span>
                  </button>
                `
              )
              .join('')}
          </div>
        </div>
      `
      : '';

    return `
      <section class="screen screen--store" aria-label="Mijn winkel">
        <div class="store__topbar">
          <button type="button" class="back-btn" data-action="back-to-shopping" aria-label="Terug naar boodschappenlijst">
            <img src="assets/icons/back-arrow.svg" width="31" height="24" alt="" />
          </button>
          ${
            hh.code
              ? `
                <button type="button" class="store-sync-pill" data-action="refresh-household">
                  <span class="sync-dot sync-dot--live" aria-hidden="true"></span>
                  Huishouden ${escapeHtml(hh.code)} · ↻
                </button>
              `
              : ''
          }
        </div>

        <div class="store__header">
          <h1 class="store__title">Mijn winkel</h1>
          <span class="store__progress">${checkedCount}/${totalCount} in kar</span>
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
        ${extraStoreSectionHtml}

        <div class="store__cta">
          <button type="button" class="btn btn--primary" data-action="finish-shopping">
            Alles gekocht!
          </button>
        </div>
      </section>
    `;
  }

  function bindShoppingEvents(container) {
    container.addEventListener('submit', (e) => {
      const form = e.target.closest('form[data-form="add-custom-item"]');
      if (!form) return;
      e.preventDefault();
      const input = form.querySelector('input[name="itemName"]');
      const val = input ? input.value.trim() : '';
      if (!val) return;
      global.AppState.addCustomHouseholdItem(val, '');
      if (global.AppUI && global.AppUI.showToast) {
        global.AppUI.showToast(`"${val}" toegevoegd aan huishoudlijst`);
      }
    });

    container.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');
      if (!target) return;
      const action = target.dataset.action;

      if (action === 'go-add-meal') {
        global.AppState.navigate('recipes');
      } else if (action === 'start-shopping-empty') {
        if (global.AppUI && global.AppUI.showToast) {
          global.AppUI.showToast('Swipe eerst minstens één recept naar rechts');
        }
      } else if (action === 'load-sample-day') {
        global.AppState.loadDefaultDayMeals();
        if (global.AppUI && global.AppUI.showToast) {
          global.AppUI.showToast('4 recepten toegevoegd — voedingswaarde direct berekend!');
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
        global.AppState.setState({ selectedStore: target.dataset.store }, { syncHousehold: true });
      } else if (action === 'toggle-store-compact') {
        const st = global.AppState.getState();
        global.AppState.setState({ storeCompactMode: !st.storeCompactMode });
      } else if (action === 'toggle-product-check') {
        global.AppState.toggleProductChecked(target.dataset.productId);
      } else if (action === 'toggle-custom-item') {
        global.AppState.toggleCustomHouseholdItem(target.dataset.itemId);
      } else if (action === 'remove-custom-item') {
        global.AppState.removeCustomHouseholdItem(target.dataset.itemId);
      } else if (action === 'toggle-goal-editor') {
        showGoalEditor = !showGoalEditor;
        global.AppState.setState({});
      } else if (action === 'adjust-protein-goal') {
        const st = global.AppState.getState();
        const phase = global.AppData.getPhaseById(st.phaseId);
        const current = Number(st.customProteinGoal) || phase.dailyTargets.protein;
        const delta = Number(target.dataset.delta) || 0;
        const next = Math.max(30, Math.min(160, current + delta));
        global.AppState.setState({ customProteinGoal: next });
      } else if (action === 'toggle-household-panel') {
        const st = global.AppState.getState();
        global.AppState.updateHouseholdMeta({ panelOpen: !(st.household && st.household.panelOpen) });
      } else if (action === 'create-household') {
        const nameInput = container.querySelector('#household-member-name');
        const memberName = nameInput ? nameInput.value.trim() : 'Ik';
        if (global.HouseholdSync) {
          global.HouseholdSync.createHousehold(memberName).then((res) => {
            if (res.ok && global.AppUI && global.AppUI.showToast) {
              global.AppUI.showToast(`Huishoudcode ${res.code} aangemaakt!`);
            }
          });
        }
      } else if (action === 'join-household') {
        const codeInput = container.querySelector('#household-join-code');
        const nameInput = container.querySelector('#household-member-name');
        const rawCode = codeInput ? codeInput.value : '';
        const memberName = nameInput ? nameInput.value.trim() : 'Partner';
        if (global.HouseholdSync) {
          global.HouseholdSync.joinHousehold(rawCode, memberName).then((res) => {
            if (global.AppUI && global.AppUI.showToast) {
              global.AppUI.showToast(
                res.ok ? `Gekoppeld aan huishouden ${res.code}!` : res.error
              );
            }
          });
        }
      } else if (action === 'copy-household-link') {
        const st = global.AppState.getState();
        const code = st.household && st.household.code;
        if (!code || !global.HouseholdSync) return;
        const shareUrl = global.HouseholdSync.getShareUrl(code);
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(shareUrl).catch(() => {});
        }
        if (global.AppUI && global.AppUI.showToast) {
          global.AppUI.showToast(`Deellink gekopieerd (code: ${code})`);
        }
      } else if (action === 'refresh-household') {
        if (global.HouseholdSync) {
          global.HouseholdSync.pullNow({ silent: false }).then((res) => {
            if (global.AppUI && global.AppUI.showToast) {
              global.AppUI.showToast(
                res.ok ? 'Huishoudlijst bijgewerkt' : 'Kon huishouden niet bereiken'
              );
            }
          });
        }
      } else if (action === 'leave-household') {
        if (global.HouseholdSync) {
          global.HouseholdSync.leaveHousehold();
          if (global.AppUI && global.AppUI.showToast) {
            global.AppUI.showToast('Huishouden ontkoppeld');
          }
        }
      } else if (action === 'finish-shopping') {
        const st = global.AppState.getState();
        const firstMeal = st.shoppingMealIds[0] || st.selectedRecipeId;
        global.AppState.setState({ checkedProductIds: [] }, { syncHousehold: true });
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
