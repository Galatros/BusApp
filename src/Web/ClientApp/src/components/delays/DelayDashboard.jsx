import { useEffect, useState } from 'react';
import { CalendarRange, Clock3, MapPinned, Route } from 'lucide-react';
import { getDelayDashboard } from '../../api/delayAnalyticsApi';
import { DelayHistogram } from './DelayHistogram';
import { DelayMap } from './DelayMap';

function toInputValue(value) {
  return value ? value.slice(0, 16) : '';
}

function formatDateTime(value) {
  if (!value) {
    return 'brak danych';
  }

  return new Intl.DateTimeFormat('pl-PL', {
    dateStyle: 'medium',
    timeStyle: 'short'
  }).format(new Date(value));
}

function formatDelay(seconds) {
  if (!Number.isFinite(seconds)) {
    return '0 s';
  }

  const rounded = Math.round(seconds);
  if (Math.abs(rounded) >= 60) {
    return `${(rounded / 60).toFixed(1)} min`;
  }

  return `${rounded} s`;
}

function getPeakDelay(stops) {
  if (stops.length === 0) {
    return 0;
  }

  return Math.max(...stops.map((stop) => stop.averageDelaySeconds));
}

export function DelayDashboard() {
  const [dashboard, setDashboard] = useState(null);
  const [filters, setFilters] = useState({
    from: '',
    to: '',
    routeShortName: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard(nextFilters = {}) {
    setLoading(true);
    setError('');

    try {
      const response = await getDelayDashboard(nextFilters);
      setDashboard(response);
      setFilters({
        from: toInputValue(response.effectiveFilters.from),
        to: toInputValue(response.effectiveFilters.to),
        routeShortName: response.effectiveFilters.routeShortName ?? ''
      });
    } catch (loadError) {
      setError(loadError.message || 'Nie udało się pobrać danych o opóźnieniach.');
    } finally {
      setLoading(false);
    }
  }

  function handleFilterChange(event) {
    const { name, value } = event.target;
    setFilters((currentFilters) => ({
      ...currentFilters,
      [name]: value
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();
    loadDashboard({
      from: filters.from,
      to: filters.to,
      routeShortName: filters.routeShortName || undefined
    });
  }

  function handleReset() {
    loadDashboard();
  }

  const bounds = dashboard?.bounds;
  const peakDelay = getPeakDelay(dashboard?.mapStops ?? []);
  const topRouteDelay = dashboard?.topDelayedRoutes?.[0]?.averageDelaySeconds ?? 0;

  return (
    <section className="delay-dashboard">
      <article className="delay-hero">
        <div>
          <p className="eyebrow">Publiczny monitoring opóźnień</p>
          <h1>Mapa i rankingi opóźnień komunikacji</h1>
          <p className="delay-hero-copy">
            Widok startowy pokazuje przystanki z największym średnim opóźnieniem i dwa rankingi
            dla wybranego przez użytkownika zakresu czasu z dokładnością do minut.
          </p>
        </div>

        <div className="delay-hero-stats">
          <div>
            <span><Clock3 size={16} /></span>
            <strong>{formatDelay(topRouteDelay)}</strong>
            <small>Najgorsza średnia linii</small>
          </div>
          <div>
            <span><MapPinned size={16} /></span>
            <strong>{formatDelay(peakDelay)}</strong>
            <small>Najwyższy punkt na mapie</small>
          </div>
          <div>
            <span><Route size={16} /></span>
            <strong>{dashboard?.availableRoutes?.length ?? 0}</strong>
            <small>Dostępne linie</small>
          </div>
        </div>
      </article>

      <article className="delay-filters-card">
        <header className="delay-card-header">
          <div>
            <p className="eyebrow">Filtry</p>
            <h2>Zakres czasu i linia dla mapy</h2>
          </div>
          <p>
            Dostępne dane: {bounds ? `${formatDateTime(bounds.availableFrom)} - ${formatDateTime(bounds.availableTo)}` : 'ładowanie...'}
          </p>
        </header>

        <form className="delay-filters" onSubmit={handleSubmit}>
          <label>
            Od
            <input
              type="datetime-local"
              name="from"
              value={filters.from}
              min={toInputValue(bounds?.availableFrom)}
              max={toInputValue(filters.to || bounds?.availableTo)}
              onChange={handleFilterChange}
              required
            />
          </label>

          <label>
            Do
            <input
              type="datetime-local"
              name="to"
              value={filters.to}
              min={toInputValue(filters.from || bounds?.availableFrom)}
              max={toInputValue(bounds?.availableTo)}
              onChange={handleFilterChange}
              required
            />
          </label>

          <label>
            Linia na mapie
            <select
              name="routeShortName"
              value={filters.routeShortName}
              onChange={handleFilterChange}
            >
              <option value="">Wszystkie linie</option>
              {(dashboard?.availableRoutes ?? []).map((routeShortName) => (
                <option key={routeShortName} value={routeShortName}>
                  {routeShortName}
                </option>
              ))}
            </select>
          </label>

          <div className="delay-filter-actions">
            <button type="submit" disabled={loading}>
              {loading ? 'Ładowanie...' : 'Pokaż dane'}
            </button>
            <button type="button" className="secondary" onClick={handleReset} disabled={loading}>
              Przywróć domyślny zakres
            </button>
          </div>
        </form>

        {dashboard && (
          <div className="delay-filter-summary">
            <span><CalendarRange size={16} /></span>
            <p>
              Aktualny zakres: <strong>{formatDateTime(dashboard.effectiveFilters.from)}</strong> - <strong>{formatDateTime(dashboard.effectiveFilters.to)}</strong>
            </p>
          </div>
        )}
      </article>

      {error && (
        <article className="delay-error-card">
          <strong>Nie udało się załadować dashboardu</strong>
          <p>{error}</p>
        </article>
      )}

      {dashboard && !error && (
        <>
          <DelayMap
            stops={dashboard.mapStops}
            routeShortName={dashboard.effectiveFilters.routeShortName}
          />

          <div className="delay-bottom-grid">
            <DelayHistogram
              title="10 najbardziej opóźnionych linii"
              subtitle="Histogram średniego opóźnienia dla całego zakresu czasu."
              items={dashboard.topDelayedRoutes}
            />
            <DelayHistogram
              title="10 najbardziej opóźnionych autobusów"
              subtitle="Ranking kursów z najwyższym średnim opóźnieniem."
              items={dashboard.topDelayedTrips}
              variant="trip"
            />
          </div>
        </>
      )}
    </section>
  );
}
