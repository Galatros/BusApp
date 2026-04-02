const HEAT_STOPS = ['#0f766e', '#35b09b', '#8ad57d', '#f2d46d', '#f7a652', '#f76f51', '#d83f3f'];
const SERIES_COLORS = ['#ff6b57', '#0f9e9a', '#4f8cff', '#ffc857', '#8f5cf7', '#06d6a0', '#ef476f', '#118ab2', '#5ab96b', '#ff8c42'];

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function hexToRgb(hex: string) {
  const sanitizedHex = hex.replace('#', '');
  const normalizedHex =
    sanitizedHex.length === 3
      ? sanitizedHex
          .split('')
          .map((token) => `${token}${token}`)
          .join('')
      : sanitizedHex;

  const numericValue = Number.parseInt(normalizedHex, 16);

  return {
    r: (numericValue >> 16) & 255,
    g: (numericValue >> 8) & 255,
    b: numericValue & 255
  };
}

function mixColor(startColor: string, endColor: string, amount: number) {
  const start = hexToRgb(startColor);
  const end = hexToRgb(endColor);

  const r = Math.round(start.r + (end.r - start.r) * amount);
  const g = Math.round(start.g + (end.g - start.g) * amount);
  const b = Math.round(start.b + (end.b - start.b) * amount);

  return `rgb(${r}, ${g}, ${b})`;
}

export function getHeatColor(value: number, maxValue: number, minValue = 0) {
  const normalizedValue = maxValue === minValue ? 1 : clamp((value - minValue) / (maxValue - minValue), 0, 1);
  const scaledValue = normalizedValue * (HEAT_STOPS.length - 1);
  const startIndex = Math.floor(scaledValue);
  const mixAmount = scaledValue - startIndex;

  if (startIndex >= HEAT_STOPS.length - 1) {
    return HEAT_STOPS[HEAT_STOPS.length - 1];
  }

  return mixColor(HEAT_STOPS[startIndex], HEAT_STOPS[startIndex + 1], mixAmount);
}

export function withAlpha(color: string, alpha: number) {
  if (color.startsWith('rgb(')) {
    return color.replace('rgb(', 'rgba(').replace(')', `, ${alpha})`);
  }

  const { r, g, b } = hexToRgb(color);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getSeriesColor(index: number) {
  return SERIES_COLORS[index % SERIES_COLORS.length];
}
