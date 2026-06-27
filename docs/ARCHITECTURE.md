# BusApp — analiza architektury

Stan na: 2026-06-27. Dokument opisuje strukturę, drzewo komponentów, hooki i przepływ danych.
Reguły na kolejne prace: [`../CLAUDE.md`](../CLAUDE.md). Plan integracji: [`ROADMAP-INTEGRACJA.md`](ROADMAP-INTEGRACJA.md).

---

## 1. Obraz całości

Monorepo .NET + React. Backend w **Clean Architecture** (szablon Jasona Taylora), frontend w **Feature-Sliced Design**, spięte przez **.NET Aspire**.

```
BusApp/
├─ src/
│  ├─ AppHost/          # Aspire: orkiestracja (SQL Server + Web API + frontend JS)
│  ├─ ServiceDefaults/  # OpenTelemetry, health checks, service discovery
│  ├─ Shared/           # stałe nazw usług (Services.cs)
│  ├─ Domain/           # encje, value objects, eventy (głównie pozostałości szablonu)
│  ├─ Application/      # CQRS (MediatR), walidacja, interfejsy, DTO/VM
│  ├─ Infrastructure/   # EF Core, Identity, DelayAnalyticsService (czyta CSV)
│  └─ Web/              # Minimal API (endpoints) + hosting SPA
│     └─ ClientApp/     # React 19 + TS + Vite (frontend)
└─ tests/               # Unit / Functional / Integration / Acceptance (Reqnroll+Playwright)
```

---

## 2. Backend

### Warstwy i zależności
`Web → Infrastructure → Application → Domain`. Domain bez zależności. Application deklaruje interfejsy, Infrastructure implementuje.

### Kluczowe wzorce
- **CQRS / MediatR** — każda operacja to `record ... : IRequest<T>` + `Handler`. Pipeline behaviours: `Logging`, `Performance`, `Validation`, `Authorization`, `UnhandledException` (`Application/Common/Behaviours`).
- **Minimal API + `IEndpointGroup`** — endpointy (`Web/Endpoints/*`) rejestrowane automatycznie (`MapEndpoints`). Endpoint deleguje do `ISender.Send(...)`.
- **OpenAPI + Scalar** — dokumentacja API (`/scalar`), z niej NSwag generuje klienta TS.

### Ścieżka domenowa projektu — DelayAnalytics
Jedyna realnie projektowa funkcja backendu (reszta to szablon Todo/Weather):

| Plik | Rola |
|---|---|
| `Web/Endpoints/DelayAnalytics.cs` | `GET /api/DelayAnalytics?from&to&routeShortName`, `AllowAnonymous` |
| `Application/.../GetDelayDashboardQuery.cs` | Query + Handler → woła `IDelayAnalyticsService` |
| `Application/.../DelayDashboardVm.cs` | **Kontrakt API** (DTO) |
| `Application/Common/Interfaces/IDelayAnalyticsService.cs` | interfejs |
| `Infrastructure/DelayAnalytics/DelayAnalyticsService.cs` | implementacja: **wczytuje i agreguje CSV** do bucketów minutowych, cache w pamięci (Singleton) |
| `Infrastructure/DelayAnalytics/DelayAnalyticsOptions.cs` | `CsvPath`, `DefaultWindowMinutes`, `RecentDeduplicationWindowSize` |

**Aktualny kontrakt `DelayDashboardVm`** (uwaga: opóźnienia w **sekundach**):
`Bounds` (zakresy dat) · `EffectiveFilters` · `AvailableRoutes[]` · `TopDelayedRoutes[]` (avg sek. + liczność) · `TopDelayedTrips[]` · `MapStops[]` (lat/lon + avg sek.).

Wymagane kolumny CSV: `UNIQUE_TRIP_KEY, TRIP_ID, TRIP_HEADSIGN, ROUTE_SHORT_NAME, STOP_ID, STOP_NAME, STOP_LAT, STOP_LON, STOP_SEQUENCE, ACTUAL_ARRIVAL, PLANNED_ARRIVAL, DELAY_CALC`. To jest de facto schemat „jednej tabeli", który pojawi się w Snowflake.

