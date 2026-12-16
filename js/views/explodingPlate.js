/* Punchy Tactile Organic Exploded Plate Engine (Web Animations API + Component 3 & 4) */

(function (global) {
  'use strict';

  /* Tight, seamless coordinates matched to 3-strand braided rope mat (144px exploded diameter) */
  const LAYOUTS = {
    1: {
      stageH: 232,
      dishX: -56,
      dishY: 0,
      nodes: [
        {
          dx: 92,
          dy: 0,
          launchRot: -18,
          path: 'M 192 116 Q 212 96 234 106'
        }
      ]
    },
    /* Component 3: Tomatensoep (Top-left + Bottom-right swooping arcs) */
    2: {
      stageH: 312,
      dishX: 0,
      dishY: 4,
      nodes: [
        {
          dx: -92,
          dy: -98,
          launchRot: -22,
          path: 'M 154 96 Q 148 68 124 62'
        },
        {
          dx: 92,
          dy: 98,
          launchRot: 22,
          path: 'M 196 226 Q 204 248 228 248'
        }
      ]
    },
    /* Component 4: Vanillekwark (Top-left, Top-right, Bottom-right swooping arcs) */
    3: {
      stageH: 334,
      dishX: 0,
      dishY: 2,
      nodes: [
        {
          dx: -102,
          dy: -104,
          launchRot: -24,
          path: 'M 150 105 Q 144 74 118 68'
        },
        {
          dx: 102,
          dy: -104,
          launchRot: 24,
          path: 'M 204 105 Q 210 74 236 68'
        },
        {
          dx: 86,
          dy: 106,
          launchRot: 18,
          path: 'M 196 236 Q 204 260 226 260'
        }
      ]
    },
    /* 4-ingredient balanced organic quad (Romige pompoensoep) */
    4: {
      stageH: 344,
      dishX: 0,
      dishY: 0,
      nodes: [
        {
          dx: -102,
          dy: -108,
          launchRot: -24,
          path: 'M 148 106 Q 140 76 118 68'
        },
        {
          dx: 102,
          dy: -108,
          launchRot: 24,
          path: 'M 206 106 Q 214 76 236 68'
        },
        {
          dx: -102,
          dy: 108,
          launchRot: 20,
          path: 'M 148 238 Q 138 268 116 272'
        },
        {
          dx: 102,
          dy: 108,
          launchRot: -20,
          path: 'M 206 238 Q 216 268 238 272'
        }
      ]
    }
  };

  /* Dual-Ring Eiwit-Priority + Outer Halo (scales cleanly for 5–12 ingredients) */
  const DUAL_HERO_NODES = [
    { dx: -82, dy: -74, launchRot: -20, path: 'M 148 124 Q 134 106 112 104' },
    { dx: 82, dy: -74, launchRot: 20, path: 'M 206 124 Q 220 106 242 104' },
    { dx: -82, dy: 78, launchRot: 18, path: 'M 148 232 Q 134 250 112 252' },
    { dx: 82, dy: 78, launchRot: -18, path: 'M 206 232 Q 220 250 242 252' }
  ];

  const HALO_NODES = [
    { dx: 0, dy: -146, launchRot: -10, isHalo: true, path: 'M 177 112 L 177 52' },
    { dx: -148, dy: 0, launchRot: -16, isHalo: true, path: 'M 112 178 L 48 178' },
    { dx: 148, dy: 0, launchRot: 16, isHalo: true, path: 'M 242 178 L 306 178' },
    { dx: 0, dy: 146, launchRot: 10, isHalo: true, path: 'M 177 244 L 177 304' },
    { dx: -48, dy: -142, launchRot: -22, isHalo: true, path: 'M 160 114 Q 148 76 136 46' },
    { dx: 48, dy: -142, launchRot: 22, isHalo: true, path: 'M 194 114 Q 206 76 218 46' },
    { dx: -48, dy: 142, launchRot: 22, isHalo: true, path: 'M 160 242 Q 148 280 136 310' },
    { dx: 48, dy: 142, launchRot: -22, isHalo: true, path: 'M 194 242 Q 206 280 218 310' }
  ];

  const SPARK_COLORS = ['#00476c', '#016599', '#dbe9f1', '#dfb680', '#d4a46a'];

  let activeAnimations = [];
  let finishTimer = null;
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

  function cancelActiveAnimations() {
    if (finishTimer) {
      clearTimeout(finishTimer);
      finishTimer = null;
    }
    if (autoExplodeTimer) {
      clearTimeout(autoExplodeTimer);
      autoExplodeTimer = null;
    }
    activeAnimations.forEach((anim) => {
      try {
        anim.cancel();
      } catch (_) {
        /* Ignore already-finished animations */
      }
    });
    activeAnimations = [];
  }

  function trackAnim(anim) {
    if (anim) activeAnimations.push(anim);
    return anim;
  }

  function getLayoutForCount(count) {
    if (count <= 4) {
      const clamped = Math.max(1, count);
      return LAYOUTS[clamped];
    }
    const haloCount = Math.min(8, count - 4);
    return {
      stageH: 356,
      dishX: 0,
      dishY: 0,
      nodes: DUAL_HERO_NODES.concat(HALO_NODES.slice(0, haloCount))
    };
  }

  function orderIngredientsForPlate(ingredients) {
    if (ingredients.length <= 4) return ingredients;
    const products = global.AppData.PRODUCTS || {};
    return ingredients
      .slice()
      .sort((a, b) => {
        const pa = (products[a.productId] && products[a.productId].proteinPerServing) || 0;
        const pb = (products[b.productId] && products[b.productId].proteinPerServing) || 0;
        return pb - pa;
      })
      .slice(0, 12);
  }

  function getStageScale(stage) {
    if (!stage) return 1;
    const width = stage.clientWidth || 354;
    return Math.min(1, width / 354);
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
    const ingNutr = global.AppData.getIngredientNutrition(productId, ingItem.amount);

    return `
      <div class="ingredient-drawer__card" role="region" aria-label="Supermarktproduct ${storeProd.name}">
        <div class="ingredient-drawer__top">
          <div class="ingredient-drawer__media">
            <img class="ingredient-drawer__img" src="${storeProd.image}" alt="${storeProd.name}" />
          </div>
          <div class="ingredient-drawer__info">
            <p class="ingredient-drawer__name">${storeProd.name}</p>
            <p class="ingredient-drawer__meta">
              <strong>${ingNutr.protein}g eiwit</strong> · ${ingNutr.kcal} kcal · ${ingNutr.carbs}g koolh.
            </p>
          </div>
          <span class="ingredient-drawer__amount">${ingItem.amount}</span>
        </div>
        <div class="ingredient-drawer__footer">
          <span class="ingredient-drawer__store-label">
            ${aisleObj ? aisleObj.listHeading : ''} · ${storeProd.size}
          </span>
          <div class="segmented segmented--compact" role="group" aria-label="Wissel supermarkt">
            <button
              type="button"
              class="segmented__btn ${storeKey === 'ah' ? 'is-active' : ''}"
              data-action="switch-plate-store"
              data-store="ah"
              aria-pressed="${storeKey === 'ah'}"
            >
              AH
            </button>
            <button
              type="button"
              class="segmented__btn ${storeKey === 'jumbo' ? 'is-active' : ''}"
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

  function getCaptionText(state) {
    if (!state.plateExploded) {
      return 'Tik op het bord om de ingrediënten te bekijken';
    }
    if (state.selectedIngredientId) {
      return '';
    }
    return 'Tik op een ingrediënt voor winkelproduct & eiwit';
  }

  function renderExplodingPlate(state) {
    const recipe = global.AppData.getRecipeById(state.selectedRecipeId);
    const phase = global.AppData.getPhaseById(recipe.phaseId);
    const insight = global.AppData.getRecipeEasyInsight(recipe, state.phaseId);
    const nutr = recipe.nutrition || { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    const storeKey = state.selectedStore || 'ah';
    const isAdded = state.shoppingMealIds.includes(recipe.id);
    const isExploded = Boolean(state.plateExploded);
    const activeIngId = isExploded ? state.selectedIngredientId : null;

    const visibleIngredients = orderIngredientsForPlate(recipe.ingredients);
    const count = visibleIngredients.length;
    const layout = getLayoutForCount(count);

    const arcsHtml = visibleIngredients
      .map((ing, idx) => {
        const geom = layout.nodes[idx];
        const isActive = activeIngId === ing.productId;
        const haloClass = geom.isHalo ? 'organic-arc--halo' : '';
        return `
          <path
            class="organic-arc ${haloClass} ${isActive ? 'is-active' : ''}"
            data-product-id="${ing.productId}"
            data-index="${idx}"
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
        const haloClass = geom.isHalo ? 'organic-item--halo' : '';

        return `
          <button
            type="button"
            class="organic-item ${haloClass} ${isActive ? 'is-active' : ''}"
            style="--i: ${idx}; --count: ${count}; --dx: ${geom.dx}px; --dy: ${geom.dy}px;"
            data-action="inspect-ingredient"
            data-product-id="${ing.productId}"
            data-index="${idx}"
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
        <div class="screen-topbar plate-topbar">
          <button type="button" class="back-btn" data-action="go-back" aria-label="Terug">
            <img src="assets/icons/back-arrow.svg" width="26" height="20" alt="" />
          </button>

          <button
            type="button"
            class="pill-btn plate-mode-pill"
            id="plate-mode-pill"
            data-action="toggle-plate-explode"
            aria-expanded="${isExploded}"
          >
            <span class="plate-mode-pill__text">${isExploded ? 'Samenvoegen' : 'Ontplof bord'}</span>
          </button>
        </div>

        <header class="plate-header">
          <p class="plate-header__meta-line">
            <span>${phase.shortLabel}</span>
            <span aria-hidden="true">·</span>
            <span>${recipe.prepTime}</span>
            ${recipe.source ? `<span aria-hidden="true">·</span><span class="ifso-tag">${recipe.source}</span>` : ''}
          </p>
          <h1 class="plate-header__title">${recipe.title}</h1>
        </header>

        <div
          class="${stageClasses.join(' ')}"
          id="plate-stage"
          style="--stage-h: ${layout.stageH}px; --dish-x: ${layout.dishX}px; --dish-y: ${layout.dishY}px; --s: 1;"
        >
          <span class="plate-tap-sonar" aria-hidden="true"></span>
          <span class="plate-shockwave plate-shockwave--primary" id="shockwave-primary" aria-hidden="true"></span>
          <span class="plate-shockwave plate-shockwave--warm" id="shockwave-warm" aria-hidden="true"></span>
          <div class="burst-sparks" id="burst-sparks" aria-hidden="true"></div>

          <svg class="organic-arcs" viewBox="0 0 354 ${layout.stageH}" aria-hidden="true" focusable="false">
            ${arcsHtml}
          </svg>

          <button
            type="button"
            class="plate-medallion"
            id="plate-medallion"
            data-action="toggle-plate-explode"
            aria-expanded="${isExploded}"
            aria-label="${isExploded ? 'Bord samenvoegen' : 'Tik om het bord te laten ontploffen'}"
          >
            <span class="plate-medallion__frame">
              <img
                class="${recipe.bowlImage ? 'plate-medallion__img--bowl' : recipe.rotateImage ? 'plate-medallion__img--rotate' : 'plate-medallion__img'}"
                src="${recipe.bowlImage || recipe.image}"
                alt="${recipe.title}"
              />
            </span>
            <img class="plate-medallion__mat" src="assets/images/woven-mat-ring.webp" alt="" aria-hidden="true" />
          </button>

          <div class="orbit-layer" id="orbit-layer" aria-hidden="${!isExploded}">
            ${itemsHtml}
          </div>
        </div>

        <p class="explode-caption ${activeIngId ? 'is-hidden' : ''}" id="explode-caption">${getCaptionText(state, recipe)}</p>

        <div class="ingredient-drawer ${activeIngId ? 'is-open' : ''}" id="ingredient-drawer">
          <div class="ingredient-drawer__inner" id="ingredient-drawer-content">
            ${activeIngId ? renderDrawerCardHtml(recipe, activeIngId, storeKey) : ''}
          </div>
        </div>

        <div class="plate-macro-strip" id="plate-macro-strip">
          <button
            type="button"
            class="plate-macro-strip__trigger"
            data-action="toggle-plate-macro-details"
            aria-expanded="false"
          >
            <div class="plate-macro-strip__row">
              <span class="plate-macro-strip__headline">
                <strong>${nutr.protein}g eiwit</strong> · ${nutr.kcal} kcal
              </span>
              <span class="plate-macro-strip__pct">
                ${insight.proteinGoalPct}% dagdoel
                <svg class="plate-macro-strip__chev" width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
              </span>
            </div>
            <div class="macro-bar" aria-hidden="true">
              <span class="macro-bar__seg macro-bar__seg--protein" style="width: ${insight.shares.proteinPct}%;"></span>
              <span class="macro-bar__seg macro-bar__seg--carbs" style="width: ${insight.shares.carbsPct}%;"></span>
              <span class="macro-bar__seg macro-bar__seg--fat" style="width: ${insight.shares.fatPct}%;"></span>
            </div>
          </button>

          <div class="plate-macro-strip__details is-hidden" id="plate-macro-details">
            <div class="macro-legend">
              <span class="macro-legend__item"><span class="macro-dot macro-dot--protein"></span><strong>${nutr.protein}g</strong> Eiwit</span>
              <span class="macro-legend__item"><span class="macro-dot macro-dot--carbs"></span><strong>${nutr.carbs}g</strong> Koolh.</span>
              <span class="macro-legend__item"><span class="macro-dot macro-dot--fat"></span><strong>${nutr.fat}g</strong> Vet</span>
            </div>
            ${recipe.description ? `<p class="plate-macro-strip__note">${recipe.description}</p>` : ''}
            ${insight.easyNote ? `<p class="plate-macro-strip__note">${insight.easyNote}</p>` : ''}
            ${recipe.sourceNote ? `<p class="plate-macro-strip__source">${recipe.sourceNote}</p>` : ''}
          </div>
        </div>

        <div class="plate__actions plate__actions--row">
          <button
            type="button"
            class="btn btn--outline"
            data-action="open-cooking"
            data-recipe-id="${recipe.id}"
          >
            Bereiden
          </button>
          <button
            type="button"
            class="btn ${isAdded ? 'btn--added' : 'btn--primary'}"
            id="plate-add-btn"
            data-action="add-to-shopping"
            data-recipe-id="${recipe.id}"
          >
            ${isAdded ? '✓ Op lijst' : '+ Op lijst'}
          </button>
        </div>
      </section>
    `;
  }

  function updateStageScale(stage) {
    if (!stage) return;
    const scale = getStageScale(stage);
    stage.style.setProperty('--s', scale.toFixed(4));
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
      if (txt) txt.textContent = isExploded ? 'Samenvoegen' : 'Ontplof bord';
    }
    const replayPill = root.querySelector('#plate-replay-pill');
    if (replayPill) {
      replayPill.classList.toggle('is-hidden', !isExploded);
    }
    const medallion = root.querySelector('#plate-medallion');
    if (medallion) {
      medallion.setAttribute('aria-expanded', String(isExploded));
      medallion.setAttribute(
        'aria-label',
        isExploded ? 'Bord samenvoegen' : 'Tik om het bord te laten ontploffen'
      );
    }
    const caption = root.querySelector('#explode-caption');
    if (caption) {
      const text = getCaptionText(state, recipe);
      caption.textContent = text;
      caption.classList.toggle('is-hidden', !text);
    }
  }

  function spawnBurstSparks(root, dishX, dishY, scale) {
    const container = root.querySelector('#burst-sparks');
    if (!container || prefersReducedMotion() || !container.animate) return;
    container.innerHTML = '';

    const sparkCount = 10;
    for (let i = 0; i < sparkCount; i += 1) {
      const spark = document.createElement('span');
      spark.className = 'burst-spark';
      const angle = (Math.PI * 2 * i) / sparkCount + (i % 2 === 0 ? 0.14 : -0.1);
      const dist = (96 + (i % 3) * 20) * scale;
      const isPill = i % 2 === 0;
      const w = isPill ? 11 : 7;
      const h = isPill ? 4.5 : 7;
      const deg = (angle * 180) / Math.PI;

      spark.style.width = `${w}px`;
      spark.style.height = `${h}px`;
      spark.style.background = SPARK_COLORS[i % SPARK_COLORS.length];
      container.appendChild(spark);

      const startX = dishX * scale;
      const startY = dishY * scale;
      const endX = startX + Math.cos(angle) * dist;
      const endY = startY + Math.sin(angle) * dist;

      const anim = trackAnim(
        spark.animate(
          [
            {
              transform: `translate3d(calc(-50% + ${startX}px), calc(-50% + ${startY}px), 0) rotate(${deg}deg) scale(0.4)`,
              opacity: 0
            },
            {
              transform: `translate3d(calc(-50% + ${startX + (endX - startX) * 0.42}px), calc(-50% + ${startY + (endY - startY) * 0.42}px), 0) rotate(${deg}deg) scale(1.15)`,
              opacity: 0.95,
              offset: 0.25
            },
            {
              transform: `translate3d(calc(-50% + ${endX}px), calc(-50% + ${endY}px), 0) rotate(${deg}deg) scale(0.15)`,
              opacity: 0
            }
          ],
          {
            duration: 500 + (i % 3) * 55,
            delay: 95 + (i % 2) * 25,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'forwards'
          }
        )
      );
      anim.onfinish = () => spark.remove();
    }
  }

  /* Full Punchy & Tactile Web Animations API Explosion Choreography */
  function runExplodeAnimation(root, state, recipe) {
    const stage = root.querySelector('#plate-stage');
    const medallion = root.querySelector('#plate-medallion');
    if (!stage || !medallion) return;

    cancelActiveAnimations();
    const visibleCount = Math.min(12, recipe.ingredients.length);
    const layout = getLayoutForCount(visibleCount);
    const s = getStageScale(stage);

    if (prefersReducedMotion() || typeof medallion.animate !== 'function') {
      stage.classList.add('is-exploded');
      setNodesInteractive(root, true);
      updateControlsCopy(root, state, recipe);
      return;
    }

    stage.classList.add('is-exploded', 'is-animating');
    setNodesInteractive(root, true);
    updateControlsCopy(root, state, recipe);

    const dxDish = layout.dishX * s;
    const dyDish = layout.dishY * s;

    /* 1. Bowl Charge Squish -> Explosive Pop -> Elastic Wobble Settle */
    trackAnim(
      medallion.animate(
        [
          { transform: 'translate3d(-50%, -50%, 0) scale(1) rotate(0deg)', offset: 0 },
          { transform: 'translate3d(-50%, -50%, 0) scale(0.84, 0.88) rotate(-4deg)', offset: 0.16 },
          {
            transform: `translate3d(calc(-50% + ${dxDish * 0.55}px), calc(-50% + ${dyDish * 0.55}px), 0) scale(1.14) rotate(3deg)`,
            offset: 0.38
          },
          {
            transform: `translate3d(calc(-50% + ${dxDish}px), calc(-50% + ${dyDish}px), 0) scale(0.82) rotate(-1.5deg)`,
            offset: 0.64
          },
          {
            transform: `translate3d(calc(-50% + ${dxDish}px), calc(-50% + ${dyDish}px), 0) scale(0.91) rotate(0.6deg)`,
            offset: 0.84
          },
          {
            transform: `translate3d(calc(-50% + ${dxDish}px), calc(-50% + ${dyDish}px), 0) scale(0.87) rotate(0deg)`,
            offset: 1
          }
        ],
        {
          duration: 640,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'none'
        }
      )
    );

    /* 2. Double Concentric Shockwave Rings */
    const wave1 = root.querySelector('#shockwave-primary');
    if (wave1) {
      trackAnim(
        wave1.animate(
          [
            {
              transform: `translate3d(calc(-50% + ${dxDish}px), calc(-50% + ${dyDish}px), 0) scale(0.75)`,
              opacity: 0.72
            },
            {
              transform: `translate3d(calc(-50% + ${dxDish}px), calc(-50% + ${dyDish}px), 0) scale(1.78)`,
              opacity: 0
            }
          ],
          {
            duration: 540,
            delay: 100,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'none'
          }
        )
      );
    }

    const wave2 = root.querySelector('#shockwave-warm');
    if (wave2) {
      trackAnim(
        wave2.animate(
          [
            {
              transform: `translate3d(calc(-50% + ${dxDish}px), calc(-50% + ${dyDish}px), 0) scale(0.8)`,
              opacity: 0.68
            },
            {
              transform: `translate3d(calc(-50% + ${dxDish}px), calc(-50% + ${dyDish}px), 0) scale(1.56)`,
              opacity: 0
            }
          ],
          {
            duration: 480,
            delay: 155,
            easing: 'cubic-bezier(0.16, 1, 0.3, 1)',
            fill: 'none'
          }
        )
      );
    }

    /* 3. Radial Burst Sparks */
    spawnBurstSparks(root, layout.dishX, layout.dishY, s);

    /* 4. Bouncy Elastic Ingredient Launch with 18% Overshoot */
    root.querySelectorAll('.organic-item').forEach((item) => {
      const idx = Number(item.dataset.index || 0);
      const geom = layout.nodes[idx];
      if (!geom) return;

      const tx = geom.dx * s;
      const ty = geom.dy * s;
      const launchRot = geom.launchRot || 0;
      const stagger = 105 + idx * 55;

      trackAnim(
        item.animate(
          [
            {
              transform: `translate3d(calc(-50% + ${dxDish}px), calc(-50% + ${dyDish}px), 0) scale(0.16) rotate(${launchRot}deg)`,
              opacity: 0,
              offset: 0
            },
            {
              transform: `translate3d(calc(-50% + ${dxDish + (tx - dxDish) * 0.45}px), calc(-50% + ${dyDish + (ty - dyDish) * 0.45}px), 0) scale(0.85) rotate(${launchRot * 0.5}deg)`,
              opacity: 1,
              offset: 0.18
            },
            {
              transform: `translate3d(calc(-50% + ${tx * 1.18}px), calc(-50% + ${ty * 1.18}px), 0) scale(1.15) rotate(${-launchRot * 0.25}deg)`,
              opacity: 1,
              offset: 0.48
            },
            {
              transform: `translate3d(calc(-50% + ${tx * 0.95}px), calc(-50% + ${ty * 0.95}px), 0) scale(0.94) rotate(${launchRot * 0.1}deg)`,
              opacity: 1,
              offset: 0.72
            },
            {
              transform: `translate3d(calc(-50% + ${tx * 1.03}px), calc(-50% + ${ty * 1.03}px), 0) scale(1.03) rotate(0deg)`,
              opacity: 1,
              offset: 0.88
            },
            {
              transform: `translate3d(calc(-50% + ${tx}px), calc(-50% + ${ty}px), 0) scale(1) rotate(0deg)`,
              opacity: 1,
              offset: 1
            }
          ],
          {
            duration: 660,
            delay: stagger,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'backwards'
          }
        )
      );

      /* Highlighted label + quantity spring pop right as ingredient settles */
      const textEl = item.querySelector('.organic-item__text');
      if (textEl) {
        trackAnim(
          textEl.animate(
            [
              { opacity: 0, transform: 'scale(0.55) translateY(10px)', offset: 0 },
              { opacity: 1, transform: 'scale(1.09) translateY(-1px)', offset: 0.65 },
              { opacity: 1, transform: 'scale(1) translateY(0)', offset: 1 }
            ],
            {
              duration: 320,
              delay: stagger + 165,
              easing: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
              fill: 'backwards'
            }
          )
        );
      }
    });

    /* 5. Solid Curved Teal Arcs Whip Outward */
    root.querySelectorAll('.organic-arc').forEach((arc) => {
      const idx = Number(arc.dataset.index || 0);
      trackAnim(
        arc.animate(
          [
            { strokeDashoffset: 102, opacity: 0, offset: 0 },
            { strokeDashoffset: 78, opacity: 1, offset: 0.2 },
            { strokeDashoffset: 0, opacity: 1, offset: 1 }
          ],
          {
            duration: 340,
            delay: 205 + idx * 55,
            easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
            fill: 'backwards'
          }
        )
      );
    });

    finishTimer = window.setTimeout(() => {
      finishTimer = null;
      stage.classList.remove('is-animating');
    }, 820);
  }

  /* Snappy Reassemble Animation (ingredients zip back into bowl + elastic gulp) */
  function runReassembleAnimation(root, state, recipe) {
    const stage = root.querySelector('#plate-stage');
    const medallion = root.querySelector('#plate-medallion');
    if (!stage || !medallion) return;

    cancelActiveAnimations();
    const visibleCount = Math.min(12, recipe.ingredients.length);
    const layout = getLayoutForCount(visibleCount);
    const s = getStageScale(stage);

    stage.classList.remove('has-spotlight', 'is-exploded');
    setNodesInteractive(root, false);
    updateControlsCopy(root, state, recipe);

    const drawer = root.querySelector('#ingredient-drawer');
    if (drawer) drawer.classList.remove('is-open');
    if (root && typeof root.scrollTo === 'function' && root.scrollTop > 0) {
      root.scrollTo({ top: 0, behavior: 'smooth' });
    }
    root.querySelectorAll('.organic-item.is-active, .organic-arc.is-active').forEach((el) => {
      el.classList.remove('is-active');
    });

    if (prefersReducedMotion() || typeof medallion.animate !== 'function') {
      return;
    }

    stage.classList.add('is-animating');
    const dxDish = layout.dishX * s;
    const dyDish = layout.dishY * s;

    /* Retract arcs quickly */
    root.querySelectorAll('.organic-arc').forEach((arc) => {
      trackAnim(
        arc.animate(
          [
            { strokeDashoffset: 0, opacity: 1 },
            { strokeDashoffset: 102, opacity: 0 }
          ],
          { duration: 170, easing: 'ease-in', fill: 'none' }
        )
      );
    });

    /* Pull ingredients back inside bowl in reverse stagger */
    root.querySelectorAll('.organic-item').forEach((item) => {
      const idx = Number(item.dataset.index || 0);
      const geom = layout.nodes[idx];
      if (!geom) return;
      const tx = geom.dx * s;
      const ty = geom.dy * s;
      const revDelay = (visibleCount - 1 - idx) * 35;

      trackAnim(
        item.animate(
          [
            {
              transform: `translate3d(calc(-50% + ${tx}px), calc(-50% + ${ty}px), 0) scale(1)`,
              opacity: 1,
              offset: 0
            },
            {
              transform: `translate3d(calc(-50% + ${tx * 1.06}px), calc(-50% + ${ty * 1.06}px), 0) scale(1.06)`,
              opacity: 1,
              offset: 0.22
            },
            {
              transform: 'translate3d(-50%, -50%, 0) scale(0.18)',
              opacity: 0,
              offset: 1
            }
          ],
          {
            duration: 310,
            delay: revDelay,
            easing: 'cubic-bezier(0.55, 0.06, 0.68, 0.19)',
            fill: 'none'
          }
        )
      );
    });

    /* Bowl glides back to center and catches ingredients with an elastic gulp */
    trackAnim(
      medallion.animate(
        [
          {
            transform: `translate3d(calc(-50% + ${dxDish}px), calc(-50% + ${dyDish}px), 0) scale(0.87)`,
            offset: 0
          },
          { transform: 'translate3d(-50%, -50%, 0) scale(1.11)', offset: 0.62 },
          { transform: 'translate3d(-50%, -50%, 0) scale(0.95)', offset: 0.84 },
          { transform: 'translate3d(-50%, -50%, 0) scale(1)', offset: 1 }
        ],
        {
          duration: 420,
          delay: 90,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'none'
        }
      )
    );

    finishTimer = window.setTimeout(() => {
      finishTimer = null;
      stage.classList.remove('is-animating');
    }, 520);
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
      const text = getCaptionText(state, recipe);
      caption.textContent = text;
      caption.classList.toggle('is-hidden', !text);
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

    if (!prev.plateExploded && state.plateExploded) {
      runExplodeAnimation(root, state, recipe);
    } else if (prev.plateExploded && !state.plateExploded) {
      runReassembleAnimation(root, state, recipe);
    }

    if (prev.selectedIngredientId !== state.selectedIngredientId && state.plateExploded) {
      syncSpotlightDOM(root, state, recipe);
    }

    if (prev.selectedStore !== state.selectedStore) {
      syncStoreDOM(root, state, recipe);
    }

    if (prev.shoppingCount !== state.shoppingMealIds.length) {
      const addBtn = root.querySelector('#plate-add-btn');
      if (addBtn) {
        const isAdded = state.shoppingMealIds.includes(recipe.id);
        addBtn.classList.toggle('btn--added', isAdded);
        addBtn.classList.toggle('btn--primary', !isAdded);
        addBtn.textContent = isAdded ? '✓ Op lijst' : '+ Op lijst';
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

    /* Hold intact bowl for 550ms so the user clearly sees it whole, then auto-explode with full punchy physics */
    if (!state || !state.plateExploded) {
      const delay = prefersReducedMotion() ? 120 : 550;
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
    cancelActiveAnimations();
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
      } else if (action === 'replay-plate-explode') {
        const st = global.AppState.getState();
        const recipe = global.AppData.getRecipeById(st.selectedRecipeId);
        if (st.selectedIngredientId) {
          global.AppState.setState({ selectedIngredientId: null });
        }
        runExplodeAnimation(container, global.AppState.getState(), recipe);
      } else if (action === 'inspect-ingredient') {
        const productId = target.dataset.productId;
        const st = global.AppState.getState();
        if (!st.plateExploded) return;
        global.AppState.setState({
          selectedIngredientId: st.selectedIngredientId === productId ? null : productId
        });
      } else if (action === 'toggle-plate-macro-details') {
        const details = container.querySelector('#plate-macro-details');
        const strip = container.querySelector('#plate-macro-strip');
        if (details && strip) {
          const isOpening = details.classList.contains('is-hidden');
          details.classList.toggle('is-hidden', !isOpening);
          strip.classList.toggle('is-expanded', isOpening);
          target.setAttribute('aria-expanded', String(isOpening));
        }
      } else if (action === 'switch-plate-store') {
        const store = target.dataset.store;
        global.AppState.setState({ selectedStore: store }, { syncHousehold: true });
      } else if (action === 'add-to-shopping') {
        const recipeId = target.dataset.recipeId;
        const st = global.AppState.getState();
        if (st.shoppingMealIds.includes(recipeId)) {
          global.AppState.navigate('shopping');
        } else {
          global.AppState.addMealToShopping(recipeId);
          const recipe = global.AppData.getRecipeById(recipeId);
          if (global.AppUI && global.AppUI.showToast) {
            global.AppUI.showToast(`${recipe.title} op boodschappenlijst gezet`);
          }
        }
      } else if (action === 'open-cooking') {
        const recipeId = target.dataset.recipeId;
        global.AppState.navigate('cooking', {
          activeCookingRecipeId: recipeId,
          cookingMode: 'steps',
          cookingStepIndex: 0,
          cookingReturnScreen: 'exploding-plate'
        });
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
