# StudyAbroad Navigator

> Helping Nigerian students search universities abroad, compare costs in Naira, check live weather, and plan their move — all in one place.

**Live App:** https://johnolshea.github.io/byu-idaho-studyabroadnavigator/
**Trello Board:** https://trello.com/b/EP59HXAg/studyabroad-navigator
**Demo Video:** [TO ADD — 5-minute Loom/YouTube demo]

[Home search](screenshots/01-home.png)
[Detail page](screenshots/02-detail.png)
[Compare page](screenshots/03-compare.png)
[Planner page](screenshots/04-planner.png)

## What It Does

- **Home Search** — Search universities by country or university name. Live filter, sort A–Z / Z–A / by state, and recent searches.
- **Detail** — Country info (capital, region, income level), live weather, currency conversion to Naira, and a cost calculator for tuition + living costs.
- **Shortlist** — Save universities, copy a clean summary to share with parents, agents, or sponsors.
- **Compare** — Compare 2–3 saved universities side-by-side: capital, region, income, currency, weather, and estimated cost in Naira.
- **Move Planner** — 10-step checklist (passport, admission, visa, flights, housing) with progress bar, custom tasks, and localStorage persistence.

## Free APIs Used

| API | What It Provides |
| --- | --- |
| Hipolabs Universities | University name, country, state, official website |
| REST Countries / World Bank | Capital, region, income level, latitude/longitude, currency |
| Open-Meteo | Live current temperature |
| ExchangeRate (open.er-api.com) | Exchange rate for Naira conversion |

All API calls have error handling with a user-friendly message and a Retry button. If one API fails, the rest of the page still loads.

## How to Run Locally

```bash
# Clone the repo
git clone https://github.com/JohnOlshea/byu-idaho-studyabroadnavigator.git
cd byu-idaho-studyabroadnavigator

# No build step — open with a local server (fetch does not work from file://)
npx serve .
# or
python -m http.server 8000

# Then open http://localhost:8000
```

## Lint

```bash
npm run lint
# Should show 0 errors, 0 warnings
```

## Project Structure

```
├── index.html          # Home / Search
├── detail.html         # University + country detail
├── shortlist.html      # Saved universities
├── compare.html        # Side-by-side comparison
├── planner.html        # Move Planner checklist
├── css/
│   ├── base.css        # Variables, layout, typography
│   ├── components.css  # Cards, buttons, forms
│   └── animations.css  # Page fade, card entrance, hover, shimmer, focus
├── js/
│   ├── api/
│   │   ├── universities.js  # Hipolabs
│   │   ├── countries.js     # Country + currency info
│   │   ├── weather.js       # Open-Meteo
│   │   └── currency.js      # ExchangeRate → Naira
│   ├── state/
│   │   └── store.js         # Reusable localStorage Store class
│   ├── utils/
│   │   └── format.js        # Naira formatting
│   └── ui/
│       ├── render.js        # Home: search, filter, sort, recent
│       ├── detail.js        # Detail: weather, currency, save
│       ├── shortlist.js     # Saved + Copy Summary
│       ├── compare.js       # Compare 2–3 universities
│       └── planner.js       # Planner checklist + progress
└── screenshots/        # Screenshots for README
```

## Tech Stack

- HTML, CSS, Vanilla JavaScript — no frameworks/libraries
- ESLint for code quality
- GitHub Pages for deployment

## Accessibility

- Skip link + visible `:focus-visible` outlines for keyboard users
- `role="status"` announcements for loading and progress
- `prefers-reduced-motion` support — animations turn off for motion-sensitive users
- Semantic HTML: one `<h1>` per page, labelled inputs, descriptive buttons

## Author

**John Akala** — BYU-Pathway, WDD 330 Final Project