### Aspire (`AppHost/Program.cs`)
- Azure SQL Server (`RunAsContainer`, persistent) + baza `BusAppDb`.
- `Web` (WebApi) z referencją do bazy, zewnętrzny HTTP, link do Scalar.
- W trybie Run dokłada frontend JS (`./../Web/ClientApp`, skrypt `start`, port z `PORT`).
- **Brak Redis i brak Snowflake** — do dodania (patrz roadmap).

### Stan a docelowa wizja
- **Auth / Identity** (`Infrastructure/Identity`, `AddIdentity*`, `Endpoints/Users.cs`) — **niepotrzebne**, do usunięcia.
- **Encje Todo/Weather** (Domain, Application, Endpoints) — pozostałości szablonu, do usunięcia.
- **Źródło CSV** → docelowo **Snowflake + Redis**.
- **SQL Server** — na razie zbędny (zostaje w architekturze).

---

## 3. Frontend

React 19 + TS + Vite 8, **Feature-Sliced Design**. Punkt wejścia: **`src/app/main.tsx`** (potwierdzone w `index.html`).

### Struktura FSD (aktywna)
```
src/
├─ app/        main.tsx · App.tsx · router/AppRouter.tsx · styles/{index,tokens}.css
├─ pages/      krakow-day-dashboard/ui/KrakowDayDashboardPage.tsx
├─ widgets/    delay-dashboard/{ui/DelayDashboard.tsx, model/chartPolicies.ts}
├─ features/   delay-filters/{model/useDelayDashboardFilters.ts, ui/*}
│              theme/{model/ThemeContext.tsx, ui/ThemeModeToggle.tsx}
│              current-user/{api/staticCurrentUser.ts, ui/UserProfileCard.tsx}
├─ entities/   delay-report/{model/{types,selectors}.ts, api/staticDelayDashboardRepository.ts, ui/<wykresy>}
└─ shared/     lib/{format,colorScale,cx}.ts · ui/{MetricCard,SurfaceCard,ChartEmptyState} · mocks/krakow/*.json
```

### ⚠️ Martwy kod (pozostałości szablonu — NIE używany przez `app/main.tsx`)
Do usunięcia przy sprzątaniu, nie rozwijać:
```
src/main.jsx · src/App.jsx · src/AppRoutes.jsx · src/styles.css
src/api/delayAnalyticsApi.js · src/web-api-client.ts (regenerowalny)
src/components/  → Counter, Home, Layout, NavMenu, Todo, Weather,
                   ThemeContext, ThemeToggle,
                   api-authorization/* (Auth, Login, Register, ProtectedRoute),
                   delays/* (DelayDashboard, DelayHistogram, DelayMap)
```
> Istnieją **dwa** komponenty `DelayDashboard` (legacy `components/delays/*.jsx` woła `/api`; aktywny `widgets/delay-dashboard/*.tsx` używa mocków). Aktywny jest tylko ten w `widgets/`.

### Drzewo komponentów (aktywna aplikacja)
```
main.tsx → React.StrictMode → BrowserRouter
└─ App
   └─ ThemeProvider                         (features/theme — context motywu)
      └─ AppRouter                          ("/" oraz "*" → redirect "/")
         └─ KrakowDayDashboardPage          (pages — spina filtry, snapshot, layout)
            ├─ DelayFiltersSidebar          (features/delay-filters — wybór linii, zakres dat)
            ├─ DateScopeTabs                (features/delay-filters — day/week/month/year)
            ├─ UserProfileCard              (features/current-user — statyczny, dekoracyjny)
            ├─ ThemeModeToggle              (features/theme)
            └─ DelayDashboard               (widgets/delay-dashboard — kompozycja)
               ├─ MetricCard × 4            (shared/ui — kafelki KPI)
               └─ SurfaceCard × 6           (shared/ui — ramka karty) zawierające:
                  ├─ MapHeatmapChart        (entities — Leaflet, heatmapa przystanków)
                  ├─ DelayedRoutesRanking   (entities — ranking linii)
                  ├─ DelayLineChart         (entities — trend dla wybranych linii)
                  ├─ DelayHistogramChart    (entities — rozkład opóźnień)
                  ├─ WeekHeatmapChart       (entities — dzień tygodnia × pora dnia)
                  └─ DelayedStopsRanking    (entities — ranking przystanków)
               (ChartEmptyState — shared/ui — stan pusty wewnątrz wykresów)
```

