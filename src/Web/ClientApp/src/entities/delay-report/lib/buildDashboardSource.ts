import type {
  DelayDashboardSeed,
  DelayDashboardSource,
  DelayObservation,
  DelayedStopsRankingSeed
} from '../model/types';

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

function hashToNoise(...tokens: string[]) {
  const seed = tokens.join('|');
  let hash = 0;

  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash * 33 + seed.charCodeAt(index)) % 1000003;
  }

  return (hash % 1000) / 1000;
}

function roundToSingleDecimal(value: number) {
  return Math.round(value * 10) / 10;
}

function createTimestamp(date: string, startHour: number) {
  return `${date}T${String(startHour).padStart(2, '0')}:00:00`;
}

function createObservations(seed: DelayDashboardSeed) {
  const profilesByRouteId = new Map(seed.routeProfiles.map((profile) => [profile.routeId, profile]));
  const observations: DelayObservation[] = [];

  seed.dateProfiles.forEach((dateProfile) => {
    const isWeekend = dateProfile.dayShortLabel === 'Sob' || dateProfile.dayShortLabel === 'Ndz';

    seed.stops.forEach((stop) => {
      stop.servedRouteIds.forEach((routeId) => {
        const profile = profilesByRouteId.get(routeId);
        if (!profile) {
          return;
        }

        seed.timeSlots.forEach((timeSlot) => {
          const slotBoost = profile.slotBoosts[timeSlot.label] ?? 0;
          const stopBoost = profile.stopBoosts[stop.stopId] ?? 0;
          const noise = (hashToNoise(routeId, stop.stopId, dateProfile.date, timeSlot.label) - 0.5) * profile.volatility * 2.4;

          const delayMinutes =
            profile.baseDelayMinutes +
            timeSlot.trafficLoad * profile.slotSensitivity +
            stop.hotspotWeight * profile.stopSensitivity +
            dateProfile.networkPressure * profile.daySensitivity +
            slotBoost +
            stopBoost +
            (isWeekend ? profile.weekendModifier : 0) +
            noise -
            1.3;

          observations.push({
            routeId,
            stopId: stop.stopId,
            date: dateProfile.date,
            timestamp: createTimestamp(dateProfile.date, timeSlot.startHour),
            dayLabel: dateProfile.dayLabel,
            dayShortLabel: dateProfile.dayShortLabel,
            hourRange: timeSlot.label,
            delayMinutes: roundToSingleDecimal(clamp(delayMinutes, -2.8, 11.9))
          });
        });
      });
    });
  });

  return observations;
}

/**
 * Builds the in-memory dashboard source from the raw seed delivered by the backend.
 * The seed drives a deterministic generation of per-stop/route/slot observations that the
 * chart selectors aggregate. When the real Snowflake integration lands, observations will come
 * straight from the backend and this generation step can be removed.
 */
export function createDashboardSource(
  seed: DelayDashboardSeed,
  stopRankingSeed: DelayedStopsRankingSeed
): DelayDashboardSource {
  const routes = seed.routeGroups.flatMap((group) => group.routes);

  return {
    ...seed,
    routes,
    observations: createObservations(seed),
    stopRankingSeed
  };
}
