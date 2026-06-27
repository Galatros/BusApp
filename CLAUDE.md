# BusApp — reguły projektu

> Cel projektu: **dashboard z wykresami opóźnień komunikacji miejskiej w Krakowie**.
> Źródło danych docelowo: **Snowflake** (dane GTFS z kilku lat) → cache w **Redis** → API → frontend.
> **Bez logowania i zarządzania użytkownikami.** Lokalna baza SQL nie jest teraz potrzebna (ale zostaje w architekturze).

Pełna analiza: [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md).
Plan integracji backend↔frontend: [`docs/ROADMAP-INTEGRACJA.md`](docs/ROADMAP-INTEGRACJA.md).

---

## Stos technologiczny

- **Backend:** .NET 10, Clean Architecture (Domain / Application / Infrastructure / Web), CQRS przez MediatR, FluentValidation, EF Core, Minimal API. Orkiestracja: **.NET Aspire** (`AppHost`).
- **Frontend:** React 19 + TypeScript + Vite 8, architektura **Feature-Sliced Design (FSD)**. Wymaga **Node ≥ 20.19 / 22** (Vite 8). Lokalnie używamy Node 22 przez nvm-windows.
- **Mapy:** Leaflet + react-leaflet. **Ikony:** lucide-react. **Style:** CSS Modules + tokeny CSS (`src/app/styles/tokens.css`).

## Uruchomienie

```bash
# Frontend solo (dev, port 5173) — z node_modules zainstalowanym przez Node 22
cd src/Web/ClientApp && npm install && npm start

# Pełny stack (backend + frontend + SQL) przez Aspire
dotnet run --project src/AppHost
```

Proxy `/api` → backend działa tylko, gdy ustawiona jest zmienna `services__webapi__https__0`
(wstrzykiwana przez Aspire). Solo-frontend renderuje UI na danych mockowych — patrz niżej.

---

## Reguły ogólne

1. **Cel = wykresy dla Krakowa.** Nie rozbudowujemy funkcji spoza tego celu (brak logowania, brak CRUD użytkowników).
2. **Kod z szablonu (Todo/Weather/Counter/Identity) jest do usunięcia, nie do rozwijania.** Nie dodawaj do niego nowych funkcji. Lista martwego kodu w `docs/ARCHITECTURE.md`.
3. **Język:** kod, nazwy, typy — po angielsku. UI-teksty i komentarze domenowe — polski OK (tak jest dziś).
4. Przed dodaniem zależności sprawdź, czy nie da się użyć tego, co już jest (Leaflet, lucide, MediatR, FluentValidation).

## Reguły backend (Clean Architecture)

- **Kierunek zależności:** `Web → Infrastructure → Application → Domain`. Domain nie zależy od niczego. Application definiuje **interfejsy** (`Common/Interfaces`), Infrastructure je **implementuje**.
- **Każda operacja = Query lub Command** w `Application/<Obszar>/Queries|Commands/...` (wzorzec MediatR `IRequest` + `Handler`). Walidacja przez `*Validator : AbstractValidator<T>`.
- **Endpoints:** klasy implementujące `IEndpointGroup` w `Web/Endpoints`, rejestrowane automatycznie przez `MapEndpoints`. Endpoint tylko `sender.Send(query)` — żadnej logiki domenowej.
- **Dostęp do danych zewnętrznych** (Snowflake, Redis, CSV) zawsze za interfejsem w `Application/Common/Interfaces`, implementacja w `Infrastructure`, rejestracja w `Infrastructure/DependencyInjection.cs`.
- **DTO/VM** zwracane z API żyją w `Application/<Obszar>/Queries/...` (np. `DelayDashboardVm`). To one definiują kontrakt OpenAPI.
- Dane do dashboardu są **read-only i agregowane** — preferuj `Singleton`/cache (jak obecny `DelayAnalyticsService`) zamiast per-request DB.

## Reguły frontend (Feature-Sliced Design)

Warstwy (import tylko „w dół"): `app → pages → widgets → features → entities → shared`.

- **`shared/`** — bez wiedzy o domenie: helpery (`lib/`), prymitywy UI (`ui/`), mocki (`mocks/`).
- **`entities/`** — model domeny (`model/types.ts`, `model/selectors.ts`), dostęp do danych (`api/`), „głupie" komponenty prezentacyjne (`ui/` — np. konkretne wykresy).
- **`features/`** — interakcje użytkownika i stan (filtry, motyw). Tu mieszkają **hooki** (`model/use*.ts`).
- **`widgets/`** — kompozycja entity+feature w samodzielny blok (`delay-dashboard`).
- **`pages/`** — montaż widgetów i features w stronę (routing w `app/router`).
- **`app/`** — bootstrap: `main.tsx`, providery, router, style globalne.

Zasady:
- **Logika liczenia danych → `entities/.../selectors.ts`** (czyste funkcje), nie w komponentach. Komponenty `ui/` tylko renderują przekazany `dataset`/`snapshot`.
- **Stan i side-effecty → hooki w `features/.../model/`.** Komponent strony spina hooki z UI (patrz `KrakowDayDashboardPage`).
- **Filtry per-wykres** sterowane przez `widgets/delay-dashboard/model/chartPolicies.ts` (`apply`/`ignore`) — nową regułę filtrowania dodaje się tam, nie w wykresie.
- Jeden komponent = jeden folder z `Component.tsx` + `Component.module.css`.
- **Nowy kod piszemy w TypeScript (.tsx/.ts)**, w strukturze FSD. Nie dorzucaj plików do starego `src/components/*.jsx`.

## Integracja danych (stan i kierunek)

- **Frontend pobiera dane z backendu** przez `GET /api/KrakowDelays/source` (hook `useDelayDashboardSource` → `fetchDelayDashboardSource` → `createDashboardSource`), a następnie liczy snapshoty wykresów po stronie klienta (`buildDelayDashboardSnapshot`).
- **Źródłem jest mock Snowflake**: `IDelayDashboardSourceProvider` → `MockSnowflakeDelayDashboardSource` (Infrastructure) serwuje statyczny seed z embedded JSON (`Infrastructure/KrakowDelays/Data/*.json`). Docelowo wymieniamy **tylko tę implementację** na realny Snowflake (+ ewentualnie cache Redis) — Application i Web bez zmian.
- **Następny krok integracji:** przeniesienie agregacji wykresów z `entities/.../selectors.ts` na backend (query per wykres). Plan w `docs/ROADMAP-INTEGRACJA.md`.
- **Proxy dev:** `/api` działa, gdy ustawiona jest `services__webapi__http__0`/`...https__0` (Aspire ustawia automatycznie; przy ręcznym `npm start` wskaż adres backendu).