### Hooki

**Hooki własne (aktywne):**
| Hook | Lokalizacja | Co robi | React API |
|---|---|---|---|
| `useDelayDashboardFilters(source)` | `features/delay-filters/model/` | Stan filtrów: wybrane linie, zakres dat, presety (day/week/month/year/custom), rozwinięcie panelu; zwraca akcje (`toggleRoute`, `setStartDate`, `applyDateScopePreset`, `resetFilters`…). | `useState` ×3 |
| `useThemeMode()` | `features/theme/model/ThemeContext.tsx` | Konsumuje kontekst motywu; rzuca błąd poza `ThemeProvider`. | `useContext` |

**Provider / lokalny stan (aktywne):**
| Miejsce | React API | Uwaga |
|---|---|---|
| `ThemeProvider` (`features/theme`) | `useState`, `useEffect`, `useMemo` | trzyma `themeMode`, zapisuje do `localStorage`, ustawia `data-theme` |
| `UserProfileCard` (`features/current-user`) | `useState` | lokalne rozwinięcie karty |

> `MapHeatmapChart` korzysta z react-leaflet deklaratywnie (bez własnych hooków React).

**Hooki legacy (martwy kod):** `useTheme()` (`components/ThemeContext.jsx`), `useAuth()` (`components/api-authorization/AuthContext.jsx`).

### Przepływ danych (dziś — frontend-only)
```
shared/mocks/krakow/dashboard-source.json + stop-delay-ranking.json
        │
        ▼  getStaticDelayDashboardSource()            (entities/.../api)
   DelayDashboardSource  (seed + wygenerowane "observations")
        │
        ▼  buildDelayDashboardSnapshot(source, filters, chartPolicies)   (entities/.../selectors.ts — czyste funkcje)
   DelayDashboardSnapshot { stopHeatmap, weekHeatmap, lineChart, histogram, ranking, stopRanking }
        │
        ▼  <DelayDashboard snapshot=...>             (widgets) → komponenty ui/ (entities)
```
- Filtry pochodzą z `useDelayDashboardFilters`; `chartPolicies` decyduje, które wykresy reagują na filtr linii/dat.
- **Opóźnienia liczone w minutach.** Logika agregacji (średnia, mediana, histogram-biny, top-N) jest w `selectors.ts` — to ona w przyszłości może przejść częściowo na backend.

### Model danych (kontrakt frontendu)
`entities/delay-report/model/types.ts` — najważniejsze typy wyjściowe:
`DelayDashboardSnapshot` → `StopHeatmapChart`, `WeekHourHeatmapChart`, `DelayLineChart`, `DelayHistogramChart`, `DelayedRoutesRankingChart`, `DelayedStopsRankingChart`. Linie mają metadane (`color`, `mode: tram|bus`, `serviceType`). To jest cel, który backend musi umieć dostarczyć (patrz roadmap, sekcja kontrakt).

---

## 4. Najważniejsze obserwacje (skrót)

1. **Frontend ≠ backend kontraktowo.** Snapshot frontu (minuty, bogate wykresy) vs `DelayDashboardVm` (sekundy, płaskie listy). To główny dług integracji.
2. **Dwie generacje kodu na froncie** (FSD .tsx aktywne, szablon .jsx martwy). Sprzątanie obniży szum.
3. **Logika analityczna dziś w przeglądarce** (`selectors.ts`). Część z niej trzeba przenieść do backendu (Snowflake/Redis + query per wykres).
4. **Auth, Identity, SQL, encje Todo/Weather** — niepotrzebne dla celu; kandydaci do usunięcia.
5. **CSV → Snowflake + Redis** — schemat „jednej tabeli" już znany (kolumny w `DelayAnalyticsService`).
