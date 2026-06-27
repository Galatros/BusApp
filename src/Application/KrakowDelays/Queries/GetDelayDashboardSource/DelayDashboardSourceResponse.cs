namespace BusApp.Application.KrakowDelays.Queries.GetDelayDashboardSource;

/// <summary>
/// Read model that feeds the Kraków delay dashboard charts. Mirrors the frontend
/// <c>DelayDashboardSource</c> seed shape so the client can build chart snapshots unchanged.
/// </summary>
public sealed record DelayDashboardSourceResponse
{
    public required DelayDashboardSeedDto Seed { get; init; }

    public required DelayedStopsRankingDto StopRanking { get; init; }
}

public sealed record DelayDashboardSeedDto
{
    public required string City { get; init; }

    public required string ScopeLabel { get; init; }

    public required DateRangeDto AvailableDateRange { get; init; }

    public required DateRangeDto DefaultDateRange { get; init; }

    public required IReadOnlyList<RouteGroupDto> RouteGroups { get; init; }

    public required IReadOnlyList<StopDto> Stops { get; init; }

    public required IReadOnlyList<TimeSlotDto> TimeSlots { get; init; }

    public required IReadOnlyList<DateProfileDto> DateProfiles { get; init; }

    public required IReadOnlyList<RouteProfileDto> RouteProfiles { get; init; }
}

public sealed record DateRangeDto
{
    public required string Start { get; init; }

    public required string End { get; init; }
}

public sealed record RouteGroupDto
{
    public required string GroupId { get; init; }

    public required string Label { get; init; }

    public required string Description { get; init; }

    public required IReadOnlyList<RouteDto> Routes { get; init; }
}

public sealed record RouteDto
{
    public required string RouteId { get; init; }

    public required string RouteName { get; init; }

    public required string ShortName { get; init; }

    public required string BadgeLabel { get; init; }

    public required string Color { get; init; }

    public required string Mode { get; init; }

    public required string ServiceType { get; init; }
}

public sealed record StopDto
{
    public required string StopId { get; init; }

    public required string StopName { get; init; }

    public required double Lat { get; init; }

    public required double Lon { get; init; }

    public required double HotspotWeight { get; init; }

    public required IReadOnlyList<string> ServedRouteIds { get; init; }
}

public sealed record TimeSlotDto
{
    public required string Label { get; init; }

    public required int StartHour { get; init; }

    public required double TrafficLoad { get; init; }
}

public sealed record DateProfileDto
{
    public required string Date { get; init; }

    public required string DayLabel { get; init; }

    public required string DayShortLabel { get; init; }

    public required double NetworkPressure { get; init; }

    public required string Note { get; init; }
}

public sealed record RouteProfileDto
{
    public required string RouteId { get; init; }

    public required double BaseDelayMinutes { get; init; }

    public required double SlotSensitivity { get; init; }

    public required double StopSensitivity { get; init; }

    public required double DaySensitivity { get; init; }

    public required double WeekendModifier { get; init; }

    public required double Volatility { get; init; }

    public required IReadOnlyDictionary<string, double> SlotBoosts { get; init; }

    public required IReadOnlyDictionary<string, double> StopBoosts { get; init; }
}

public sealed record DelayedStopsRankingDto
{
    public required string Chart { get; init; }

    public required string Title { get; init; }

    public required IReadOnlyList<DelayedStopRankingEntryDto> Data { get; init; }
}

public sealed record DelayedStopRankingEntryDto
{
    public required string StopId { get; init; }

    public required string StopName { get; init; }

    public required string District { get; init; }

    public required string InterchangeType { get; init; }

    public required double ReferenceDelayMinutes { get; init; }

    public required double ReferenceDelayedTripsPercent { get; init; }

    public required int ReferenceSampleSize { get; init; }
}
