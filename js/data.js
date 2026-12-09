/* Complete Domain Dataset derived from exploding-plate-prototype v2 */

(function (global) {
  'use strict';

  const PHASES = [
    {
      id: 'fase-1',
      code: 'Fase 1',
      name: 'Vloeibare voeding',
      bannerLabel: 'Fase 1 – Vloeibare voeding',
      shortLabel: 'Fase 1',
      description: 'Zonder kauwen',
      image: 'assets/images/phase-1-vloeibaar.webp',
      safetyTip:
        'Fase 1 tip: Pureer of zeef altijd tot een volledig gladde, vloeibare structuur zonder stukjes of pitjes.'
    },
    {
      id: 'fase-2',
      code: 'Fase 2',
      name: 'Zachte voeding',
      bannerLabel: 'Fase 2 – Zachte voeding',
      shortLabel: 'Fase 2',
      description: 'Makkelijk te prakken en kauwen',
      image: 'assets/images/phase-2-zacht.webp',
      safetyTip:
        'Fase 2 tip: Zorg dat alle ingrediënten zacht gekookt zijn en makkelijk met een vork geprakt kunnen worden.'
    },
    {
      id: 'fase-3',
      code: 'Fase 3',
      name: 'Vaste voeding',
      bannerLabel: 'Fase 3 – Vaste voeding',
      shortLabel: 'Fase 3',
      description: 'Gewone maaltijden',
      image: 'assets/images/phase-3-vast.webp',
      safetyTip:
        'Fase 3 tip: Eet rustig, kauw elke hap goed en stop op tijd zodra je voldoende hebt gehad.'
    }
  ];

  const MEAL_MOMENTS = [
    {
      id: 'ontbijt',
      label: 'Ontbijt',
      icon: 'assets/icons/meal-ontbijt.svg',
      width: 20,
      height: 17
    },
    {
      id: 'lunch',
      label: 'Lunch',
      icon: 'assets/icons/meal-lunch.svg',
      width: 19,
      height: 19
    },
    {
      id: 'avondeten',
      label: 'Avondeten',
      icon: 'assets/icons/meal-avondeten.svg',
      width: 16,
      height: 16
    },
    {
      id: 'tussendoor',
      label: 'Tussendoor',
      icon: 'assets/icons/meal-tussendoor.svg',
      width: 17,
      height: 16
    }
  ];

  const AISLES = [
    {
      id: 'groenten',
      storeHeading: '1. GROENTEN EN FRUIT SECTIE',
      listHeading: 'Groenten en fruit'
    },
    {
      id: 'zuivel',
      storeHeading: '2. ZUIVEL SECTIE',
      listHeading: 'Zuivel en alternatieven'
    },
    {
      id: 'overig',
      storeHeading: '3. OVERIGE PRODUCTEN',
      listHeading: 'Overige producten'
    }
  ];

  /* Supermarket product mappings matching Mijn winkel AH (244:505) & Mijn winkel Jumbo (272:635) */
  const PRODUCTS = {
    pompoen: {
      id: 'pompoen',
      aisle: 'groenten',
      listName: 'Pompoen',
      culinaryName: 'Flespompoen',
      culinaryImage: 'assets/images/ingredients/ing-pompoen.webp',
      listQty: '300 g',
      ah: {
        name: 'AH Flespompoen stukjes',
        size: '400 g',
        image: 'assets/images/prod-ah-pompoen.webp'
      },
      jumbo: {
        name: 'Jumbo Blokjes Pompoen',
        size: '400 g',
        image: 'assets/images/prod-jumbo-pompoen.webp'
      }
    },
    tomaten: {
      id: 'tomaten',
      aisle: 'groenten',
      listName: 'Tomatenpassata',
      culinaryName: 'Tomatenpassata',
      culinaryImage: 'assets/images/ingredients/ing-passata.webp',
      listQty: '400 ml',
      ah: {
        name: 'AH Tomaten',
        size: '500 g',
        image: 'assets/images/prod-ah-tomaten.webp'
      },
      jumbo: {
        name: 'Jumbo Tros Tomaten',
        size: '450 g',
        image: 'assets/images/prod-jumbo-tomaten.webp'
      }
    },
    kwark: {
      id: 'kwark',
      aisle: 'zuivel',
      listName: 'Magere naturelkwark',
      culinaryName: 'Magere naturelkwark',
      culinaryImage: 'assets/images/ingredients/ing-kwark.webp',
      listQty: '100 g',
      ah: {
        name: 'De Zaanse Hoeve Magere kwark',
        size: '1 kg',
        image: 'assets/images/prod-ah-kwark.webp',
        explodeImage: 'assets/images/prod-ah-kwark-exp.webp'
      },
      jumbo: {
        name: 'Jumbo Milde Kwark Mager',
        size: '500 g',
        image: 'assets/images/prod-jumbo-kwark.webp'
      }
    },
    karnemelk: {
      id: 'karnemelk',
      aisle: 'zuivel',
      listName: 'Karnemelk',
      culinaryName: 'Naturel karnemelk',
      culinaryImage: 'assets/images/ingredients/ing-melk.webp',
      listQty: '250 ml',
      ah: {
        name: 'AH Karnemelk',
        size: '0,5 L',
        image: 'assets/images/prod-ah-karnemelk.webp'
      },
      jumbo: {
        name: 'Jumbo Verse Karnemelk',
        size: '1 L',
        image: 'assets/images/prod-jumbo-karnemelk.webp'
      }
    },
    melk: {
      id: 'melk',
      aisle: 'zuivel',
      listName: 'Magere melk',
      culinaryName: 'Magere melk',
      culinaryImage: 'assets/images/ingredients/ing-melk.webp',
      listQty: '50 ml',
      ah: {
        name: 'Campina Halfvolle melk',
        size: '1,5 L',
        image: 'assets/images/prod-ah-melk.webp',
        explodeImage: 'assets/images/prod-ah-melk-exp.webp'
      },
      jumbo: {
        name: 'Jumbo Verse Halfvolle Melk',
        size: '1 L',
        image: 'assets/images/prod-jumbo-melk.webp'
      }
    },
    ui: {
      id: 'ui',
      aisle: 'overig',
      listName: 'Ui',
      culinaryName: 'Gele ui',
      culinaryImage: 'assets/images/prod-ah-uien.webp',
      listQty: '1 stuk',
      ah: {
        name: 'AH Gele uien',
        size: '3 stuks',
        image: 'assets/images/prod-ah-uien.webp'
      },
      jumbo: {
        name: 'Jumbo Gele Uien Extra Groot',
        size: '3 stuks',
        image: 'assets/images/prod-jumbo-uien.webp'
      }
    },
    bouillon: {
      id: 'bouillon',
      aisle: 'overig',
      listName: 'Groentebouillon',
      culinaryName: 'Groentebouillon',
      culinaryImage: 'assets/images/ingredients/ing-bouillon.webp',
      listQty: '500 ml',
      ah: {
        name: 'AH Bouillon groente',
        size: '120 g',
        image: 'assets/images/prod-ah-bouillon.webp'
      },
      jumbo: {
        name: 'Maggi Groente Bouillon Minder Zout Meer Kruiden',
        size: '120 g',
        image: 'assets/images/prod-jumbo-bouillon.webp'
      }
    },
    vanille: {
      id: 'vanille',
      aisle: 'overig',
      listName: 'Vanillearoma zonder suiker',
      culinaryName: 'Vanillearoma zonder suiker',
      culinaryImage: 'assets/images/ingredients/ing-vanille.webp',
      listQty: '2 druppels',
      ah: {
        name: 'Dr. Oetker Vanille Aroma',
        size: '38 ml',
        image: 'assets/images/prod-vanille-aroma.webp',
        explodeImage: 'assets/images/prod-vanille-aroma.webp'
      },
      jumbo: {
        name: 'Dr. Oetker Vanille Aroma',
        size: '38 ml',
        image: 'assets/images/prod-vanille-aroma.webp'
      }
    }
  };

  /* All recipes across Fase 1 (exact Figma specs), plus Fase 2 & Fase 3 */
  const RECIPES = [
    /* --- FASE 1: ONTBIJT --- */
    {
      id: 'vanillekwark',
      phaseId: 'fase-1',
      moment: 'ontbijt',
      recommended: true,
      title: 'Vloeibare vanillekwark',
      description: 'Gladde kwark met melk en vanille.',
      prepTime: '5 min',
      prepMinutes: 5,
      image: 'assets/images/meal-vanillekwark.webp',
      bowlImage: 'assets/images/meal-vanillekwark-bowl.webp',
      rotateImage: true,
      mediaBg: 'default',
      ingredients: [
        { productId: 'kwark', amount: '100 g', label: 'Magere naturelkwark' },
        { productId: 'melk', amount: '50 ml', label: 'Magere melk' },
        { productId: 'vanille', amount: '2 druppels', label: 'Vanillearoma zonder suiker' }
      ],
      steps: [
        'Schep 100 g magere naturelkwark in een ruime kom.',
        'Schenk 50 ml magere melk erbij en roer met een garde tot een gladde, vloeibare massa.',
        'Voeg 2 druppels vanillearoma zonder suiker toe en meng nogmaals goed door.',
        'Controleer of de kwark makkelijk van een lepel afloopt; voeg zo nodig een scheutje extra melk toe.'
      ],
      cookSteps: [
        {
          title: 'Doe de kwark in een kom',
          text: 'Doe 100 gram magere kwark in een kom.',
          image: 'assets/images/steps/vanille-step-1.webp?v=3'
        },
        {
          title: 'Voeg de melk toe',
          text: 'Voeg 50 ml magere melk toe aan de kwark.',
          image: 'assets/images/steps/vanille-step-2.webp?v=3'
        },
        {
          title: 'Voeg het vanille toe',
          text: 'Voeg 2 tot 3 druppels vanille aroma of Vanille bourbon toe.',
          image: 'assets/images/steps/vanille-step-3.webp?v=3'
        },
        {
          title: 'Roer alles goed door',
          text: 'Roer totdat de kwark vloeibaar en glad is, zonder klontjes.',
          image: 'assets/images/steps/vanille-step-4.webp?v=3'
        }
      ],
      cookDone: {
        title: 'Klaar om te eten!',
        text: 'Je vloeibare vanillekwark is glad, romig en klaar om rustig te eten.',
        image: 'assets/images/steps/vanille-step-done.webp?v=3',
        rotateImage: false
      }
    },
    {
      id: 'drinkyoghurt',
      phaseId: 'fase-1',
      moment: 'ontbijt',
      recommended: false,
      title: 'Naturel drinkyoghurt',
      description: 'Zachte, licht verdunde yoghurt voor een rustige start.',
      prepTime: '2 min',
      prepMinutes: 2,
      image: 'assets/images/meal-drinkyoghurt.webp',
      rotateImage: false,
      mediaBg: 'light',
      ingredients: [
        { productId: 'kwark', amount: '150 g' },
        { productId: 'melk', amount: '150 ml' }
      ],
      steps: [
        'Doe de magere kwark samen met de halfvolle melk in een maatbeker.',
        'Roer of schud krachtig tot een volledig gladde drinkyoghurt zonder klontjes.',
        'Schenk in een glas en drink in kleine, rustige slokjes.'
      ]
    },
    {
      id: 'havermoutpap',
      phaseId: 'fase-1',
      moment: 'ontbijt',
      recommended: false,
      title: 'Vloeibare havermoutpap',
      description: 'Zachte, fijngepureerde pap met een vleugje vanille.',
      prepTime: '10 min',
      prepMinutes: 10,
      image: 'assets/images/meal-havermoutpap.webp',
      rotateImage: false,
      containThumb: true,
      mediaBg: 'light',
      ingredients: [
        { productId: 'melk', amount: '250 ml' },
        { productId: 'vanille', amount: '1/2 tl' }
      ],
      steps: [
        'Verwarm 250 ml halfvolle melk zachtjes in een steelpan.',
        'Kook fijne havermout 5 minuten zachtjes mee tot alles heel zacht is.',
        'Pureer met een staafmixer tot helemaal glad en roer de vanille aroma erdoor.',
        'Laat iets afkoelen tot lauwwarm voor je het eet.'
      ]
    },

    /* --- FASE 1: LUNCH --- */
    {
      id: 'tomatensoep',
      phaseId: 'fase-1',
      moment: 'lunch',
      recommended: true,
      title: 'Gladde tomatensoep',
      description: 'Een zachte, gladde tomatensoep zonder stukjes.',
      prepTime: '20 min',
      prepMinutes: 20,
      image: 'assets/images/meal-tomatensoep.webp',
      rotateImage: false,
      mediaBg: 'light',
      ingredients: [
        { productId: 'tomaten', amount: '400 ml', label: 'Tomatenpassata' },
        { productId: 'bouillon', amount: '500 ml', label: 'Groentebouillon' }
      ],
      steps: [
        'Schenk 400 ml tomatenpassata en 500 ml groentebouillon samen in een soeppan.',
        'Breng al roerend aan de kook en laat 15 minuten zachtjes pruttelen.',
        'Pureer kort met een staafmixer voor een zijdezachte, egale structuur.',
        'Haal desgewenst door een fijne zeef en serveer lauwwarm.'
      ]
    },

    /* --- FASE 1: AVONDETEN --- */
    {
      id: 'pompoensoep',
      phaseId: 'fase-1',
      moment: 'avondeten',
      recommended: true,
      title: 'Romige pompoensoep',
      description: 'Een zachte, gladde soep met pompoen en melk.',
      prepTime: '25 min',
      prepMinutes: 25,
      image: 'assets/images/meal-pompoensoep.webp',
      rotateImage: false,
      mediaBg: 'warm',
      ingredients: [
        { productId: 'pompoen', amount: '300 g' },
        { productId: 'ui', amount: '1 stuk' },
        { productId: 'bouillon', amount: '1 blokje' },
        { productId: 'melk', amount: '100 ml' }
      ],
      steps: [
        'Doe de flespompoen stukjes en gesnipperde ui in een pan met 450 ml water.',
        'Voeg het groentebouillonblokje toe en kook 18 minuten tot de pompoen helemaal zacht is.',
        'Pureer met een staafmixer tot een fluweelzachte soep.',
        'Roer 100 ml magere melk door de soep en verwarm nog 2 minuten zachtjes.'
      ]
    },

    /* --- FASE 1: TUSSENDOOR --- */
    {
      id: 'karnemelk',
      phaseId: 'fase-1',
      moment: 'tussendoor',
      recommended: true,
      title: 'Glas karnemelk',
      description: 'Een fris glas naturel karnemelk.',
      prepTime: '1 min',
      prepMinutes: 1,
      image: 'assets/images/meal-karnemelk.webp',
      rotateImage: false,
      mediaBg: 'default',
      ingredients: [
        { productId: 'karnemelk', amount: '250 ml' }
      ],
      steps: [
        'Schud het pak karnemelk kort voor gebruik.',
        'Schenk 250 ml gekoelde karnemelk in een glas.',
        'Drink rustig in kleine slokjes tussen de maaltijden door.'
      ]
    },

    /* --- FASE 2: ZACHTE VOEDING --- */
    {
      id: 'fase2-kwark',
      phaseId: 'fase-2',
      moment: 'ontbijt',
      recommended: true,
      title: 'Zachte vanillekwark',
      description: 'Romige magere kwark met vanille aroma.',
      prepTime: '5 min',
      prepMinutes: 5,
      image: 'assets/images/meal-vanillekwark.webp',
      bowlImage: 'assets/images/meal-vanillekwark-bowl.webp',
      rotateImage: true,
      mediaBg: 'default',
      ingredients: [
        { productId: 'kwark', amount: '200 g' },
        { productId: 'vanille', amount: '1 tl' }
      ],
      steps: [
        'Schep 200 g magere kwark in een schaaltje.',
        'Roer 1 theelepel vanille aroma rustig door de kwark.',
        'Eet met kleine lepeltjes.'
      ]
    },
    {
      id: 'fase2-tomatensoep',
      phaseId: 'fase-2',
      moment: 'lunch',
      recommended: true,
      title: 'Zachte tomaten-groentesoep',
      description: 'Licht gebonden tomatensoep met zachte groenten.',
      prepTime: '20 min',
      prepMinutes: 20,
      image: 'assets/images/meal-tomatensoep.webp',
      rotateImage: false,
      mediaBg: 'light',
      ingredients: [
        { productId: 'tomaten', amount: '500 g' },
        { productId: 'ui', amount: '1 stuk' },
        { productId: 'bouillon', amount: '1 blokje' }
      ],
      steps: [
        'Kook de tomaten en ui heel zacht in groentebouillon.',
        'Pureer tot een romige soep zonder harde stukjes.',
        'Serveer lauwwarm.'
      ]
    },
    {
      id: 'fase2-puree',
      phaseId: 'fase-2',
      moment: 'avondeten',
      recommended: true,
      title: 'Zachte pompoenpuree',
      description: 'Geprakte pompoen met een scheutje melk en bouillon.',
      prepTime: '25 min',
      prepMinutes: 25,
      image: 'assets/images/phase-2-zacht.webp',
      rotateImage: false,
      mediaBg: 'light',
      ingredients: [
        { productId: 'pompoen', amount: '400 g' },
        { productId: 'melk', amount: '75 ml' },
        { productId: 'bouillon', amount: '1 blokje' }
      ],
      steps: [
        'Kook de pompoenblokjes 18 minuten gaar in water met een bouillonblokje.',
        'Giet af en prak fijn met 75 ml warme halfvolle melk.',
        'Zorg dat alles smeuïg en makkelijk te kauwen is.'
      ]
    },
    {
      id: 'fase2-karnemelk',
      phaseId: 'fase-2',
      moment: 'tussendoor',
      recommended: true,
      title: 'Glas karnemelk',
      description: 'Een fris eiwitrijk tussendoortje.',
      prepTime: '1 min',
      prepMinutes: 1,
      image: 'assets/images/meal-karnemelk.webp',
      rotateImage: false,
      mediaBg: 'default',
      ingredients: [
        { productId: 'karnemelk', amount: '250 ml' }
      ],
      steps: [
        'Schenk een gekoeld glas karnemelk in en drink rustig op.'
      ]
    },

    /* --- FASE 3: VASTE VOEDING --- */
    {
      id: 'fase3-kwark',
      phaseId: 'fase-3',
      moment: 'ontbijt',
      recommended: true,
      title: 'Eiwitrijke vanillekwark',
      description: 'Stevige magere kwark met vanille voor een vol ontbijt.',
      prepTime: '5 min',
      prepMinutes: 5,
      image: 'assets/images/meal-vanillekwark.webp',
      bowlImage: 'assets/images/meal-vanillekwark-bowl.webp',
      rotateImage: true,
      mediaBg: 'default',
      ingredients: [
        { productId: 'kwark', amount: '250 g' },
        { productId: 'vanille', amount: '1 tl' }
      ],
      steps: [
        'Schep 250 g magere kwark in een kom.',
        'Roer de vanille aroma erdoor en geniet rustig.'
      ]
    },
    {
      id: 'fase3-tomatensoep',
      phaseId: 'fase-3',
      moment: 'lunch',
      recommended: true,
      title: 'Verse tomatensoep',
      description: 'Rijke tomatensoep met ui en groentebouillon.',
      prepTime: '20 min',
      prepMinutes: 20,
      image: 'assets/images/meal-tomatensoep.webp',
      rotateImage: false,
      mediaBg: 'light',
      ingredients: [
        { productId: 'tomaten', amount: '500 g' },
        { productId: 'ui', amount: '1 stuk' },
        { productId: 'bouillon', amount: '1 blokje' }
      ],
      steps: [
        'Fruit de gesnipperde ui aan in een pan.',
        'Voeg de tomaten en groentebouillon toe en laat 15 minuten pruttelen.',
        'Pureer kort voor een stevige, huisgemaakte tomatensoep.'
      ]
    },
    {
      id: 'fase3-bord',
      phaseId: 'fase-3',
      moment: 'avondeten',
      recommended: true,
      title: 'Geroosterde pompoenschotel',
      description: 'Gewone, voedzame avondmaaltijd met pompoen en ui.',
      prepTime: '25 min',
      prepMinutes: 25,
      image: 'assets/images/phase-3-vast.webp',
      rotateImage: false,
      mediaBg: 'light',
      ingredients: [
        { productId: 'pompoen', amount: '400 g' },
        { productId: 'ui', amount: '1 stuk' },
        { productId: 'tomaten', amount: '250 g' }
      ],
      steps: [
        'Verwarm de oven voor op 200 °C.',
        'Meng de pompoenstukjes, partjes ui en tomaten in een ovenschaal.',
        'Rooster 22 minuten tot de groenten gaar en licht gekaramelliseerd zijn.'
      ]
    },
    {
      id: 'fase3-karnemelk',
      phaseId: 'fase-3',
      moment: 'tussendoor',
      recommended: true,
      title: 'Glas karnemelk',
      description: 'Een fris glas naturel karnemelk.',
      prepTime: '1 min',
      prepMinutes: 1,
      image: 'assets/images/meal-karnemelk.webp',
      rotateImage: false,
      mediaBg: 'default',
      ingredients: [
        { productId: 'karnemelk', amount: '250 ml' }
      ],
      steps: [
        'Schenk een glas gekoelde karnemelk in.'
      ]
    }
  ];

  function getPhaseById(id) {
    return PHASES.find((p) => p.id === id) || PHASES[0];
  }

  function getMomentById(id) {
    return MEAL_MOMENTS.find((m) => m.id === id) || MEAL_MOMENTS[0];
  }

  function getRecipeById(id) {
    return RECIPES.find((r) => r.id === id) || RECIPES[0];
  }

  function getRecipesForPhaseAndMoment(phaseId, momentId) {
    return RECIPES.filter((r) => r.phaseId === phaseId && r.moment === momentId);
  }

  function getRecipesForPhase(phaseId) {
    return RECIPES.filter((r) => r.phaseId === phaseId);
  }

  function getFeaturedRecipe(phaseId, momentId) {
    const matches = getRecipesForPhaseAndMoment(phaseId, momentId);
    return matches.find((r) => r.recommended) || matches[0] || RECIPES[0];
  }

  global.AppData = {
    PHASES,
    MEAL_MOMENTS,
    AISLES,
    PRODUCTS,
    RECIPES,
    getPhaseById,
    getMomentById,
    getRecipeById,
    getRecipesForPhaseAndMoment,
    getRecipesForPhase,
    getFeaturedRecipe
  };
})(window);
