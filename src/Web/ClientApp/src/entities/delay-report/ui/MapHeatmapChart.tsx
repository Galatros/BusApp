import { Fragment } from 'react';
import { CircleMarker, MapContainer, Popup, TileLayer } from 'react-leaflet';

import type { StopHeatmapChart, StopHeatmapDatum } from '../model/types';
import { formatCompactNumber, formatDelayMinutes } from '../../../shared/lib/format';
import { getHeatColor, withAlpha } from '../../../shared/lib/colorScale';
import { ChartEmptyState } from '../../../shared/ui/ChartEmptyState/ChartEmptyState';
import styles from './MapHeatmapChart.module.css';

type ThemeModeValue = 'light' | 'dark';

type MapHeatmapChartProps = {
  dataset: StopHeatmapChart;
  themeMode: ThemeModeValue;
  topStops: StopHeatmapDatum[];
};

const LIGHT_TILE_URL = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
const DARK_TILE_URL = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';

export function MapHeatmapChart({ dataset, themeMode, topStops }: MapHeatmapChartProps) {
  if (dataset.data.length === 0) {
    return (
      <ChartEmptyState
        description="Wybierz co najmniej jedna linie albo poszerz zakres dat, aby zobaczyc mape ciepla dla przystankow."
        title="Brak danych dla mapy"
      />
    );
  }

  const maxValue = Math.max(...dataset.data.map((item) => item.value));
  const center: [number, number] = [dataset.center.lat, dataset.center.lon];
  const tileUrl = themeMode === 'dark' ? DARK_TILE_URL : LIGHT_TILE_URL;

  return (
    <div className={styles.shell}>
      <div className={styles.mapFrame}>
        <MapContainer
          center={center}
          className={styles.map}
          scrollWheelZoom={false}
          zoom={dataset.center.zoom}
        >
          <TileLayer
            attribution="&copy; OpenStreetMap contributors &copy; CARTO"
            subdomains="abcd"
            url={tileUrl}
          />

          {dataset.data.map((stop) => {
            const intensity = stop.value / maxValue;
            const color = getHeatColor(stop.value, maxValue);
            const baseRadius = 10 + intensity * 18;

            return (
              <Fragment key={stop.stopId}>
                <CircleMarker
                  center={[stop.lat, stop.lon]}
                  fillColor={withAlpha(color, 0.16)}
                  fillOpacity={0.16}
                  interactive={false}
                  pathOptions={{ color: withAlpha(color, 0), stroke: false }}
                  radius={baseRadius * 2.5}
                />
                <CircleMarker
                  center={[stop.lat, stop.lon]}
                  fillColor={withAlpha(color, 0.28)}
                  fillOpacity={0.28}
                  interactive={false}
                  pathOptions={{ color: withAlpha(color, 0), stroke: false }}
                  radius={baseRadius * 1.6}
                />
                <CircleMarker
                  center={[stop.lat, stop.lon]}
                  fillColor={color}
                  fillOpacity={0.82}
                  pathOptions={{
                    color: withAlpha(color, 0.95),
                    stroke: true,
                    weight: 1
                  }}
                  radius={baseRadius}
                >
                  <Popup>
                    <div className={styles.popup}>
                      <strong>{stop.stopName}</strong>
                      <span>Mediana opoznienia: {formatDelayMinutes(stop.value)}</span>
                      <span>Proba: {formatCompactNumber(stop.sampleSize)} odczytow</span>
                    </div>
                  </Popup>
                </CircleMarker>
              </Fragment>
            );
          })}
        </MapContainer>
      </div>

      <div className={styles.summaryBand}>
        <aside className={styles.hotspots}>
          <span className={styles.badge}>Top hotspoty</span>
          <ul>
            {topStops.map((stop) => (
              <li key={stop.stopId}>
                <strong>{stop.stopName}</strong>
                <span>{formatDelayMinutes(stop.value)}</span>
              </li>
            ))}
          </ul>
        </aside>

        <div className={styles.legend}>
          <span>Mediana opoznienia</span>
          <div className={styles.scale} />
          <div className={styles.scaleLabels}>
            <small>0 min</small>
            <small>{formatDelayMinutes(maxValue / 2)}</small>
            <small>{formatDelayMinutes(maxValue)}</small>
          </div>
        </div>
      </div>
    </div>
  );
}
