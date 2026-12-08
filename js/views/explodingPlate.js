/* Exploded Plate Interactive Radial View Engine (1-4 Ingredients, 60fps Spring + SVG Callouts) */

(function (global) {
  'use strict';

  /* Collision-free 354px coordinate layouts for N = 1, 2, 3, 4 ingredients */
  const LAYOUTS = {
    1: {
      stageH: 248,
      dishX: -73,
      dishY: 0,
      nodes: [
        {
          dx: 91,
          dy: 0,
          arcX: 54,
          arcY: -22,
          launchRot: -10,
          rot: 2,
          path: 'M 166 124 Q 196 114 222 124',
          sx: 166,
          sy: 124,
          ex: 222,
          ey: 124
        }
      ]
    },
    2: {
      stageH: 300,
      dishX: 0,
      dishY: -48,
      nodes: [
        {
          dx: -99,
          dy: 86,
          arcX: -74,
          arcY: 32,
          launchRot: 12,
          rot: -3,
          path: 'M 140 152 Q 114 166 104 192',
          sx: 140,
          sy: 152,
          ex: 104,
          ey: 192
        },
        {
          dx: 99,
          dy: 86,
          arcX: 74,
          arcY: 32,
          launchRot: -12,
          rot: 3,
          path: 'M 214 152 Q 240 166 250 192',
          sx: 214,
          sy: 152,
          ex: 250,
          ey: 192
        }
      ]
    },
    3: {
      stageH: 344,
      dishX: 0,
      dishY: -22,
      nodes: [
        {
          dx: -121,
          dy: -106,
          arcX: -94,
          arcY: -54,
          launchRot: -14,
          rot: -3.5,
          path: 'M 126 115 Q 118 99 101 98',
          sx: 126,
          sy: 115,
          ex: 101,
          ey: 98
        },
        {
          dx: 121,
          dy: -106,
          arcX: 94,
          arcY: -54,
          launchRot: 14,
          rot: 3.5,
          path: 'M 228 115 Q 236 99 253 98',
          sx: 228,
          sy: 115,
          ex: 253,
          ey: 98
        },
        {
          dx: 0,
          dy: 118,
          arcX: 0,
          arcY: 76,
          launchRot: 8,
          rot: 0,
          path: 'M 177 212 L 177 235',
          sx: 177,
          sy: 212,
          ex: 177,
          ey: 235
        }
      ]
    },
    4: {
      stageH: 348,
      dishX: 0,
      dishY: 0,
      nodes: [
        {
          dx: -121,
          dy: -108,
          arcX: -92,
          arcY: -58,
          launchRot: -14,
          rot: -3.5,
          path: 'M 131 133 Q 120 112 101 106',
          sx: 131,
          sy: 133,
          ex: 101,
          ey: 106
        },
        {
          dx: 121,
          dy: -108,
          arcX: 92,
          arcY: -58,
          launchRot: 14,
          rot: 3.5,
          path: 'M 223 133 Q 234 112 253 106',
          sx: 223,
          sy: 133,
          ex: 253,
          ey: 106
        },
        {
          dx: -121,
          dy: 116,
          arcX: -92,
          arcY: 62,
          launchRot: 12,
          rot: 2.5,
          path: 'M 132 217 Q 121 238 101 246',
          sx: 132,
          sy: 217,
          ex: 101,
          ey: 246
        },
        {
          dx: 121,
          dy: 116,
          arcX: 92,
          arcY: 62,
          launchRot: -12,
          rot: -2.5,
          path: 'M 222 217 Q 233 238 253 246',
          sx: 222,
          sy: 217,
          ex: 253,
          ey: 246
        }
      ]
    }
  };

  let anticipationTimer = null;
  let reassembleTimer = null;
  let autoExplodeTimer = null;
  let resizeObserver = null;
  let keydownHandler = null;

  function prefersReducedMotion() {
    return (
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function clearAllTimers() {
    if (anticipationTimer) {
      clearTimeout(anticipationTimer);
      anticipationTimer = null;
    }
    if (reassembleTimer) {
      clearTimeout(reassembleTimer);
      reassembleTimer = null;
    }
    if (autoExplodeTimer) {
      clearTimeout(autoExplodeTimer);
      autoExplodeTimer = null;
    }
  }

  function getLayoutForCount(count) {
    const clamped = Math.max(1, Math.min(4, count));
    return LAYOUTS[clamped];
  }

  function getShortLabel(product) {
    return product.listName.split('/')[0].trim();
  }

  function getProductImage(product, storeKey) {
    const storeProd = product[storeKey] || product.ah;
    return storeProd.explodeImage || storeProd.image;
  }

  function renderDrawerCardHtml(recipe, productId, storeKey) {
    if (!productId) return '';
    const ingItem = recipe.ingredients.find((i) => i.productId === productId);
    const product = global.AppData.PRODUCTS[productId];
    if (!ingItem || !product) return '';

    const storeProd = product[storeKey] || product.ah;
    const aisleObj = global.AppData.AISLES.find((a) => a.id === product.aisle);

    return `
      <div class="ingredient-drawer__card" role="region" aria-label="Productdetails ${storeProd.name}">
        <div class="ingredient-drawer__top">
          <div class="ingredient-drawer__media">
            <img class="ingredient-drawer__img" src="${storeProd.image}" alt="${storeProd.name}" />
          </div>
          <div class="ingredient-drawer__info">
            <p class="ingredient-drawer__name">${storeProd.name}</p>
            <p class="ingredient-drawer__meta">
              ${aisleObj ? aisleObj.listHeading : ''} · Verpakking ${storeProd.size}
            </p>
          </div>
          <span class="ingredient-drawer__amount">${ingItem.amount}</span>
        </div>
        <div class="ingredient-drawer__footer">
          <span class="ingredient-drawer__store-label">Supermarktproduct:</span>
          <div class="ingredient-drawer__stores" role="group" aria-label="Wissel supermarkt">
            <button
              type="button"
              class="mini-store-btn ${storeKey === 'ah' ? 'is-active' : ''}"
              data-action="switch-plate-store"
              data-store="ah"
              aria-pressed="${storeKey === 'ah'}"
            >
              AH
            </button>
            <button
              type="button"
              class="mini-store-btn ${storeKey === 'jumbo' ? 'is-active' : ''}"
              data-action="switch-plate-store"
              data-store="jumbo"
              aria-pressed="${storeKey === 'jumbo'}"
            >
              Jumbo
            </button>
          </div>
        </div>
      </div>
    `;
  }

  function getCaptionText(state, recipe) {
    if (!state.plateExploded) {
      return 'Tik op het bord om de ingrediënten open te vouwen';
    }
    if (state.selectedIngredientId) {
      return 'Tik op een ander product of naast het bord om te sluiten';
    }
    const count = recipe.ingredients.length;
    const label = count === 1 ? '1 ingrediënt' : `${count} ingrediënten`;
    return `${label} uitgeklapt · Tik op een product voor details`;
  }

  function renderExplodingPlate(state) {
    const recipe = global.AppData.getRecipeById(state.selectedRecipeId);
    const phase = global.AppData.getPhaseById(recipe.phaseId);
    const moment = global.AppData.getMomentById(recipe.moment);
    const storeKey = state.selectedStore || 'ah';
    const isAdded = state.shoppingMealIds.includes(recipe.id);
    const isExploded = Boolean(state.plateExploded);
    const activeIngId = isExploded ? state.selectedIngredientId : null;

    const visibleIngredients = recipe.ingredients.slice(0, 4);
    const count = visibleIngredients.length;
    const layout = getLayoutForCount(count);

    const defsHtml = visibleIngredients
      .map((ing, idx) => {
        const geom = layout.nodes[idx];
        return `
          <mask id="callout-mask-${recipe.id}-${idx}">
            <path
              class="callout__mask-stroke"
              style="--i: ${idx};"
              d="${geom.path}"
              pathLength="100"
              fill="none"
              stroke="#ffffff"
              stroke-width="8"
              stroke-linecap="round"
            />
          </mask>
        `;
      })
      .join('');

    const calloutsHtml = visibleIngredients
      .map((ing, idx) => {
        const geom = layout.nodes[idx];
        const isActive = activeIngId === ing.productId;
        return `
          <g class="callout-group ${isActive ? 'is-active' : ''}" data-product-id="${ing.productId}" style="--i: ${idx};">
            <path
              class="callout__dashed"
              d="${geom.path}"
              fill="none"
              stroke="#016599"
              stroke-width="1.6"
              stroke-dasharray="4 4"
              stroke-linecap="round"
              mask="url(#callout-mask-${recipe.id}-${idx})"
            />
            <path
              class="callout__highlight"
              d="${geom.path}"
              pathLength="100"
              fill="none"
              stroke="#00476c"
              stroke-width="2.4"
              stroke-linecap="round"
            />
            <circle class="callout__dot callout__dot--start" cx="${geom.sx}" cy="${geom.sy}" r="3.5" fill="#ffffff" stroke="#016599" stroke-width="1.8" />
            <circle class="callout__dot callout__dot--end" cx="${geom.ex}" cy="${geom.ey}" r="3.2" fill="#016599" />
          </g>
        `;
      })
      .join('');

    const nodesHtml = visibleIngredients
      .map((ing, idx) => {
        const product = global.AppData.PRODUCTS[ing.productId];
        if (!product) return '';
        const geom = layout.nodes[idx];
        const storeProd = product[storeKey] || product.ah;
        const imgSrc = getProductImage(product, storeKey);
        const shortName = getShortLabel(product);
        const isActive = activeIngId === ing.productId;

        return `
          <button
            type="button"
            class="orbit-node ${isActive ? 'is-active' : ''}"
            style="--i: ${idx}; --count: ${count}; --dx: ${geom.dx}px; --dy: ${geom.dy}px; --arc-x: ${geom.arcX}px; --arc-y: ${geom.arcY}px; --launch-rot: ${geom.launchRot}deg; --rot: ${geom.rot}deg;"
            data-action="inspect-ingredient"
            data-product-id="${ing.productId}"
            tabindex="${isExploded ? '0' : '-1'}"
            aria-label="${storeProd.name} (${ing.amount})"
            aria-pressed="${isActive}"
          >
            <span class="orbit-node__float">
              <span class="orbit-node__card">
                <span class="orbit-node__qty">${ing.amount}</span>
                <span class="orbit-node__img-wrap">
                  <img class="orbit-node__img" src="${imgSrc}" alt="${storeProd.name}" />
                </span>
                <span class="orbit-node__label">${shortName}</span>
              </span>
            </span>
          </button>
        `;
      })
      .join('');

    const stageClasses = ['explode-stage'];
    if (isExploded) stageClasses.push('is-exploded');
    if (activeIngId) stageClasses.push('has-spotlight');

    return `
      <section class="screen screen--plate-exploded" aria-label="${recipe.title}">
        <div class="plate-topbar">
          <button type="button" class="back-btn" data-action="go-back" aria-label="Terug">
            <img src="assets/icons/back-arrow.svg" width="31" height="24" alt="" />
          </button>
          <button
            type="button"
            class="plate-mode-pill"
            id="plate-mode-pill"
            data-action="toggle-plate-explode"
            aria-expanded="${isExploded}"
          >
            <span class="plate-mode-pill__dot" aria-hidden="true"></span>
            <span class="plate-mode-pill__text">${isExploded ? 'Bord samenvoegen' : 'Open bord'}</span>
          </button>
        </div>

        <header class="plate-header">
          <p class="plate-header__eyebrow">${moment.label}- ${phase.shortLabel}</p>
          <h1 class="plate-header__title">${recipe.title}</h1>
          <div class="plate-header__meta">
            <p class="plate-header__desc">${recipe.description}</p>
            <span class="plate-header__time">
              <img src="assets/icons/clock.svg" width="14" height="14" alt="" />
              ${recipe.prepTime}
            </span>
          </div>
        </header>

        <div
          class="${stageClasses.join(' ')}"
          id="plate-stage"
          style="--stage-h: ${layout.stageH}px; --dish-x: ${layout.dishX}px; --dish-y: ${layout.dishY}px; --s: 1;"
        >
          <div class="explode-stage__rings" aria-hidden="true">
            <span class="explode-ring explode-ring--inner"></span>
            <span class="explode-ring explode-ring--outer"></span>
          </div>

          <span class="plate-pulse-ring" id="plate-pulse-ring" aria-hidden="true"></span>

          <svg class="plate-callouts" viewBox="0 0 354 ${layout.stageH}" aria-hidden="true" focusable="false">
            <defs>${defsHtml}</defs>
            ${calloutsHtml}
          </svg>

          <button
            type="button"
            class="plate-medallion"
            id="plate-medallion"
            data-action="toggle-plate-explode"
            aria-expanded="${isExploded}"
            aria-label="${isExploded ? 'Bord samenvoegen' : 'Tik om ingrediënten uit te klappen'}"
          >
            <span class="plate-medallion__frame">
              <img
                class="${recipe.rotateImage ? 'plate-medallion__img--rotate' : 'plate-medallion__img'}"
                src="${recipe.image}"
                alt="${recipe.title}"
              />
            </span>
            <span class="plate-medallion__cta">Tik om uit te klappen</span>
          </button>

          <div class="orbit-layer" id="orbit-layer" aria-hidden="${!isExploded}">
            ${nodesHtml}
          </div>
        </div>

        <p class="explode-caption" id="explode-caption">${getCaptionText(state, recipe)}</p>

        <div class="ingredient-drawer ${activeIngId ? 'is-open' : ''}" id="ingredient-drawer">
          <div class="ingredient-drawer__inner" id="ingredient-drawer-content">
            ${activeIngId ? renderDrawerCardHtml(recipe, activeIngId, storeKey) : ''}
          </div>
        </div>

        <div class="plate__actions">
          <button
            type="button"
            class="btn ${isAdded ? 'btn--added' : 'btn--primary'}"
            id="plate-add-btn"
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

  function updateStageScale(stage) {
    if (!stage) return;
    const width = stage.clientWidth || 354;
    const scale = Math.min(1, width / 354);
    stage.style.setProperty('--s', scale.toFixed(4));
  }

  function firePulseRing(root) {
    const ring = root.querySelector('#plate-pulse-ring');
    if (!ring || prefersReducedMotion()) return;
    ring.classList.remove('is-firing');
    /* Force reflow so repeated taps re-trigger the pulse ring cleanly */
    void ring.offsetWidth;
    ring.classList.add('is-firing');
  }

  function setNodesInteractive(root, interactive) {
    const orbitLayer = root.querySelector('#orbit-layer');
    if (orbitLayer) {
      orbitLayer.setAttribute('aria-hidden', String(!interactive));
    }
    root.querySelectorAll('.orbit-node').forEach((btn) => {
      btn.setAttribute('tabindex', interactive ? '0' : '-1');
    });
  }

  function updateControlsCopy(root, state, recipe) {
    const isExploded = Boolean(state.plateExploded);
    const pill = root.querySelector('#plate-mode-pill');
    if (pill) {
      pill.setAttribute('aria-expanded', String(isExploded));
      const txt = pill.querySelector('.plate-mode-pill__text');
      if (txt) txt.textContent = isExploded ? 'Bord samenvoegen' : 'Open bord';
    }
    const medallion = root.querySelector('#plate-medallion');
    if (medallion) {
      medallion.setAttribute('aria-expanded', String(isExploded));
      medallion.setAttribute(
        'aria-label',
        isExploded ? 'Bord samenvoegen' : 'Tik om ingrediënten uit te klappen'
      );
    }
    const caption = root.querySelector('#explode-caption');
    if (caption) {
      caption.textContent = getCaptionText(state, recipe);
    }
  }

  function syncSpotlightDOM(root, state, recipe) {
    const stage = root.querySelector('#plate-stage');
    const drawer = root.querySelector('#ingredient-drawer');
    const drawerContent = root.querySelector('#ingredient-drawer-content');
    const activeId = state.plateExploded ? state.selectedIngredientId : null;
    const storeKey = state.selectedStore || 'ah';

    if (stage) {
      stage.classList.toggle('has-spotlight', Boolean(activeId));
    }

    root.querySelectorAll('.orbit-node').forEach((node) => {
      const isMatch = Boolean(activeId) && node.dataset.productId === activeId;
      node.classList.toggle('is-active', isMatch);
      node.setAttribute('aria-pressed', String(isMatch));
    });

    root.querySelectorAll('.callout-group').forEach((grp) => {
      const isMatch = Boolean(activeId) && grp.dataset.productId === activeId;
      grp.classList.toggle('is-active', isMatch);
    });

    if (drawer && drawerContent) {
      if (activeId) {
        drawerContent.innerHTML = renderDrawerCardHtml(recipe, activeId, storeKey);
        drawer.classList.add('is-open');
      } else {
        drawer.classList.remove('is-open');
      }
    }

    const caption = root.querySelector('#explode-caption');
    if (caption) {
      caption.textContent = getCaptionText(state, recipe);
    }
  }

  function syncStoreDOM(root, state, recipe) {
    const storeKey = state.selectedStore || 'ah';
    root.querySelectorAll('.orbit-node').forEach((node) => {
      const pid = node.dataset.productId;
      const product = global.AppData.PRODUCTS[pid];
      if (!product) return;
      const storeProd = product[storeKey] || product.ah;
      const img = node.querySelector('.orbit-node__img');
      if (img) {
        img.classList.add('is-swapping');
        window.setTimeout(() => {
          img.src = getProductImage(product, storeKey);
          img.alt = storeProd.name;
          img.classList.remove('is-swapping');
        }, 120);
      }
      const ingItem = recipe.ingredients.find((i) => i.productId === pid);
      node.setAttribute('aria-label', `${storeProd.name} (${ingItem ? ingItem.amount : ''})`);
    });

    if (state.selectedIngredientId) {
      const drawerContent = root.querySelector('#ingredient-drawer-content');
      if (drawerContent) {
        drawerContent.innerHTML = renderDrawerCardHtml(recipe, state.selectedIngredientId, storeKey);
      }
    }
  }

  function syncDOM(root, state, prev) {
    const stage = root.querySelector('#plate-stage');
    if (!stage) return;
    const recipe = global.AppData.getRecipeById(state.selectedRecipeId);

    /* 1. Explode transition (Beat 1 Anticipation -> Beat 2+3 Burst + Callouts) */
    if (!prev.plateExploded && state.plateExploded) {
      clearAllTimers();
      stage.classList.remove('is-reassembling');

      if (prefersReducedMotion()) {
        stage.classList.add('is-exploded');
        setNodesInteractive(root, true);
        updateControlsCopy(root, state, recipe);
      } else {
        stage.classList.add('is-anticipating');
        firePulseRing(root);
        anticipationTimer = window.setTimeout(() => {
          anticipationTimer = null;
          stage.classList.remove('is-anticipating');
          stage.classList.add('is-exploded');
          setNodesInteractive(root, true);
          updateControlsCopy(root, state, recipe);
        }, 120);
      }
    }

    /* 2. Reassemble transition (Beat 5 reverse pull-in) */
    if (prev.plateExploded && !state.plateExploded) {
      clearAllTimers();
      stage.classList.remove('is-anticipating', 'has-spotlight', 'is-exploded');
      setNodesInteractive(root, false);
      updateControlsCopy(root, state, recipe);

      const drawer = root.querySelector('#ingredient-drawer');
      if (drawer) drawer.classList.remove('is-open');

      root.querySelectorAll('.orbit-node.is-active, .callout-group.is-active').forEach((el) => {
        el.classList.remove('is-active');
      });

      if (!prefersReducedMotion()) {
        stage.classList.add('is-reassembling');
        reassembleTimer = window.setTimeout(() => {
          reassembleTimer = null;
          stage.classList.remove('is-reassembling');
        }, 440);
      }
    }

    /* 3. Ingredient Spotlight toggle */
    if (prev.selectedIngredientId !== state.selectedIngredientId && state.plateExploded) {
      syncSpotlightDOM(root, state, recipe);
    }

    /* 4. Store switch (AH <-> Jumbo live morph) */
    if (prev.selectedStore !== state.selectedStore) {
      syncStoreDOM(root, state, recipe);
    }

    /* 5. Add-to-shopping CTA button sync */
    if (prev.shoppingCount !== state.shoppingMealIds.length) {
      const addBtn = root.querySelector('#plate-add-btn');
      if (addBtn) {
        const isAdded = state.shoppingMealIds.includes(recipe.id);
        addBtn.classList.toggle('btn--added', isAdded);
        addBtn.classList.toggle('btn--primary', !isAdded);
        addBtn.textContent = isAdded
          ? '✓ Toegevoegd — bekijk boodschappenlijst'
          : '+ Voeg toe aan mijn boodschappenlijst';
      }
    }
  }

  function mount(root, state) {
    cleanup();
    const stage = root.querySelector('#plate-stage');
    if (stage) {
      updateStageScale(stage);
      if (typeof ResizeObserver !== 'undefined') {
        resizeObserver = new ResizeObserver(() => {
          window.requestAnimationFrame(() => updateStageScale(stage));
        });
        resizeObserver.observe(stage);
      }
    }

    keydownHandler = (e) => {
      if (e.key !== 'Escape') return;
      const st = global.AppState.getState();
      if (st.screen !== 'exploding-plate') return;
      if (st.selectedIngredientId) {
        global.AppState.setState({ selectedIngredientId: null });
      } else if (st.plateExploded) {
        global.AppState.setState({ plateExploded: false });
      }
    };
    document.addEventListener('keydown', keydownHandler);

    /* Auto-trigger the full burst animation right after the user taps a meal */
    if (!state.plateExploded) {
      const delay = prefersReducedMotion() ? 40 : 180;
      autoExplodeTimer = window.setTimeout(() => {
        autoExplodeTimer = null;
        const st = global.AppState.getState();
        if (st.screen === 'exploding-plate' && !st.plateExploded) {
          global.AppState.setState({ plateExploded: true });
        }
      }, delay);
    }
  }

  function cleanup() {
    clearAllTimers();
    if (resizeObserver) {
      resizeObserver.disconnect();
      resizeObserver = null;
    }
    if (keydownHandler) {
      document.removeEventListener('keydown', keydownHandler);
      keydownHandler = null;
    }
  }

  function bindExplodingPlateEvents(container) {
    container.addEventListener('click', (e) => {
      const target = e.target.closest('[data-action]');

      /* Tap empty stage area to dismiss spotlight without collapsing plate */
      if (!target) {
        const st = global.AppState.getState();
        if (
          st.screen === 'exploding-plate' &&
          st.selectedIngredientId &&
          e.target.closest('#plate-stage')
        ) {
          global.AppState.setState({ selectedIngredientId: null });
        }
        return;
      }

      const action = target.dataset.action;

      if (action === 'toggle-plate-explode') {
        const st = global.AppState.getState();
        global.AppState.setState({
          plateExploded: !st.plateExploded,
          selectedIngredientId: null
        });
      } else if (action === 'inspect-ingredient') {
        const productId = target.dataset.productId;
        const st = global.AppState.getState();
        if (!st.plateExploded) return;
        global.AppState.setState({
          selectedIngredientId: st.selectedIngredientId === productId ? null : productId
        });
      } else if (action === 'switch-plate-store') {
        const store = target.dataset.store;
        global.AppState.setState({ selectedStore: store });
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
    mount,
    syncDOM,
    cleanup,
    bindEvents: bindExplodingPlateEvents
  };
})(window);
