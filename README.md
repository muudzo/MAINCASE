# MAINCASE — Exploding Plate Prototype

Interactive mobile web prototype built with plain **HTML, CSS, and Vanilla JavaScript** (zero build step, zero dependencies) from the `exploding-plate-prototype` (Version 2) Figma design.

## Features

- **Welkom terug & Voedingsfase selectie**
  - Confirm your active nutrition phase or switch between **Fase 1 (Vloeibare voeding)**, **Fase 2 (Zachte voeding)**, and **Fase 3 (Vaste voeding)**.
  - Persists selected phase, meal list, supermarket preference, and cooking progress in `localStorage`.
- **Maaltijden ("Wat zou je willen eten?")**
  - Interactive meal moment tabs (**Ontbijt**, **Lunch**, **Avondeten**, **Tussendoor**) with phase-tailored meal suggestions.
  - Browse alternatives via **Andere maaltijd bekijken** with **Aanbevolen voor jou** / **Alle maaltijden** filtering.
- **Exploding Plate Recipe Detail**
  - Tap the dish card (or enter a recipe) to animate supermarket ingredient product cards springing out from beneath the dish.
  - Tap any product card to inspect exact brand, aisle, packaging size, and recipe amount.
  - Add meals directly to your shopping list or jump to **Hoe maak je het?**.
- **Mijn boodschappenlijst & Mijn winkel (Albert Heijn / Jumbo)**
  - Empty state with one-tap sample 4-meal day loader, **Geselecteerde maaltijden** view, and grouped **Ingrediënten** summary.
  - Switch between **Albert Heijn** and **Jumbo** supermarket products organized by Dutch store aisles (*1. Groenten en fruit*, *2. Zuivel*, *3. Overige producten*), toggle **Compact / Groot** card density, and tap items to check them off.
- **Koken (Bereidingswijze)**
  - Step-by-step Dutch preparation instructions with phase-specific texture safety tips, checkable steps, and an interactive countdown prep timer.

## Running Locally

Because the app uses plain HTML, CSS, and classic scripts (no build step), you can either:

1. Open `index.html` directly in any browser, **or**
2. Serve locally with Python:

```bash
python3 -m http.server 8080
```

Then visit `http://localhost:8080`.

## Project Structure

```text
├── index.html
├── assets/
│   ├── icons/          # Exported Figma SVG icons
│   └── images/         # Meal photos, phase photos, AH & Jumbo product images
├── css/
│   ├── tokens.css      # Brand colors, typography, radii, shadows
│   ├── base.css        # Mobile shell, buttons, bottom nav, toast
│   └── screens.css     # Screen layouts & exploding plate animations
└── js/
    ├── data.js         # Phases, Dutch recipes, AH & Jumbo product catalog
    ├── state.js        # Reactive state store + localStorage persistence
    ├── app.js          # Router, bottom nav controller, animation transitions
    └── views/
        ├── welcome.js
        ├── recipes.js
        ├── explodingPlate.js
        ├── shopping.js
        └── cooking.js
```
