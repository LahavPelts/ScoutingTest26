# General Scouter 2230

A scouting web app for FRC team **General Angels #2230**. Scouts record what each robot does during a match on a phone or laptop, and the dashboard turns those records into a team leaderboard and comparisons for alliance selection.

<img src="assets/dashboard.png" width="800" alt="The leaderboard, filled with the app's built-in sample data" />

*The leaderboard, filled with the app's built-in sample data.*

<img src="assets/form.png" width="800" alt="The scouting form on a phone: match details, tap counters for autonomous, and ratings for the endgame" />

*The scouting form on a phone.*

## Features

- **Match scouting form:** four tabs for match info, autonomous, teleop and endgame, with big tap counters, a starting-position picker, and star ratings. Built for fast input in the stands.
- **Config-driven:** every field comes from one file (`config/gameConfig.ts`), so a new season's game means editing the config, not rewriting the forms.
- **Works offline:** after the first visit the whole app is saved on the device, so it opens and saves matches with no internet. It can be added to the home screen.
- **Combine phones:** every scout exports a file, and the device with the dashboard imports them all. Importing only adds matches, and skips the ones it already has.
- **Leaderboard:** every team's averages (overall, auto, teleop and game-piece views), sortable and searchable.
- **Analysis:** compare teams side by side in a table and in bar, radar and line charts (Recharts).
- **Statbotics:** optionally show each team's EPA rating from [Statbotics](https://www.statbotics.io/) next to your own data (needs internet).
- **Sample data:** the Mock button fills the dashboard with realistic test data for trying it out.

## Tech

React 19, TypeScript, Material UI 5, Recharts, Vite, vite-plugin-pwa and Vitest.

| Where | What's in it |
|---|---|
| `config/gameConfig.ts` | every field of the form |
| `services/entry.ts` | creating, changing and checking one match |
| `services/storageService.ts` | saving, exporting and importing |
| `services/stats.ts` | the scoring behind the dashboard |
| `views/`, `components/` | the screens |

## Run it

Needs [Node.js](https://nodejs.org/).

```bash
npm install
npm run dev        # opens a local dev server
npm run build      # production build in dist/
npm test           # tests for the form, storage, scoring and Statbotics
```

To use it at an event, put the contents of `dist/` on any **https** site (GitHub Pages works) and have every scout open it once while online. Browsers only allow offline apps over https.

No API keys are needed.

## A new season

1. Change the fields in `config/gameConfig.ts` and the matching types in `types.ts`. A test fails if a field points to something that doesn't exist.
2. Update the points in `constants.ts` and the averages in `services/stats.ts`.
3. Set the year in `services/apiService.ts`.
