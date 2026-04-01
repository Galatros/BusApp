namespace BusApp.Application.DelayAnalytics.Queries.GetDelayDashboard;

public class DelayDashboardVm
{
    public required DelayDatasetBoundsDto Bounds { get; init; }

    public required DelayFilterSelectionDto EffectiveFilters { get; init; }

    public IReadOnlyList<string> AvailableRoutes { get; init; } = [];

    public IReadOnlyList<DelayHistogramItemDto> TopDelayedRoutes { get; init; } = [];

    public IReadOnlyList<DelayedTripDto> TopDelayedTrips { get; init; } = [];

    public IReadOnlyList<DelayStopPointDto> MapStops { get; init; } = [];
}

public class DelayDatasetBoundsDto
{
    public required DateTime AvailableFrom { get; init; }

    public required DateTime AvailableTo { get; init; }

    public required DateTime DefaultFrom { get; init; }

    public required DateTime DefaultTo { get; init; }
}

public class DelayFilterSelectionDto
{
    public required DateTime From { get; init; }

    public required DateTime To { get; init; }

    public string? RouteShortName { get; init; }
}

public class DelayHistogramItemDto
{
    public required string RouteShortName { get; init; }

    public required double AverageDelaySeconds { get; init; }

    public required int ObservationCount { get; init; }
}

public class DelayedTripDto
{
    public required string UniqueTripKey { get; init; }

    public required string TripId { get; init; }

    public required string RouteShortName { get; init; }

    public required string Headsign { get; init; }

    public required double AverageDelaySeconds { get; init; }

    public required int ObservationCount { get; init; }
}

public class DelayStopPointDto
{
    public required string StopId { get; init; }

    public required string StopName { get; init; }

    public required double Latitude { get; init; }

    public required double Longitude { get; init; }

    public required double AverageDelaySeconds { get; init; }

    public required int ObservationCount { get; init; }
}
