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
      culinaryImage: 'assets/images/ingredients/ing-ui.webp',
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
    },
    havermout: {
      id: 'havermout',
      aisle: 'overig',
      listName: 'Fijne havermout',
      culinaryName: 'Fijne havermout',
      culinaryImage: 'assets/images/ingredients/ing-havermout.webp',
      listQty: '30 g',
      ah: {
        name: 'AH Havermout fijn',
        size: '500 g',
        image: 'assets/images/ingredients/ing-havermout.webp'
      },
      jumbo: {
        name: 'Jumbo Havermout Fijn',
        size: '500 g',
        image: 'assets/images/ingredients/ing-havermout.webp'
      }
    },
    yoghurt: {
      id: 'yoghurt',
      aisle: 'zuivel',
      listName: 'Magere yoghurt',
      culinaryName: 'Magere yoghurt',
      culinaryImage: 'assets/images/ingredients/ing-yoghurt.webp',
      listQty: '150 ml',
      ah: {
        name: 'AH Magere yoghurt',
        size: '1 L',
        image: 'assets/images/ingredients/ing-yoghurt.webp'
      },
      jumbo: {
        name: 'Jumbo Magere Yoghurt',
        size: '1 L',
        image: 'assets/images/ingredients/ing-yoghurt.webp'
      }
    },
    aardappel: {
      id: 'aardappel',
      aisle: 'groenten',
      listName: 'Kruimige aardappelen',
      culinaryName: 'Aardappelen',
      culinaryImage: 'assets/images/ingredients/ing-aardappel.webp',
      listQty: '200 g',
      ah: {
        name: 'AH Kruimige aardappelen',
        size: '1 kg',
        image: 'assets/images/ingredients/ing-aardappel.webp'
      },
      jumbo: {
        name: 'Jumbo Kruimige Aardappelen',
        size: '1 kg',
        image: 'assets/images/ingredients/ing-aardappel.webp'
      }
    },
    ei: {
      id: 'ei',
      aisle: 'zuivel',
      listName: 'Eieren',
      culinaryName: 'Eieren',
      culinaryImage: 'assets/images/ingredients/ing-ei.webp',
      listQty: '2 stuks',
      ah: {
        name: 'AH Vrije uitloop eieren M',
        size: '6 stuks',
        image: 'assets/images/ingredients/ing-ei.webp'
      },
      jumbo: {
        name: 'Jumbo Vrije Uitloop Eieren M',
        size: '6 stuks',
        image: 'assets/images/ingredients/ing-ei.webp'
      }
    },
    komkommer: {
      id: 'komkommer',
      aisle: 'groenten',
      listName: 'Komkommer',
      culinaryName: 'Komkommer',
      culinaryImage: 'assets/images/ingredients/ing-komkommer.webp',
      listQty: '80 g',
      ah: {
        name: 'AH Komkommer',
        size: '1 stuk',
        image: 'assets/images/ingredients/ing-komkommer.webp'
      },
      jumbo: {
        name: 'Jumbo Komkommer',
        size: '1 stuk',
        image: 'assets/images/ingredients/ing-komkommer.webp'
      }
    },
    kipfilet: {
      id: 'kipfilet',
      aisle: 'overig',
      listName: 'Kipfilet',
      culinaryName: 'Kipfilet',
      culinaryImage: 'assets/images/ingredients/ing-kipfilet.webp',
      listQty: '150 g',
      ah: {
        name: 'AH Kipfilet',
        size: '300 g',
        image: 'assets/images/ingredients/ing-kipfilet.webp'
      },
      jumbo: {
        name: 'Jumbo Kipfilet',
        size: '300 g',
        image: 'assets/images/ingredients/ing-kipfilet.webp'
      }
    },
    rijst: {
      id: 'rijst',
      aisle: 'overig',
      listName: 'Zilvervliesrijst',
      culinaryName: 'Zilvervliesrijst',
      culinaryImage: 'assets/images/ingredients/ing-rijst.webp',
      listQty: '75 g',
      ah: {
        name: 'AH Zilvervliesrijst',
        size: '400 g',
        image: 'assets/images/ingredients/ing-rijst.webp'
      },
      jumbo: {
        name: 'Jumbo Zilvervliesrijst',
        size: '400 g',
        image: 'assets/images/ingredients/ing-rijst.webp'
      }
    },
    broccoli: {
      id: 'broccoli',
      aisle: 'groenten',
      listName: 'Broccoli',
      culinaryName: 'Broccoli',
      culinaryImage: 'assets/images/ingredients/ing-broccoli.webp',
      listQty: '120 g',
      ah: {
        name: 'AH Broccoli',
        size: '500 g',
        image: 'assets/images/ingredients/ing-broccoli.webp'
      },
      jumbo: {
        name: 'Jumbo Broccoli',
        size: '500 g',
        image: 'assets/images/ingredients/ing-broccoli.webp'
      }
    },
    wortel: {
      id: 'wortel',
      aisle: 'groenten',
      listName: 'Wortel',
      culinaryName: 'Wortel',
      culinaryImage: 'assets/images/ingredients/ing-wortel.webp',
      listQty: '100 g',
      ah: {
        name: 'AH Waspeen',
        size: '500 g',
        image: 'assets/images/ingredients/ing-wortel.webp'
      },
      jumbo: {
        name: 'Jumbo Waspeen',
        size: '500 g',
        image: 'assets/images/ingredients/ing-wortel.webp'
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
      ]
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
        { productId: 'yoghurt', amount: '150 ml' },
        { productId: 'melk', amount: '50 ml' }
      ],
      steps: [
        'Schenk 150 ml magere yoghurt samen met 50 ml magere melk in een maatbeker.',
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
        { productId: 'havermout', amount: '30 g' },
        { productId: 'melk', amount: '250 ml' },
        { productId: 'vanille', amount: '1/2 tl' }
      ],
      steps: [
        'Verwarm 250 ml magere melk zachtjes in een steelpan.',
        'Roer 30 g fijne havermout erdoor en kook 5 minuten zachtjes tot alles heel zacht is.',
        'Pureer met een staafmixer tot helemaal glad en roer 1/2 tl vanillearoma erdoor.',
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
      title: 'Aardappelpuree met roerei',
      description: 'Zachte aardappelpuree met luchtig roerei en komkommer.',
      prepTime: '20 min',
      prepMinutes: 20,
      image: 'assets/images/phase-2-zacht.webp',
      rotateImage: false,
      mediaBg: 'light',
      ingredients: [
        { productId: 'aardappel', amount: '200 g' },
        { productId: 'ei', amount: '2 stuks' },
        { productId: 'komkommer', amount: '80 g' },
        { productId: 'melk', amount: '50 ml' }
      ],
      steps: [
        'Schil 200 g kruimige aardappelen, kook ze in 15 minuten gaar en giet af.',
        'Stamp de aardappelen fijn met 50 ml warme magere melk tot een smeuïge puree.',
        'Klop 2 eieren los en bak op laag vuur al roerend tot een zacht, luchtig roerei.',
        'Serveer met 80 g heel dun gesneden komkommer (zonder schil) en eet rustig.'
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
      title: 'Kipfilet met rijst & groenten',
      description: 'Gegrilde kipfilet met zilvervliesrijst, broccoli en wortel.',
      prepTime: '25 min',
      prepMinutes: 25,
      image: 'assets/images/phase-3-vast.webp',
      rotateImage: false,
      mediaBg: 'light',
      ingredients: [
        { productId: 'kipfilet', amount: '150 g' },
        { productId: 'rijst', amount: '75 g' },
        { productId: 'broccoli', amount: '120 g' },
        { productId: 'wortel', amount: '100 g' }
      ],
      steps: [
        'Kook 75 g zilvervliesrijst volgens de verpakking gaar.',
        'Snijd 120 g broccoli in roosjes en 100 g wortel in plakjes; stoom of kook ze in 8 minuten beetgaar.',
        'Gril of bak 150 g gekruide kipfilet goudbruin en gaar, en snijd in reepjes.',
        'Verdeel kipfilet, rijst en groenten over het bord en eet rustig.'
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
