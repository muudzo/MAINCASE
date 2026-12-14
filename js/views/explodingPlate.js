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
    const clamped = Math.max(1, Math.min(4, count));
    return LAYOUTS[clamped];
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
              ${aisleObj ? aisleObj.listHeading : ''} · Verpakking ${storeProd.size}
            </p>
          </div>
          <span class="ingredient-drawer__amount">${ingItem.amount}</span>
        </div>
        <div class="ingredient-drawer__nutrition" aria-label="Berekende voedingswaarde voor dit ingrediënt">
          <span class="ingredient-drawer__nutr-label">Voor jouw portie (${ingItem.amount}):</span>
          <span class="ingredient-drawer__nutr-vals">
            <strong>${ingNutr.protein} g eiwit</strong> · ${ingNutr.kcal} kcal · ${ingNutr.carbs} g koolh.
          </span>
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

  function getCaptionText(state) {
    if (!state.plateExploded) {
      return '';
    }
    if (state.selectedIngredientId) {
      return 'Tik op een ander ingrediënt of naast het bord om te sluiten';
    }
    return 'Tik op een ingrediënt voor het winkelproduct';
  }

  function renderExplodingPlate(state) {
    const recipe = global.AppData.getRecipeById(state.selectedRecipeId);
    const phase = global.AppData.getPhaseById(recipe.phaseId);
    const tier = global.AppData.getProteinTierById(recipe.proteinTier);
    const insight = global.AppData.getRecipeEasyInsight(recipe, state.phaseId);
    const nutr = recipe.nutrition || { kcal: 0, protein: 0, carbs: 0, fat: 0 };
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

        return `
          <button
            type="button"
            class="organic-item ${isActive ? 'is-active' : ''}"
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
        <div class="plate-topbar">
          <button type="button" class="back-btn" data-action="go-back" aria-label="Terug">
            <img src="assets/icons/back-arrow.svg" width="31" height="24" alt="" />
          </button>

          <div class="plate-topbar__controls">
            <button
              type="button"
              class="plate-mode-pill plate-mode-pill--replay ${isExploded ? '' : 'is-hidden'}"
              id="plate-replay-pill"
              data-action="replay-plate-explode"
              aria-label="Speel explosie opnieuw af"
            >
              ↺ Opnieuw
            </button>
            <button
              type="button"
              class="plate-mode-pill"
              id="plate-mode-pill"
              data-action="toggle-plate-explode"
              aria-expanded="${isExploded}"
            >
              <span class="plate-mode-pill__dot" aria-hidden="true"></span>
              <span class="plate-mode-pill__text">${isExploded ? 'Samenvoegen' : 'Ontplof bord'}</span>
            </button>
          </div>
        </div>

        <header class="plate-header">
          <div class="plate-header__eyebrow-row">
            <p class="plate-header__eyebrow">${tier.badge} – ${phase.shortLabel}</p>
            ${recipe.source ? `<span class="plate-source-badge">📖 ${recipe.source}</span>` : ''}
          </div>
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

        <p class="explode-caption" id="explode-caption">${getCaptionText(state, recipe)}</p>

        <div class="ingredient-drawer ${activeIngId ? 'is-open' : ''}" id="ingredient-drawer">
          <div class="ingredient-drawer__inner" id="ingredient-drawer-content">
            ${activeIngId ? renderDrawerCardHtml(recipe, activeIngId, storeKey) : ''}
          </div>
        </div>

        <div class="plate-nutrition-card" aria-label="Voedingswaarde per portie">
          <div class="plate-nutrition-card__top">
            <div>
              <span class="plate-nutrition-card__eyebrow">Makkelijk uitgerekend · 1 portie</span>
              <h2 class="plate-nutrition-card__headline">${nutr.protein} g eiwit · ${nutr.kcal} kcal</h2>
            </div>
            <span class="plate-nutrition-card__pct">${insight.proteinGoalPct}% dagdoel</span>
          </div>

          <div class="macro-bar" aria-hidden="true">
            <span class="macro-bar__seg macro-bar__seg--protein" style="width: ${insight.shares.proteinPct}%;"></span>
            <span class="macro-bar__seg macro-bar__seg--carbs" style="width: ${insight.shares.carbsPct}%;"></span>
            <span class="macro-bar__seg macro-bar__seg--fat" style="width: ${insight.shares.fatPct}%;"></span>
          </div>

          <div class="plate-nutrition-grid">
            <div class="plate-nutr-pill plate-nutr-pill--protein">
              <span class="plate-nutr-pill__val">${nutr.protein} g</span>
              <span class="plate-nutr-pill__name">Eiwit</span>
              <span class="plate-nutr-pill__why">Herstel</span>
            </div>
            <div class="plate-nutr-pill plate-nutr-pill--carbs">
              <span class="plate-nutr-pill__val">${nutr.carbs} g</span>
              <span class="plate-nutr-pill__name">Koolh.</span>
              <span class="plate-nutr-pill__why">Energie</span>
            </div>
            <div class="plate-nutr-pill plate-nutr-pill--fat">
              <span class="plate-nutr-pill__val">${nutr.fat} g</span>
              <span class="plate-nutr-pill__name">Vet</span>
              <span class="plate-nutr-pill__why">Verzadiging</span>
            </div>
          </div>

          ${insight.easyNote ? `<p class="plate-nutrition-card__note">${insight.easyNote}</p>` : ''}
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
      caption.textContent = getCaptionText(state, recipe);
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
    const visibleCount = Math.min(4, recipe.ingredients.length);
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
    const visibleCount = Math.min(4, recipe.ingredients.length);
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
        global.AppState.navigate('cooking', {
          activeCookingRecipeId: recipeId,
          cookingMode: 'steps',
          cookingStepIndex: 0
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
