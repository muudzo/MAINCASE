/* Organic Exploded Plate View Engine — Matching Figma Component 3 & Component 4 */

(function (global) {
  'use strict';

  /* Asymmetric editorial coordinates matching Component 3 (N=2) & Component 4 (N=3) */
  const LAYOUTS = {
    1: {
      stageH: 248,
      dishX: -58,
      dishY: 0,
      nodes: [
        {
          dx: 96,
          dy: 0,
          arcX: 62,
          arcY: -18,
          path: 'M 192 124 Q 214 102 238 112'
        }
      ]
    },
    /* Component 3: Tomatensoep (Top-left + Bottom-right swooping arcs) */
    2: {
      stageH: 344,
      dishX: 0,
      dishY: 6,
      nodes: [
        {
          dx: -92,
          dy: -108,
          arcX: -72,
          arcY: -76,
          path: 'M 155 106 Q 150 76 126 68'
        },
        {
          dx: 92,
          dy: 108,
          arcX: 72,
          arcY: 78,
          path: 'M 195 250 Q 204 274 228 274'
        }
      ]
    },
    /* Component 4: Vanillekwark (Top-left, Top-right, Bottom-right swooping arcs) */
    3: {
      stageH: 372,
      dishX: 0,
      dishY: 4,
      nodes: [
        {
          dx: -104,
          dy: -116,
          arcX: -82,
          arcY: -80,
          path: 'M 152 119 Q 146 86 120 78'
        },
        {
          dx: 104,
          dy: -116,
          arcX: 82,
          arcY: -80,
          path: 'M 202 119 Q 208 86 234 78'
        },
        {
          dx: 88,
          dy: 118,
          arcX: 66,
          arcY: 84,
          path: 'M 194 261 Q 202 288 226 288'
        }
      ]
    },
    /* 4-ingredient balanced organic quad (Romige pompoensoep) */
    4: {
      stageH: 380,
      dishX: 0,
      dishY: 0,
      nodes: [
        {
          dx: -104,
          dy: -120,
          arcX: -82,
          arcY: -84,
          path: 'M 148 122 Q 140 88 118 78'
        },
        {
          dx: 104,
          dy: -120,
          arcX: 82,
          arcY: -84,
          path: 'M 206 122 Q 214 88 236 78'
        },
        {
          dx: -104,
          dy: 120,
          arcX: -82,
          arcY: 84,
          path: 'M 148 258 Q 138 292 116 296'
        },
        {
          dx: 104,
          dy: 120,
          arcX: 82,
          arcY: 84,
          path: 'M 206 258 Q 216 292 238 296'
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

  function getIngredientLabel(ing, product) {
    return ing.label || product.culinaryName || product.listName;
  }

  function getCulinaryImage(product) {
    return product.culinaryImage || (product.ah && product.ah.image) || '';
  }

  function renderDrawerCardHtml(recipe, productId, storeKey) {
    if (!productId) return '';
    const ingItem = recipe.ingredients.find((i) => i.productId === productId);
    const product = global.AppData.PRODUCTS[productId];
    if (!ingItem || !product) return '';

    const storeProd = product[storeKey] || product.ah;
    const aisleObj = global.AppData.AISLES.find((a) => a.id === product.aisle);

    return `
      <div class="ingredient-drawer__card" role="region" aria-label="Supermarktproduct ${storeProd.name}">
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
      return 'Tik op het bord om de ingrediënten te bekijken';
    }
    if (state.selectedIngredientId) {
      return 'Tik op een ander ingrediënt of naast het bord om te sluiten';
    }
    const count = recipe.ingredients.length;
    const label = count === 1 ? '1 ingrediënt' : `${count} ingrediënten`;
    return `${label} · Tik op een ingrediënt voor het winkelproduct`;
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

    const arcsHtml = visibleIngredients
      .map((ing, idx) => {
        const geom = layout.nodes[idx];
        const isActive = activeIngId === ing.productId;
        return `
          <path
            class="organic-arc ${isActive ? 'is-active' : ''}"
            data-product-id="${ing.productId}"
            style="--i: ${idx};"
            d="${geom.path}"
            pathLength="100"
          />
        `;
      })
      .join('');

    const itemsHtml = visibleIngredients
      .map((ing, idx) => {
        const product = global.AppData.PRODUCTS[ing.productId];
        if (!product) return '';
        const geom = layout.nodes[idx];
        const label = getIngredientLabel(ing, product);
        const imgSrc = getCulinaryImage(product);
        const isActive = activeIngId === ing.productId;

        return `
          <button
            type="button"
            class="organic-item ${isActive ? 'is-active' : ''}"
            style="--i: ${idx}; --count: ${count}; --dx: ${geom.dx}px; --dy: ${geom.dy}px; --arc-x: ${geom.arcX}px; --arc-y: ${geom.arcY}px;"
            data-action="inspect-ingredient"
            data-product-id="${ing.productId}"
            tabindex="${isExploded ? '0' : '-1'}"
            aria-label="${label}, ${ing.amount}"
            aria-pressed="${isActive}"
          >
            <span class="organic-item__float">
              <span class="organic-item__visual">
                <img class="organic-item__img" src="${imgSrc}" alt="${label}" />
              </span>
              <span class="organic-item__text">
                <span class="organic-item__name">${label}</span>
                <span class="organic-item__qty">${ing.amount}</span>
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
          <span class="plate-pulse-ring" id="plate-pulse-ring" aria-hidden="true"></span>

          <svg class="organic-arcs" viewBox="0 0 354 ${layout.stageH}" aria-hidden="true" focusable="false">
            ${arcsHtml}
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
            <span class="plate-medallion__cta">Tik op het bord</span>
          </button>

          <div class="orbit-layer" id="orbit-layer" aria-hidden="${!isExploded}">
            ${itemsHtml}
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
    void ring.offsetWidth;
    ring.classList.add('is-firing');
  }

  function setNodesInteractive(root, interactive) {
    const orbitLayer = root.querySelector('#orbit-layer');
    if (orbitLayer) {
      orbitLayer.setAttribute('aria-hidden', String(!interactive));
    }
    root.querySelectorAll('.organic-item').forEach((btn) => {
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

    root.querySelectorAll('.organic-item').forEach((node) => {
      const isMatch = Boolean(activeId) && node.dataset.productId === activeId;
      node.classList.toggle('is-active', isMatch);
      node.setAttribute('aria-pressed', String(isMatch));
    });

    root.querySelectorAll('.organic-arc').forEach((arc) => {
      const isMatch = Boolean(activeId) && arc.dataset.productId === activeId;
      arc.classList.toggle('is-active', isMatch);
    });

    if (drawer && drawerContent) {
      if (activeId) {
        drawerContent.innerHTML = renderDrawerCardHtml(recipe, activeId, storeKey);
        drawer.classList.add('is-open');
        window.setTimeout(() => {
          drawer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }, 180);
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

    /* 1. Anticipation -> Curved Arcs & Floating Ingredients Bloom */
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
        }, 110);
      }
    }

    /* 2. Reassemble back into warm woven ceramic bowl */
    if (prev.plateExploded && !state.plateExploded) {
      clearAllTimers();
      stage.classList.remove('is-anticipating', 'has-spotlight', 'is-exploded');
      setNodesInteractive(root, false);
      updateControlsCopy(root, state, recipe);

      const drawer = root.querySelector('#ingredient-drawer');
      if (drawer) drawer.classList.remove('is-open');

      root.querySelectorAll('.organic-item.is-active, .organic-arc.is-active').forEach((el) => {
        el.classList.remove('is-active');
      });

      if (!prefersReducedMotion()) {
        stage.classList.add('is-reassembling');
        reassembleTimer = window.setTimeout(() => {
          reassembleTimer = null;
          stage.classList.remove('is-reassembling');
        }, 420);
      }
    }

    /* 3. Ingredient Spotlight toggle */
    if (prev.selectedIngredientId !== state.selectedIngredientId && state.plateExploded) {
      syncSpotlightDOM(root, state, recipe);
    }

    /* 4. Store switch inside inline supermarket drawer */
    if (prev.selectedStore !== state.selectedStore) {
      syncStoreDOM(root, state, recipe);
    }

    /* 5. Add-to-shopping button sync */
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

    /* Poised assembled bowl for 200ms, then smoothly blooms open */
    if (!state.plateExploded) {
      const delay = prefersReducedMotion() ? 40 : 200;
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
