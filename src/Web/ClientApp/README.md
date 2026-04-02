# BusApp React Client

Frontend uses Vite, React 19 and TypeScript.

The active app is the new dashboard flow built around:

- `src/app` for bootstrap, router and global styles
- `src/pages` for page-level orchestration
- `src/widgets` for the dashboard layout
- `src/features` for filters, theme and current-user concerns
- `src/entities` for delay-report DTOs, chart hooks and chart components
- `src/shared` for generic UI primitives, helpers and local JSON seeds

## Scripts

`npm start`
Runs the Vite development server with proxy support for the ASP.NET Core backend.

`npm run build`
Builds the production bundle into `build/`.

`npm run preview`
Serves the production build locally.

`npm run lint`
Runs ESLint for the TypeScript source tree.

## Dashboard Data Flow

The dashboard no longer builds a single client-side snapshot from local selectors.

1. `GET /api/reports/delays/catalog` loads filter metadata.
2. Filter state lives in React and is shared by the whole page.
3. Each chart requests its own read model in parallel:
   - `stop-heatmap`
   - `week-heatmap`
   - `line-chart`
   - `histogram`
   - `routes-ranking`
   - `stops-ranking`
4. The backend mock implementation currently prepares those responses from JSON seeds in `src/shared/mocks/krakow`.

## Local Mock Files

The temporary backend mock uses these files as seed input:

- `src/shared/mocks/krakow/dashboard-source.json`
- `src/shared/mocks/krakow/stop-delay-ranking.json`
- `src/shared/mocks/krakow/current-user-session.json`
