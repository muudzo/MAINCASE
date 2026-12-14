/* Complete Domain Dataset — Experimental Branch: Protein Tiers, Easy Nutrition & Swipe Deck */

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
      dailyTargets: {
        kcal: 1100,
        protein: 60,
        carbs: 120,
        fat: 35
      },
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
      dailyTargets: {
        kcal: 1400,
        protein: 65,
        carbs: 155,
        fat: 45
      },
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
      dailyTargets: {
        kcal: 1800,
        protein: 75,
        carbs: 200,
        fat: 60
      },
      safetyTip:
        'Fase 3 tip: Eet rustig, kauw elke hap goed en stop op tijd zodra je voldoende hebt gehad.'
    }
  ];

  /* Protein-first categorization (replaces Breakfast / Lunch / Dinner / Snack) */
  const PROTEIN_TIERS = [
    {
      id: 'all',
      label: 'Alles',
      shortLabel: 'Alles',
      rangeLabel: 'Alle niveaus',
      badge: 'Alle recepten',
      description: 'Swipe door alle recepten in jouw fase',
      minProtein: 0,
      maxProtein: 999
    },
    {
      id: 'hoog',
      label: 'Hoog eiwit',
      shortLabel: 'Hoog',
      rangeLabel: '11g+ eiwit',
      badge: 'Hoog eiwit',
      description: 'Extra eiwitrijk — helpt bij herstel en spierbehoud',
      minProtein: 11,
      maxProtein: 999
    },
    {
      id: 'gemiddeld',
      label: 'Gemiddeld',
      shortLabel: 'Middel',
      rangeLabel: '7–10g eiwit',
      badge: 'Gemiddeld eiwit',
      description: 'Fijne balans tussen eiwit en rustige energie',
      minProtein: 7,
      maxProtein: 10.99
    },
    {
      id: 'licht',
      label: 'Licht',
      shortLabel: 'Licht',
      rangeLabel: '< 7g eiwit',
      badge: 'Licht eiwit',
      description: 'Lichte groentemaaltijd, mild voor de maag',
      minProtein: 0,
      maxProtein: 6.99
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

  /* Supermarket product mappings with per-100g/ml or per-unit Dutch nutrition values (NEVO / AH / Jumbo) */
  const PRODUCTS = {
    pompoen: {
      id: 'pompoen',
      aisle: 'groenten',
      listName: 'Pompoen',
      culinaryName: 'Flespompoen',
      culinaryImage: 'assets/images/ingredients/ing-pompoen.webp',
      listQty: '300 g',
      nutritionBase: 'per100',
      nutritionPer100: { kcal: 36, protein: 1.2, carbs: 6.5, fat: 0.2 },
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
      nutritionBase: 'per100',
      nutritionPer100: { kcal: 28, protein: 1.4, carbs: 4.6, fat: 0.2 },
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
      nutritionBase: 'per100',
      nutritionPer100: { kcal: 52, protein: 9.2, carbs: 3.5, fat: 0.2 },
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
      nutritionBase: 'per100',
      nutritionPer100: { kcal: 35, protein: 3.4, carbs: 4.2, fat: 0.5 },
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
      nutritionBase: 'per100',
      nutritionPer100: { kcal: 46, protein: 3.5, carbs: 4.7, fat: 1.5 },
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
      nutritionBase: 'perUnit',
      nutritionPerUnit: { kcal: 38, protein: 1.1, carbs: 7.5, fat: 0.1 },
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
      nutritionBase: 'perServing',
      nutritionPerServing: { kcal: 15, protein: 0.5, carbs: 2.0, fat: 0.5 },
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
      nutritionBase: 'perServing',
      nutritionPerServing: { kcal: 0, protein: 0, carbs: 0, fat: 0 },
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
    },
    mango: {
      id: 'mango',
      aisle: 'groenten',
      listName: 'Mango stukjes',
      culinaryName: 'Mango',
      culinaryImage: 'assets/images/ingredients/ing-mango.svg',
      listQty: '80 g',
      nutritionBase: 'per100',
      nutritionPer100: { kcal: 60, protein: 0.8, carbs: 15.0, fat: 0.4 },
      ah: {
        name: 'AH Mangostukjes (diepvries)',
        size: '250 g',
        image: 'assets/images/ingredients/ing-mango.svg'
      },
      jumbo: {
        name: 'Jumbo Mango Stukjes',
        size: '250 g',
        image: 'assets/images/ingredients/ing-mango.svg'
      }
    },
    eiwitpoeder: {
      id: 'eiwitpoeder',
      aisle: 'zuivel',
      listName: 'Whey eiwitpoeder vanille',
      culinaryName: 'Eiwitpoeder vanille',
      culinaryImage: 'assets/images/ingredients/ing-eiwitpoeder.svg',
      listQty: '15 g',
      nutritionBase: 'per100',
      nutritionPer100: { kcal: 380, protein: 80.0, carbs: 6.0, fat: 4.0 },
      ah: {
        name: 'AH Proteïne poeder vanille',
        size: '300 g',
        image: 'assets/images/ingredients/ing-eiwitpoeder.svg'
      },
      jumbo: {
        name: 'Jumbo Whey Proteïne Vanille',
        size: '300 g',
        image: 'assets/images/ingredients/ing-eiwitpoeder.svg'
      }
    },
    zalm: {
      id: 'zalm',
      aisle: 'overig',
      listName: 'Zalmfilet',
      culinaryName: 'Verse zalmfilet',
      culinaryImage: 'assets/images/ingredients/ing-zalm.svg',
      listQty: '100 g',
      nutritionBase: 'per100',
      nutritionPer100: { kcal: 196, protein: 20.5, carbs: 0, fat: 12.6 },
      ah: {
        name: 'AH Verse zalmfilet',
        size: '250 g',
        image: 'assets/images/ingredients/ing-zalm.svg'
      },
      jumbo: {
        name: 'Jumbo Noorse Zalmfilet',
        size: '240 g',
        image: 'assets/images/ingredients/ing-zalm.svg'
      }
    },
    courgette: {
      id: 'courgette',
      aisle: 'groenten',
      listName: 'Courgette',
      culinaryName: 'Courgette',
      culinaryImage: 'assets/images/ingredients/ing-courgette.svg',
      listQty: '150 g',
      nutritionBase: 'per100',
      nutritionPer100: { kcal: 17, protein: 1.2, carbs: 3.1, fat: 0.3 },
      ah: {
        name: 'AH Courgette',
        size: '1 stuk',
        image: 'assets/images/ingredients/ing-courgette.svg'
      },
      jumbo: {
        name: 'Jumbo Groene Courgette',
        size: '1 stuk',
        image: 'assets/images/ingredients/ing-courgette.svg'
      }
    },
    kabeljauw: {
      id: 'kabeljauw',
      aisle: 'overig',
      listName: 'Witte visfilet (kabeljauw/heek)',
      culinaryName: 'Kabeljauwfilet',
      culinaryImage: 'assets/images/ingredients/ing-kabeljauw.svg',
      listQty: '120 g',
      nutritionBase: 'per100',
      nutritionPer100: { kcal: 82, protein: 18.0, carbs: 0, fat: 0.7 },
      ah: {
        name: 'AH Kabeljauwfilet',
        size: '250 g',
        image: 'assets/images/ingredients/ing-kabeljauw.svg'
      },
      jumbo: {
        name: 'Jumbo Kabeljauw Haassjes',
        size: '240 g',
        image: 'assets/images/ingredients/ing-kabeljauw.svg'
      }
    },
    ei: {
      id: 'ei',
      aisle: 'zuivel',
      listName: 'Eieren',
      culinaryName: 'Scharrelei',
      culinaryImage: 'assets/images/ingredients/ing-ei.svg',
      listQty: '2 stuks',
      nutritionBase: 'perUnit',
      nutritionPerUnit: { kcal: 74, protein: 6.5, carbs: 0.4, fat: 5.1 },
      ah: {
        name: 'AH Vrije uitloop eieren M',
        size: '6 stuks',
        image: 'assets/images/ingredients/ing-ei.svg'
      },
      jumbo: {
        name: 'Jumbo Scharreleieren M',
        size: '6 stuks',
        image: 'assets/images/ingredients/ing-ei.svg'
      }
    },
    banaan: {
      id: 'banaan',
      aisle: 'groenten',
      listName: 'Rijpe banaan',
      culinaryName: 'Banaan',
      culinaryImage: 'assets/images/ingredients/ing-banaan.svg',
      listQty: '1 stuk',
      nutritionBase: 'perUnit',
      nutritionPerUnit: { kcal: 96, protein: 1.2, carbs: 23.0, fat: 0.3 },
      ah: {
        name: 'AH Bananen tros',
        size: '5 stuks',
        image: 'assets/images/ingredients/ing-banaan.svg'
      },
      jumbo: {
        name: 'Jumbo Fairtrade Bananen',
        size: '5 stuks',
        image: 'assets/images/ingredients/ing-banaan.svg'
      }
    },
    kikkererwten: {
      id: 'kikkererwten',
      aisle: 'overig',
      listName: 'Kikkererwten (uitgelekt)',
      culinaryName: 'Kikkererwten',
      culinaryImage: 'assets/images/ingredients/ing-kikkererwten.svg',
      listQty: '130 g',
      nutritionBase: 'per100',
      nutritionPer100: { kcal: 120, protein: 6.8, carbs: 16.5, fat: 2.1 },
      ah: {
        name: 'AH Kikkererwten in pot',
        size: '350 g',
        image: 'assets/images/ingredients/ing-kikkererwten.svg'
      },
      jumbo: {
        name: 'Jumbo Kikkererwten',
        size: '400 g',
        image: 'assets/images/ingredients/ing-kikkererwten.svg'
      }
    },
    tonijn: {
      id: 'tonijn',
      aisle: 'overig',
      listName: 'Tonijn op water',
      culinaryName: 'Tonijn op water',
      culinaryImage: 'assets/images/ingredients/ing-tonijn.svg',
      listQty: '100 g',
      nutritionBase: 'per100',
      nutritionPer100: { kcal: 109, protein: 24.5, carbs: 0, fat: 0.9 },
      ah: {
        name: 'AH Tonijnstukken op water',
        size: '160 g',
        image: 'assets/images/ingredients/ing-tonijn.svg'
      },
      jumbo: {
        name: 'Jumbo Tonijn in Water',
        size: '160 g',
        image: 'assets/images/ingredients/ing-tonijn.svg'
      }
    },
    avocado: {
      id: 'avocado',
      aisle: 'groenten',
      listName: 'Avocado (eetrijp)',
      culinaryName: 'Avocado',
      culinaryImage: 'assets/images/ingredients/ing-avocado.svg',
      listQty: '60 g',
      nutritionBase: 'per100',
      nutritionPer100: { kcal: 160, protein: 2.0, carbs: 1.8, fat: 14.7 },
      ah: {
        name: 'AH Eetrijpe avocado',
        size: '1 stuk',
        image: 'assets/images/ingredients/ing-avocado.svg'
      },
      jumbo: {
        name: 'Jumbo Eetrijpe Avocado',
        size: '1 stuk',
        image: 'assets/images/ingredients/ing-avocado.svg'
      }
    }
  };

  /* All recipes organized by protein tier (no breakfast/lunch/dinner split) */
  const RECIPES = [
    /* --- FASE 1: VLOEIBARE VOEDING --- */
    {
      id: 'ifso-mango-smoothie',
      phaseId: 'fase-1',
      proteinTier: 'hoog',
      recommended: true,
      source: 'IFSO Cook Book',
      sourceNote: 'IFSO Cook Book Vol. 4 · Mango Smoothie with Whey Protein',
      title: 'Mango-eiwitsmoothie',
      description: 'Zijdezachte mangosmoothie met kwark en vanille-eiwit.',
      prepTime: '5 min',
      prepMinutes: 5,
      image: 'assets/images/meal-ifso-mango-smoothie.jpg',
      rotateImage: false,
      mediaBg: 'light',
      nutrition: {
        kcal: 204,
        protein: 27,
        carbs: 19,
        fat: 2,
        easyTag: 'Eiwitbooster',
        easyNote: 'IFSO-recept: bijna de helft van je dagelijkse eiwit in één glad glas'
      },
      ingredients: [
        { productId: 'kwark', amount: '150 g', label: 'Magere naturelkwark' },
        { productId: 'mango', amount: '80 g', label: 'Mango stukjes' },
        { productId: 'eiwitpoeder', amount: '15 g', label: 'Eiwitpoeder vanille' },
        { productId: 'melk', amount: '50 ml', label: 'Magere melk' }
      ],
      steps: [
        'Doe 150 g magere kwark, 80 g ontdooide mango en 50 ml melk in de blender.',
        'Voeg 15 g vanille-eiwitpoeder toe en mix 45 seconden tot volledig glad en vloeibaar.',
        'IFSO-tip: Zeef kort als er nog mangovezels in zitten en drink in rustige kleine slokjes.'
      ]
    },
    {
      id: 'ifso-zalm-courgettesoep',
      phaseId: 'fase-1',
      proteinTier: 'hoog',
      recommended: true,
      source: 'IFSO Cook Book',
      sourceNote: 'IFSO Cook Book Vol. 4 · Salmon & Zucchini Cream Soup',
      title: 'Zalm-courgette crèmesoep',
      description: 'Fluweelzachte groentesoep met gepureerde zalm en melk.',
      prepTime: '20 min',
      prepMinutes: 20,
      image: 'assets/images/meal-ifso-zalm-soep.jpg',
      rotateImage: false,
      mediaBg: 'light',
      nutrition: {
        kcal: 245,
        protein: 24,
        carbs: 9,
        fat: 13,
        easyTag: 'Warm & eiwitrijk',
        easyNote: 'IFSO-recept: zachte vissoep vol omega-3 en makkelijk opneembaar eiwit'
      },
      ingredients: [
        { productId: 'zalm', amount: '100 g', label: 'Verse zalmfilet' },
        { productId: 'courgette', amount: '150 g', label: 'Courgette' },
        { productId: 'bouillon', amount: '300 ml', label: 'Groentebouillon' },
        { productId: 'melk', amount: '50 ml', label: 'Magere melk' }
      ],
      steps: [
        'Snijd 150 g geschilde courgette in stukjes en kook 10 minuten zacht in 300 ml groentebouillon.',
        'Voeg 100 g zalmfilet (zonder vel of graat) toe en pocheer 6 minuten zachtjes gaar.',
        'Schenk 50 ml melk erbij en pureer met een staafmixer tot een 100% gladde crèmesoep.'
      ]
    },
    {
      id: 'drinkyoghurt',
      phaseId: 'fase-1',
      proteinTier: 'hoog',
      recommended: true,
      title: 'Naturel drinkyoghurt',
      description: 'Zachte, licht verdunde yoghurt boordevol eiwit.',
      prepTime: '2 min',
      prepMinutes: 2,
      image: 'assets/images/meal-drinkyoghurt.webp',
      rotateImage: false,
      mediaBg: 'light',
      nutrition: {
        kcal: 147,
        protein: 19,
        carbs: 12,
        fat: 3,
        easyTag: 'Eiwitbooster',
        easyNote: 'Veel eiwit in een klein, zacht glas'
      },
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
      id: 'vanillekwark',
      phaseId: 'fase-1',
      proteinTier: 'hoog',
      recommended: true,
      title: 'Vloeibare vanillekwark',
      description: 'Gladde kwark met melk en zachte vanille.',
      prepTime: '5 min',
      prepMinutes: 5,
      image: 'assets/images/meal-vanillekwark.webp',
      bowlImage: 'assets/images/meal-vanillekwark-bowl.webp',
      rotateImage: true,
      mediaBg: 'default',
      nutrition: {
        kcal: 75,
        protein: 11,
        carbs: 6,
        fat: 1,
        easyTag: 'Licht & eiwitrijk',
        easyNote: 'Weinig calorieën, toch veel bouwstoffen'
      },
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
      id: 'havermoutpap',
      phaseId: 'fase-1',
      proteinTier: 'gemiddeld',
      recommended: false,
      title: 'Vloeibare havermoutpap',
      description: 'Zachte, fijngepureerde pap met een vleugje vanille.',
      prepTime: '10 min',
      prepMinutes: 10,
      image: 'assets/images/meal-havermoutpap.webp',
      rotateImage: false,
      containThumb: true,
      mediaBg: 'light',
      nutrition: {
        kcal: 165,
        protein: 10,
        carbs: 22,
        fat: 4,
        easyTag: 'Rustige energie',
        easyNote: 'Warme kom met zachte vezels en eiwit'
      },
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
    {
      id: 'karnemelk',
      phaseId: 'fase-1',
      proteinTier: 'gemiddeld',
      recommended: true,
      title: 'Glas karnemelk',
      description: 'Een fris, eiwitrijk glas naturel karnemelk.',
      prepTime: '1 min',
      prepMinutes: 1,
      image: 'assets/images/meal-karnemelk.webp',
      rotateImage: false,
      mediaBg: 'default',
      nutrition: {
        kcal: 88,
        protein: 9,
        carbs: 11,
        fat: 1,
        easyTag: 'Fris & licht',
        easyNote: 'Snel extra eiwit zonder te koken'
      },
      ingredients: [{ productId: 'karnemelk', amount: '250 ml' }],
      steps: [
        'Schud het pak karnemelk kort voor gebruik.',
        'Schenk 250 ml gekoelde karnemelk in een glas.',
        'Drink rustig in kleine slokjes.'
      ]
    },
    {
      id: 'pompoensoep',
      phaseId: 'fase-1',
      proteinTier: 'gemiddeld',
      recommended: true,
      title: 'Romige pompoensoep',
      description: 'Een zachte, gladde soep met pompoen en melk.',
      prepTime: '25 min',
      prepMinutes: 25,
      image: 'assets/images/meal-pompoensoep.webp',
      rotateImage: false,
      mediaBg: 'warm',
      nutrition: {
        kcal: 207,
        protein: 8,
        carbs: 34,
        fat: 3,
        easyTag: 'Warm & voedzaam',
        easyNote: 'Romige groentesoep met extra eiwit uit melk'
      },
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
    {
      id: 'tomatensoep',
      phaseId: 'fase-1',
      proteinTier: 'licht',
      recommended: true,
      title: 'Gladde tomatensoep',
      description: 'Een zachte, gladde tomatensoep zonder stukjes.',
      prepTime: '20 min',
      prepMinutes: 20,
      image: 'assets/images/meal-tomatensoep.webp',
      rotateImage: false,
      mediaBg: 'light',
      nutrition: {
        kcal: 127,
        protein: 6,
        carbs: 20,
        fat: 1,
        easyTag: 'Lichte groente',
        easyNote: 'Mild voor de maag — combineer met zuivel voor extra eiwit'
      },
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

    /* --- FASE 2: ZACHTE VOEDING --- */
    {
      id: 'ifso-mini-vispastei',
      phaseId: 'fase-2',
      proteinTier: 'hoog',
      recommended: true,
      source: 'IFSO Cook Book',
      sourceNote: 'IFSO Cook Book · Mini Fish Pie',
      title: 'Mini vispasteitje met kruiden',
      description: 'Zacht oventorentje van witte vis, ei, kwark en courgette.',
      prepTime: '25 min',
      prepMinutes: 25,
      image: 'assets/images/meal-ifso-vispastei.jpg',
      rotateImage: false,
      mediaBg: 'light',
      nutrition: {
        kcal: 207,
        protein: 32,
        carbs: 4,
        fat: 6,
        easyTag: 'Top eiwitkeuze',
        easyNote: 'IFSO-recept: 32 g hoogwaardig eiwit en zacht te prakken met een vork'
      },
      ingredients: [
        { productId: 'kabeljauw', amount: '120 g', label: 'Kabeljauwfilet' },
        { productId: 'ei', amount: '1 stuk', label: 'Scharrelei' },
        { productId: 'kwark', amount: '40 g', label: 'Magere naturelkwark' },
        { productId: 'courgette', amount: '80 g', label: 'Courgette' }
      ],
      steps: [
        'Verwarm de oven voor op 180 °C (350 °F) en kook de courgette en kabeljauw 6 minuten zacht.',
        'Prak de vis en courgette fijn met 40 g kwark en 1 losgeklopt ei tot een smeuïg mengsel.',
        'Schep in een klein ovenschaaltje en bak 15 minuten tot zacht gestold en licht goudbruin.'
      ]
    },
    {
      id: 'ifso-bananenpannenkoek',
      phaseId: 'fase-2',
      proteinTier: 'hoog',
      recommended: true,
      source: 'IFSO Cook Book',
      sourceNote: 'IFSO Cook Book · Flourless High-Protein Banana Pancakes',
      title: 'Bananen-eiwitpannenkoekjes',
      description: 'Luchtige, zachte pannenkoekjes zonder bloem met kwark.',
      prepTime: '10 min',
      prepMinutes: 10,
      image: 'assets/images/meal-ifso-bananenpannenkoek.jpg',
      rotateImage: false,
      mediaBg: 'light',
      nutrition: {
        kcal: 275,
        protein: 20,
        carbs: 26,
        fat: 10,
        easyTag: 'Zacht zonder bloem',
        easyNote: 'IFSO-recept: natuurlijk zoet door banaan, boordevol eiwit uit ei en kwark'
      },
      ingredients: [
        { productId: 'banaan', amount: '1 stuk', label: 'Rijpe banaan' },
        { productId: 'ei', amount: '2 stuks', label: 'Scharrelei' },
        { productId: 'kwark', amount: '60 g', label: 'Magere naturelkwark' }
      ],
      steps: [
        'Prak 1 rijpe banaan helemaal glad met een vork en klop er 2 eieren doorheen.',
        'Bak op laag vuur 3 kleine, zachte pannenkoekjes (ca. 2 minuten per kant).',
        'Serveer lauwwarm met een lepeltje magere kwark — makkelijk te kauwen zonder zwaar gevoel.'
      ]
    },
    {
      id: 'fase2-kwark',
      phaseId: 'fase-2',
      proteinTier: 'hoog',
      recommended: true,
      title: 'Zachte vanillekwark',
      description: 'Romige magere kwark met vanille aroma.',
      prepTime: '5 min',
      prepMinutes: 5,
      image: 'assets/images/meal-vanillekwark.webp',
      bowlImage: 'assets/images/meal-vanillekwark-bowl.webp',
      rotateImage: true,
      mediaBg: 'default',
      nutrition: {
        kcal: 104,
        protein: 18,
        carbs: 7,
        fat: 1,
        easyTag: 'Eiwitbooster',
        easyNote: 'Bijna een derde van je dagelijkse eiwit in één schaaltje'
      },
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
      id: 'fase2-kwarkshake',
      phaseId: 'fase-2',
      proteinTier: 'hoog',
      recommended: true,
      title: 'Romige kwark-melkkom',
      description: 'Extra romige, licht verdunde kwark boordevol eiwit.',
      prepTime: '3 min',
      prepMinutes: 3,
      image: 'assets/images/meal-drinkyoghurt.webp',
      rotateImage: false,
      mediaBg: 'light',
      nutrition: {
        kcal: 124,
        protein: 17,
        carbs: 10,
        fat: 2,
        easyTag: 'Zacht & eiwitrijk',
        easyNote: 'Makkelijk weg te lepelen met hoog eiwitgehalte'
      },
      ingredients: [
        { productId: 'kwark', amount: '150 g' },
        { productId: 'melk', amount: '100 ml' },
        { productId: 'vanille', amount: '2 druppels' }
      ],
      steps: [
        'Meng 150 g magere kwark met 100 ml halfvolle melk in een kom.',
        'Voeg 2 druppels vanillearoma toe en roer glad.',
        'Eet rustig met een kleine lepel.'
      ]
    },
    {
      id: 'fase2-havermout',
      phaseId: 'fase-2',
      proteinTier: 'gemiddeld',
      recommended: false,
      title: 'Zachte vanille-havermout',
      description: 'Warm gekookte, extra zachte pap met melk.',
      prepTime: '10 min',
      prepMinutes: 10,
      image: 'assets/images/meal-havermoutpap.webp',
      rotateImage: false,
      containThumb: true,
      mediaBg: 'light',
      nutrition: {
        kcal: 175,
        protein: 10,
        carbs: 24,
        fat: 4,
        easyTag: 'Rustige energie',
        easyNote: 'Zachte warmte en langzame koolhydraten'
      },
      ingredients: [
        { productId: 'melk', amount: '250 ml' },
        { productId: 'vanille', amount: '1/2 tl' }
      ],
      steps: [
        'Verwarm 250 ml melk rustig in een pan.',
        'Kook fijne havermout 6 minuten zacht tot een smeuïge pap.',
        'Roer een vleugje vanille erdoor en laat iets afkoelen.'
      ]
    },
    {
      id: 'fase2-karnemelk',
      phaseId: 'fase-2',
      proteinTier: 'gemiddeld',
      recommended: true,
      title: 'Glas karnemelk',
      description: 'Een fris eiwitrijk glas tussendoor of bij de maaltijd.',
      prepTime: '1 min',
      prepMinutes: 1,
      image: 'assets/images/meal-karnemelk.webp',
      rotateImage: false,
      mediaBg: 'default',
      nutrition: {
        kcal: 88,
        protein: 9,
        carbs: 11,
        fat: 1,
        easyTag: 'Fris & licht',
        easyNote: 'Snel 9 g eiwit zonder moeite'
      },
      ingredients: [{ productId: 'karnemelk', amount: '250 ml' }],
      steps: ['Schenk een gekoeld glas karnemelk in en drink rustig op.']
    },
    {
      id: 'fase2-puree',
      phaseId: 'fase-2',
      proteinTier: 'gemiddeld',
      recommended: true,
      title: 'Zachte pompoenpuree',
      description: 'Geprakte pompoen met een scheutje melk en bouillon.',
      prepTime: '25 min',
      prepMinutes: 25,
      image: 'assets/images/phase-2-zacht.webp',
      rotateImage: false,
      mediaBg: 'light',
      nutrition: {
        kcal: 194,
        protein: 8,
        carbs: 32,
        fat: 2,
        easyTag: 'Zachte groente',
        easyNote: 'Smeuïge puree, makkelijk te prakken met een vork'
      },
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
      id: 'fase2-tomatensoep',
      phaseId: 'fase-2',
      proteinTier: 'licht',
      recommended: true,
      title: 'Zachte tomaten-groentesoep',
      description: 'Licht gebonden tomatensoep met zachte groenten.',
      prepTime: '20 min',
      prepMinutes: 20,
      image: 'assets/images/meal-tomatensoep.webp',
      rotateImage: false,
      mediaBg: 'light',
      nutrition: {
        kcal: 193,
        protein: 6,
        carbs: 32,
        fat: 2,
        easyTag: 'Lichte groente',
        easyNote: 'Rijk aan groenten, licht op de maag'
      },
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

    /* --- FASE 3: VASTE VOEDING --- */
    {
      id: 'ifso-tonijn-timbale',
      phaseId: 'fase-3',
      proteinTier: 'hoog',
      recommended: true,
      source: 'IFSO Cook Book',
      sourceNote: 'IFSO Cook Book · Tuna & Avocado Timbale',
      title: 'Tonijn & avocado timbale',
      description: 'Fris torentje van tonijn, romige avocado en tomaat.',
      prepTime: '10 min',
      prepMinutes: 10,
      image: 'assets/images/meal-ifso-tonijn-timbale.jpg',
      rotateImage: false,
      mediaBg: 'light',
      nutrition: {
        kcal: 243,
        protein: 30,
        carbs: 6,
        fat: 10,
        easyTag: 'IFSO Favoriet',
        easyNote: 'IFSO-recept: 30 g eiwit met gezonde vetten uit avocado zonder te koken'
      },
      ingredients: [
        { productId: 'tonijn', amount: '100 g', label: 'Tonijn op water' },
        { productId: 'avocado', amount: '60 g', label: 'Avocado' },
        { productId: 'tomaten', amount: '80 g', label: 'Verse tomaten' },
        { productId: 'kwark', amount: '30 g', label: 'Magere naturelkwark' }
      ],
      steps: [
        'Laat 100 g tonijn op water goed uitlekken en snijd 60 g avocado en 80 g tomaat in fijne blokjes.',
        'Bouw in een klein kommetje of ring laagjes van avocado, tonijn en tomaat.',
        'Keer voorzichtig om op een bord en maak af met een lepel frisse magere kwark.'
      ]
    },
    {
      id: 'ifso-marokkaanse-stoof',
      phaseId: 'fase-3',
      proteinTier: 'hoog',
      recommended: true,
      source: 'IFSO Cook Book',
      sourceNote: 'IFSO Cook Book · Moroccan-Inspired Chickpea Stew (Cleveland Clinic)',
      title: 'Marokkaanse kikkererwtenstoof',
      description: 'Kruidige éénpansstoof met kikkererwten, pompoen en tomaat.',
      prepTime: '25 min',
      prepMinutes: 25,
      image: 'assets/images/meal-ifso-marokkaanse-stoof.jpg',
      rotateImage: false,
      mediaBg: 'warm',
      nutrition: {
        kcal: 304,
        protein: 15,
        carbs: 48,
        fat: 4,
        easyTag: 'Plantaardig eiwit',
        easyNote: 'IFSO-recept: rijk aan vezels en plantaardig eiwit met warme kruiden'
      },
      ingredients: [
        { productId: 'kikkererwten', amount: '130 g', label: 'Kikkererwten' },
        { productId: 'tomaten', amount: '200 ml', label: 'Tomatenpassata' },
        { productId: 'pompoen', amount: '150 g', label: 'Flespompoen' },
        { productId: 'ui', amount: '1 stuk', label: 'Gele ui' }
      ],
      steps: [
        'Fruit 1 gesnipperde ui 3 minuten aan in een pan met een snufje komijn en kaneel.',
        'Voeg 150 g pompoenblokjes, 130 g afgespoelde kikkererwten en 200 ml tomatenpassata toe.',
        'Laat 18 minuten zachtjes sudderen tot de pompoen heerlijk zacht is en serveer warm.'
      ]
    },
    {
      id: 'fase3-kwark',
      phaseId: 'fase-3',
      proteinTier: 'hoog',
      recommended: true,
      title: 'Eiwitrijke vanillekwark',
      description: 'Stevige magere kwark met vanille voor veel eiwit.',
      prepTime: '5 min',
      prepMinutes: 5,
      image: 'assets/images/meal-vanillekwark.webp',
      bowlImage: 'assets/images/meal-vanillekwark-bowl.webp',
      rotateImage: true,
      mediaBg: 'default',
      nutrition: {
        kcal: 130,
        protein: 23,
        carbs: 9,
        fat: 1,
        easyTag: 'Top eiwitkeuze',
        easyNote: '23 g eiwit in één kom — laag in vet'
      },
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
      id: 'fase3-kwark-romig',
      phaseId: 'fase-3',
      proteinTier: 'hoog',
      recommended: true,
      title: 'Stevige eiwitkom',
      description: 'Volle kom kwark met een scheutje melk en vanille.',
      prepTime: '3 min',
      prepMinutes: 3,
      image: 'assets/images/meal-drinkyoghurt.webp',
      rotateImage: false,
      mediaBg: 'light',
      nutrition: {
        kcal: 150,
        protein: 22,
        carbs: 12,
        fat: 2,
        easyTag: 'Eiwitbooster',
        easyNote: 'Verzadigend en direct bijna 30% van je dagdoel'
      },
      ingredients: [
        { productId: 'kwark', amount: '200 g' },
        { productId: 'melk', amount: '100 ml' },
        { productId: 'vanille', amount: '1 tl' }
      ],
      steps: [
        'Schep 200 g magere kwark in een kom.',
        'Roer 100 ml melk en 1 tl vanille erdoor voor een romige structuur.',
        'Eet rustig en kauw goed.'
      ]
    },
    {
      id: 'fase3-havermout',
      phaseId: 'fase-3',
      proteinTier: 'gemiddeld',
      recommended: false,
      title: 'Warme havermoutkom',
      description: 'Voedzame, stevige havermout bereid met melk.',
      prepTime: '10 min',
      prepMinutes: 10,
      image: 'assets/images/meal-havermoutpap.webp',
      rotateImage: false,
      containThumb: true,
      mediaBg: 'light',
      nutrition: {
        kcal: 195,
        protein: 10,
        carbs: 28,
        fat: 4,
        easyTag: 'Goede balans',
        easyNote: 'Langdurige energie met vezels en zuiveleiwit'
      },
      ingredients: [
        { productId: 'melk', amount: '250 ml' },
        { productId: 'vanille', amount: '1/2 tl' }
      ],
      steps: [
        'Verwarm 250 ml halfvolle melk in een steelpan.',
        'Kook havermout 5 minuten mee tot een stevige, warme kom.',
        'Breng op smaak met een vleugje vanille.'
      ]
    },
    {
      id: 'fase3-karnemelk',
      phaseId: 'fase-3',
      proteinTier: 'gemiddeld',
      recommended: true,
      title: 'Glas karnemelk',
      description: 'Een fris glas naturel karnemelk voor extra eiwit.',
      prepTime: '1 min',
      prepMinutes: 1,
      image: 'assets/images/meal-karnemelk.webp',
      rotateImage: false,
      mediaBg: 'default',
      nutrition: {
        kcal: 88,
        protein: 9,
        carbs: 11,
        fat: 1,
        easyTag: 'Fris & licht',
        easyNote: 'Makkelijke manier om je eiwit aan te vullen'
      },
      ingredients: [{ productId: 'karnemelk', amount: '250 ml' }],
      steps: ['Schenk een glas gekoelde karnemelk in.']
    },
    {
      id: 'fase3-bord',
      phaseId: 'fase-3',
      proteinTier: 'gemiddeld',
      recommended: true,
      title: 'Geroosterde pompoenschotel',
      description: 'Gewone, voedzame ovenschotel met pompoen, ui en tomaat.',
      prepTime: '25 min',
      prepMinutes: 25,
      image: 'assets/images/phase-3-vast.webp',
      rotateImage: false,
      mediaBg: 'light',
      nutrition: {
        kcal: 252,
        protein: 9,
        carbs: 45,
        fat: 2,
        easyTag: 'Kleurrijke groente',
        easyNote: 'Vullend bord met weinig vet en veel groenten'
      },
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
      id: 'fase3-tomatensoep',
      phaseId: 'fase-3',
      proteinTier: 'licht',
      recommended: true,
      title: 'Verse tomatensoep',
      description: 'Rijke tomatensoep met ui en groentebouillon.',
      prepTime: '20 min',
      prepMinutes: 20,
      image: 'assets/images/meal-tomatensoep.webp',
      rotateImage: false,
      mediaBg: 'light',
      nutrition: {
        kcal: 193,
        protein: 6,
        carbs: 32,
        fat: 2,
        easyTag: 'Lichte groente',
        easyNote: 'Lichte, warme groentesoep zonder zwaar gevoel'
      },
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
    }
  ];

  function getPhaseById(id) {
    return PHASES.find((p) => p.id === id) || PHASES[0];
  }

  function getProteinTierById(id) {
    return PROTEIN_TIERS.find((t) => t.id === id) || PROTEIN_TIERS[0];
  }

  function getRecipeById(id) {
    return RECIPES.find((r) => r.id === id) || RECIPES[0];
  }

  function getRecipesForPhase(phaseId) {
    return RECIPES.filter((r) => r.phaseId === phaseId);
  }

  function getRecipesForPhaseAndProtein(phaseId, tierId) {
    const phaseRecipes = getRecipesForPhase(phaseId);
    if (!tierId || tierId === 'all') {
      return phaseRecipes.slice().sort((a, b) => (b.nutrition.protein || 0) - (a.nutrition.protein || 0));
    }
    return phaseRecipes
      .filter((r) => r.proteinTier === tierId)
      .sort((a, b) => (b.nutrition.protein || 0) - (a.nutrition.protein || 0));
  }

  function getFeaturedRecipe(phaseId, tierId) {
    const matches = getRecipesForPhaseAndProtein(phaseId, tierId || 'all');
    return matches[0] || getRecipesForPhase(phaseId)[0] || RECIPES[0];
  }

  /* Zero-friction ingredient nutrition calculation (eliminates manual per-100g label math) */
  function getIngredientNutrition(productId, amountStr) {
    const product = PRODUCTS[productId];
    if (!product) return { kcal: 0, protein: 0, carbs: 0, fat: 0 };

    if (product.nutritionBase === 'perServing' && product.nutritionPerServing) {
      return {
        kcal: Math.round(product.nutritionPerServing.kcal),
        protein: Math.round(product.nutritionPerServing.protein),
        carbs: Math.round(product.nutritionPerServing.carbs),
        fat: Math.round(product.nutritionPerServing.fat)
      };
    }

    const raw = String(amountStr || product.listQty || '').trim();
    const match = raw.match(/^(\d+(?:[.,]\d+)?)/);
    const qty = match ? parseFloat(match[1].replace(',', '.')) : 1;

    if (product.nutritionBase === 'perUnit' && product.nutritionPerUnit) {
      const base = product.nutritionPerUnit;
      return {
        kcal: Math.round(base.kcal * qty),
        protein: Math.round(base.protein * qty),
        carbs: Math.round(base.carbs * qty),
        fat: Math.round(base.fat * qty)
      };
    }

    if (product.nutritionPer100) {
      const factor = qty / 100;
      const base = product.nutritionPer100;
      return {
        kcal: Math.round(base.kcal * factor),
        protein: Math.round(base.protein * factor),
        carbs: Math.round(base.carbs * factor),
        fat: Math.round(base.fat * factor)
      };
    }

    return { kcal: 0, protein: 0, carbs: 0, fat: 0 };
  }

  /* Computes percentage shares of calories from Protein / Carbs / Fat for a visual bar */
  function getMacroBarShares(nutrition) {
    const pCal = (nutrition.protein || 0) * 4;
    const cCal = (nutrition.carbs || 0) * 4;
    const fCal = (nutrition.fat || 0) * 9;
    const total = pCal + cCal + fCal;
    if (total <= 0) {
      return { proteinPct: 34, carbsPct: 33, fatPct: 33 };
    }
    const proteinPct = Math.round((pCal / total) * 100);
    const carbsPct = Math.round((cCal / total) * 100);
    const fatPct = Math.max(0, 100 - proteinPct - carbsPct);
    return { proteinPct, carbsPct, fatPct };
  }

  /* Easy plain-Dutch insight for a single recipe against the user's phase target */
  function getRecipeEasyInsight(recipe, phaseId) {
    const phase = getPhaseById(phaseId || recipe.phaseId);
    const targets = phase.dailyTargets || { kcal: 1400, protein: 65 };
    const n = recipe.nutrition || { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    const proteinGoalPct = Math.min(100, Math.round((n.protein / targets.protein) * 100));
    const kcalGoalPct = Math.min(100, Math.round((n.kcal / targets.kcal) * 100));
    const energyLevel = n.kcal < 110 ? 'Heel licht' : n.kcal < 180 ? 'Licht' : 'Voedzaam';

    return {
      proteinGoalPct,
      kcalGoalPct,
      energyLevel,
      shares: getMacroBarShares(n),
      plainSentence: `Vult ${proteinGoalPct}% van je dagdoel eiwit`,
      easyTag: n.easyTag || getProteinTierById(recipe.proteinTier).badge,
      easyNote: n.easyNote || ''
    };
  }

  /* Auto-calculates total daily nutrition from all meals on the shopping/meal list */
  function calculateDayNutrition(mealIds, phaseId, customProteinGoal) {
    const phase = getPhaseById(phaseId);
    const defaults = phase.dailyTargets || { kcal: 1400, protein: 65, carbs: 155, fat: 45 };
    const targetProtein = Number(customProteinGoal) > 0 ? Number(customProteinGoal) : defaults.protein;
    const targetKcal = defaults.kcal;

    const totals = { kcal: 0, protein: 0, carbs: 0, fat: 0 };
    (mealIds || []).forEach((id) => {
      const recipe = RECIPES.find((r) => r.id === id);
      if (!recipe || !recipe.nutrition) return;
      totals.kcal += recipe.nutrition.kcal || 0;
      totals.protein += recipe.nutrition.protein || 0;
      totals.carbs += recipe.nutrition.carbs || 0;
      totals.fat += recipe.nutrition.fat || 0;
    });

    const proteinPct = Math.round((totals.protein / targetProtein) * 100);
    const kcalPct = Math.round((totals.kcal / targetKcal) * 100);
    const remainingProtein = Math.max(0, targetProtein - totals.protein);
    const remainingKcal = Math.max(0, targetKcal - totals.kcal);

    let easyMessage = '';
    let statusTone = 'neutral';
    if (!mealIds || mealIds.length === 0) {
      easyMessage = 'Swipe recepten naar rechts — wij tellen je eiwit en calorieën automatisch op.';
    } else if (remainingProtein <= 0) {
      easyMessage = `Top! Je eiwitdoel van ${targetProtein} g is vandaag bereikt.`;
      statusTone = 'success';
    } else if (remainingProtein <= 15) {
      easyMessage = `Bijna op doel! Nog maar ${remainingProtein} g eiwit nodig vandaag.`;
      statusTone = 'close';
    } else {
      easyMessage = `Nog ${remainingProtein} g eiwit tot je dagdoel. Tip: kies een Hoog eiwit recept.`;
      statusTone = 'progress';
    }

    return {
      kcal: Math.round(totals.kcal),
      protein: Math.round(totals.protein),
      carbs: Math.round(totals.carbs),
      fat: Math.round(totals.fat),
      targetKcal,
      targetProtein,
      targetCarbs: defaults.carbs,
      targetFat: defaults.fat,
      proteinPct,
      kcalPct,
      remainingProtein,
      remainingKcal,
      shares: getMacroBarShares(totals),
      easyMessage,
      statusTone
    };
  }

  global.AppData = {
    PHASES,
    PROTEIN_TIERS,
    AISLES,
    PRODUCTS,
    RECIPES,
    getPhaseById,
    getProteinTierById,
    getRecipeById,
    getRecipesForPhase,
    getRecipesForPhaseAndProtein,
    getFeaturedRecipe,
    getIngredientNutrition,
    getMacroBarShares,
    getRecipeEasyInsight,
    calculateDayNutrition
  };
})(window);
