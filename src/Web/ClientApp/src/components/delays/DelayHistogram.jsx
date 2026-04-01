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

function getItemLabel(item, variant) {
  if (variant === 'trip') {
    return `${item.routeShortName} • ${item.headsign || item.tripId}`;
  }

  return item.routeShortName;
}

function getItemMeta(item, variant) {
  if (variant === 'trip') {
    return `Trip ID: ${item.tripId} • ${item.observationCount} obserwacji`;
  }

  return `${item.observationCount} obserwacji`;
}

export function DelayHistogram({ title, subtitle, items, variant = 'route' }) {
  const maxDelay = items.reduce((currentMax, item) => Math.max(currentMax, item.averageDelaySeconds), 0);

  return (
    <article className="delay-chart-card">
      <header className="delay-card-header">
        <div>
          <p className="eyebrow">Ranking</p>
          <h2>{title}</h2>
        </div>
        <p>{subtitle}</p>
      </header>

      {items.length === 0 ? (
        <div className="delay-empty-state">
          <strong>Brak dodatnich opóźnień</strong>
          <p>W wybranym przedziale czasu nie znaleziono danych spełniających kryteria.</p>
        </div>
      ) : (
        <div className="delay-bars">
          {items.map((item) => {
            const width = maxDelay > 0 ? `${Math.max(10, (item.averageDelaySeconds / maxDelay) * 100)}%` : '0%';

            return (
              <div className="delay-bar-row" key={variant === 'trip' ? item.uniqueTripKey : item.routeShortName}>
                <div className="delay-bar-copy">
                  <strong>{getItemLabel(item, variant)}</strong>
                  <small>{getItemMeta(item, variant)}</small>
                </div>
                <div className="delay-bar-track" aria-hidden="true">
                  <span className="delay-bar-fill" style={{ width }} />
                </div>
                <div className="delay-bar-value">{formatDelay(item.averageDelaySeconds)}</div>
              </div>
            );
          })}
        </div>
      )}
    </article>
  );
}
