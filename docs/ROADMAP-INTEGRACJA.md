# Roadmap: integracja danych (Snowflake → Redis → API → frontend)

Kontekst: [`ARCHITECTURE.md`](ARCHITECTURE.md) · reguły: [`../CLAUDE.md`](../CLAUDE.md).

Cel końcowy: frontend zamiast mocków pobiera dane z backendu. Backend bierze dane GTFS
z **Snowflake** (kilka lat danych), trzyma roboczą „jedną tabelę" w **Redis** i odpowiada
na query per wykres. **Bez logowania. Bez lokalnej bazy SQL na tym etapie** (zostaje w architekturze).

---

## 0. Punkt wyjścia (co już jest)

- Frontend renderuje `DelayDashboardSnapshot` z mocków — wykresy gotowe, czekają na realne dane.
- Backend ma działającą ścieżkę CQRS `GetDelayDashboardQuery` → `IDelayAnalyticsService`, ale źródłem jest **CSV**, a kontrakt `DelayDashboardVm` jest uboższy niż to, czego chce front.
- NSwag skonfigurowany (`npm run generate-api`) — klient TS generuje się z OpenAPI.

## 1. Decyzja kluczowa: kształt kontraktu API

To wąskie gardło całej integracji. Dwie drogi — **rekomendacja: A**.

- **A. Backend liczy wykresy (rekomendowane).** API zwraca gotowe serie per wykres (heatmapa, line, histogram, rankingi). Logika z `selectors.ts` przenosi się do Application/Infrastructure (query do Redis/Snowflake). Front tylko renderuje. Zaleta: ciężkie agregacje po stronie serwera, lekki front, łatwy cache.
- **B. Backend zwraca surowe obserwacje.** Front liczy jak dziś. Zaleta: minimalna zmiana frontu. Wada: nie skaluje się na „kilka lat danych" w przeglądarce.

> Niezależnie od wyboru: **opóźnienia ujednolicić** (front: minuty, backend dziś: sekundy) i ustalić jedną jednostkę w kontrakcie.

## 2. Warstwa Snowflake (Infrastructure)

- Dodać interfejs w `Application/Common/Interfaces`, np. `IDelaySource` (czyta z Snowflake), implementacja w `Infrastructure/DelayAnalytics/`.
- Connector: `Snowflake.Data` (ADO.NET) lub REST API Snowflake. Connection string / klucz → konfiguracja + Aspire parameter / Key Vault (nie w repo).
- Schemat „jednej tabeli" = kolumny już znane z CSV: `UNIQUE_TRIP_KEY, TRIP_ID, TRIP_HEADSIGN, ROUTE_SHORT_NAME, STOP_ID, STOP_NAME, STOP_LAT, STOP_LON, STOP_SEQUENCE, ACTUAL_ARRIVAL, PLANNED_ARRIVAL, DELAY_CALC`.
- Agregacje (`GROUP BY` po linii / przystanku / slocie godzinowym / dniu tygodnia) rób **w Snowflake**, gdzie możliwe — to jego rola przy danych z kilku lat.

## 3. Warstwa Redis (cache / „robocza tabela")

- Aspire: dodać zasób Redis w `AppHost/Program.cs` (`builder.AddRedis(...)`) + referencja w `Web`. Dodać `Services.Redis` w `Shared/Services.cs`. Pakiet: `Aspire.StackExchange.Redis`.
- Zastosowanie: cache wyników zapytań/agregatów (klucz = zakres dat + linia + typ wykresu), żeby nie odpytywać Snowflake przy każdym żądaniu.
- Rejestracja klienta i serwisu cache w `Infrastructure/DependencyInjection.cs`.
- Polityka odświeżania: dane historyczne GTFS są w zasadzie niezmienne → długie TTL / cache „na stałe" per zakres.

## 4. Kontrakt i endpoints

- Rozszerzyć/zastąpić `DelayDashboardVm` tak, by pokrywał potrzeby frontu (heatmapa przystanków z lat/lon, week×hour, line per linia, histogram-biny, ranking linii i przystanków) — patrz `entities/delay-report/model/types.ts`.
- Rozważyć **osobne query per wykres** (`GetStopHeatmapQuery`, `GetWeekHeatmapQuery`, …) zamiast jednego wielkiego VM — pasuje do „query per wykres" i do cache'owania w Redis.
- Endpoint(y) `AllowAnonymous` (bez auth).
- Po zmianie kontraktu: `npm run generate-api` → użyć wygenerowanego klienta z `src/web-api-client.ts`.

## 5. Przepięcie frontendu

- Dodać w `entities/delay-report/api/` repozytorium realne (np. `httpDelayDashboardRepository.ts`) obok `staticDelayDashboardRepository.ts`.
- `KrakowDayDashboardPage` zamiast `getStaticDelayDashboardSource()` woła API (przez wygenerowanego klienta) — najlepiej hookiem `features/delay-report/model/useDelayDashboard.ts` (stan: loading/error/data).
- Jeśli kontrakt = gotowe wykresy (wariant A), `buildDelayDashboardSnapshot` upraszcza się do mapowania DTO→snapshot; logikę agregacji z `selectors.ts` traktować jako referencję dla implementacji backendu.
- Mocki zostają jako fallback/dev i do testów.

## 6. Sprzątanie (równolegle, nieblokujące)

- Usunąć martwy kod frontu (lista w `ARCHITECTURE.md` §3).
- Usunąć Identity/auth (`Infrastructure/Identity`, `AddIdentity*`, `Endpoints/Users.cs`, `AuthorizationBehaviour` jeśli zbędny) oraz encje Todo/Weather (Domain/Application/Endpoints/testy).
- Zdecydować o SQL Server: zostawić w Aspire „na zapas" czy wyłączyć na czas etapu.

---

## Kolejność (sugerowana)

1. Ustalić kontrakt API (sekcja 1) + ujednolicić jednostkę opóźnień.
2. Snowflake jako źródło (sekcja 2) — zastąpić CSV za tym samym interfejsem.
3. Redis w Aspire + cache (sekcja 3).
4. Dopasować VM/query do potrzeb wykresów (sekcja 4), regenerować klienta NSwag.
5. Przepiąć front na API (sekcja 5).
6. Sprzątanie szablonu i auth (sekcja 6).

> Każdy krok jest osobno wdrażalny: front działa na mockach aż do kroku 5, więc backend można budować bez blokowania UI.
