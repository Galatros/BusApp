import { useEffect } from 'react';
import { CircleMarker, MapContainer, Popup, TileLayer, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const KRAKOW_CENTER = [50.0647, 19.945];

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

function MapViewport({ stops }) {
  const map = useMap();

  useEffect(() => {
    if (stops.length === 0) {
      map.setView(KRAKOW_CENTER, 11);
      return;
    }

    if (stops.length === 1) {
      map.setView([stops[0].latitude, stops[0].longitude], 14);
      return;
    }

    const bounds = stops.map((stop) => [stop.latitude, stop.longitude]);
    map.fitBounds(bounds, { padding: [36, 36] });
  }, [map, stops]);

  return null;
}

function getMarkerRadius(delaySeconds) {
  if (!Number.isFinite(delaySeconds) || delaySeconds <= 0) {
    return 6;
  }

  return Math.min(24, 6 + Math.sqrt(delaySeconds / 10));
}

export function DelayMap({ stops, routeShortName }) {
  return (
    <article className="delay-map-card">
      <header className="delay-card-header">
        <div>
          <p className="eyebrow">Mapa opóźnień</p>
          <h2>Średnie opóźnienie na przystankach</h2>
        </div>
        <p>
          {routeShortName
            ? `Linia ${routeShortName}`
            : 'Wszystkie linie'}
        </p>
      </header>

      <div className="delay-map-shell">
        <MapContainer
          center={KRAKOW_CENTER}
          zoom={11}
          scrollWheelZoom
          className="delay-map"
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors &copy; CARTO'
            url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
          />
          <MapViewport stops={stops} />
          {stops.map((stop) => (
            <CircleMarker
              key={stop.stopId}
              center={[stop.latitude, stop.longitude]}
              radius={getMarkerRadius(stop.averageDelaySeconds)}
              pathOptions={{
                color: '#ff6767',
                fillColor: '#ff3b3b',
                fillOpacity: 0.65,
                weight: 1
              }}
            >
              <Popup>
                <strong>{stop.stopName}</strong>
                <br />
                Średnie opóźnienie: {formatDelay(stop.averageDelaySeconds)}
                <br />
                Liczba obserwacji: {stop.observationCount}
              </Popup>
            </CircleMarker>
          ))}
        </MapContainer>

        {stops.length === 0 && (
          <div className="delay-map-overlay">
            <strong>Brak punktów na mapie</strong>
            <p>Dla wybranego czasu i linii nie znaleziono dodatnich średnich opóźnień.</p>
          </div>
        )}
      </div>
    </article>
  );
}
