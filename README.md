# General Scouter 2230

A scouting web app for FRC team **General Angels #2230**. Scouts record what each robot does during a match on a phone or laptop, and the dashboard turns those records into a team leaderboard and comparisons for alliance selection.

<img src="assets/dashboard.png" width="800" alt="The leaderboard, filled with the app's built-in sample data" />

*The leaderboard, filled with the app's built-in sample data.*

## Features

- **Match scouting form:** a step-by-step wizard for match info, autonomous, teleop and endgame, with tap counters, a field map for the starting position, and star ratings. Built for fast input in the stands.
- **Config-driven:** every field comes from one file (`config/gameConfig.ts`), so a new season's game means editing the config, not rewriting the forms.
- **Works offline:** entries are saved in the browser's local storage, so scouting doesn't depend on venue Wi-Fi.
- **Leaderboard:** every team's averages (overall, auto, teleop and game-piece views), sortable and searchable.
- **Analysis:** compare teams side by side in a table and in bar, radar and line charts (Recharts).
- **Statbotics:** optionally show each team's EPA rating from [Statbotics](https://www.statbotics.io/) next to your own data.
- **Sample data:** the Mock button fills the dashboard with realistic test data for trying it out.

## Tech

React 19, TypeScript, Material UI 5, Recharts and Vite.

## Run it

Needs [Node.js](https://nodejs.org/).

```bash
npm install
npm run dev        # opens a local dev server
npm run build      # production build in dist/
```

No API keys are needed.
