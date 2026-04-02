namespace BusApp.Application.DelayReports.Common;

public sealed record DateRangeDto
{
    public DateOnly Start { get; init; }
    public DateOnly End { get; init; }
}

public sealed record DelayDashboardFiltersDto
{
    public IReadOnlyCollection<string> SelectedRouteIds { get; init; } = Array.Empty<string>();
    public DateRangeDto DateRange { get; init; } = new();
}

public sealed record DelayRouteDto
{
    public string RouteId { get; init; } = string.Empty;
    public string RouteName { get; init; } = string.Empty;
    public string ShortName { get; init; } = string.Empty;
    public string BadgeLabel { get; init; } = string.Empty;
    public string Color { get; init; } = string.Empty;
    public string Mode { get; init; } = string.Empty;
    public string ServiceType { get; init; } = string.Empty;
}

public sealed record DelayRouteGroupDto
{
    public string GroupId { get; init; } = string.Empty;
    public string Label { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public IReadOnlyList<DelayRouteDto> Routes { get; init; } = Array.Empty<DelayRouteDto>();
}

public sealed record DelayDashboardCatalogDto
{
    public string City { get; init; } = string.Empty;
    public string ScopeLabel { get; init; } = string.Empty;
    public DateRangeDto AvailableDateRange { get; init; } = new();
    public DateRangeDto DefaultDateRange { get; init; } = new();
    public IReadOnlyList<DelayRouteGroupDto> RouteGroups { get; init; } = Array.Empty<DelayRouteGroupDto>();
}

public sealed record StopHeatmapDatumDto
{
    public string StopId { get; init; } = string.Empty;
    public string StopName { get; init; } = string.Empty;
    public double Lat { get; init; }
    public double Lon { get; init; }
    public double Value { get; init; }
    public int SampleSize { get; init; }
}

public sealed record MapViewportDto
{
    public double Lat { get; init; }
    public double Lon { get; init; }
    public int Zoom { get; init; }
}

public sealed record StopHeatmapChartDto
{
    public string Chart { get; init; } = "stop-heatmap";
    public string Title { get; init; } = string.Empty;
    public string Metric { get; init; } = string.Empty;
    public MapViewportDto Center { get; init; } = new();
    public IReadOnlyList<StopHeatmapDatumDto> Data { get; init; } = Array.Empty<StopHeatmapDatumDto>();
}

public sealed record WeekHourHeatmapCellDto
{
    public string Day { get; init; } = string.Empty;
    public string HourRange { get; init; } = string.Empty;
    public double Value { get; init; }
}

public sealed record WeekHourHeatmapChartDto
{
    public string Chart { get; init; } = "week-hour-heatmap";
    public string Title { get; init; } = string.Empty;
    public IReadOnlyList<string> Days { get; init; } = Array.Empty<string>();
    public IReadOnlyList<string> HourRanges { get; init; } = Array.Empty<string>();
    public IReadOnlyList<WeekHourHeatmapCellDto> Values { get; init; } = Array.Empty<WeekHourHeatmapCellDto>();
}

public sealed record DelayLinePointDto
{
    public DateTime Timestamp { get; init; }
    public double DelayMinutes { get; init; }
}

public sealed record DelayLineSeriesDto
{
    public string RouteId { get; init; } = string.Empty;
    public string RouteName { get; init; } = string.Empty;
    public IReadOnlyList<DelayLinePointDto> Data { get; init; } = Array.Empty<DelayLinePointDto>();
}

public sealed record DelayLineChartDto
{
    public string Chart { get; init; } = "line";
    public string Title { get; init; } = string.Empty;
    public IReadOnlyList<DelayLineSeriesDto> Series { get; init; } = Array.Empty<DelayLineSeriesDto>();
}

public sealed record HistogramBinDto
{
    public string Range { get; init; } = string.Empty;
    public int Count { get; init; }
}

public sealed record DelayHistogramChartDto
{
    public string Chart { get; init; } = "histogram";
    public string Title { get; init; } = string.Empty;
    public IReadOnlyList<HistogramBinDto> Bins { get; init; } = Array.Empty<HistogramBinDto>();
}

public sealed record DelayedRouteRankingEntryDto
{
    public string RouteId { get; init; } = string.Empty;
    public string RouteName { get; init; } = string.Empty;
    public double AvgDelayMinutes { get; init; }
    public double DelayedTripsPercent { get; init; }
    public int SampleSize { get; init; }
}

public sealed record DelayedRoutesRankingChartDto
{
    public string Chart { get; init; } = "ranking";
    public string Title { get; init; } = string.Empty;
    public IReadOnlyList<DelayedRouteRankingEntryDto> Data { get; init; } = Array.Empty<DelayedRouteRankingEntryDto>();
}

public sealed record DelayedStopRankingEntryDto
{
    public string StopId { get; init; } = string.Empty;
    public string StopName { get; init; } = string.Empty;
    public string District { get; init; } = string.Empty;
    public string InterchangeType { get; init; } = string.Empty;
    public double AvgDelayMinutes { get; init; }
    public double DelayedTripsPercent { get; init; }
    public int SampleSize { get; init; }
}

public sealed record DelayedStopsRankingChartDto
{
    public string Chart { get; init; } = "stop-ranking";
    public string Title { get; init; } = string.Empty;
    public IReadOnlyList<DelayedStopRankingEntryDto> Data { get; init; } = Array.Empty<DelayedStopRankingEntryDto>();
}

public sealed record CurrentUserProfileDto
{
    public string FullName { get; init; } = string.Empty;
    public string RoleLabel { get; init; } = string.Empty;
    public string Email { get; init; } = string.Empty;
    public string Department { get; init; } = string.Empty;
    public string MonitoredArea { get; init; } = string.Empty;
    public IReadOnlyList<string> PreferredViews { get; init; } = Array.Empty<string>();
    public DateTime LastLoginAt { get; init; }
    public string AvatarInitials { get; init; } = string.Empty;
}

public sealed record CurrentUserSessionDto
{
    public bool IsAuthenticated { get; init; }
    public CurrentUserProfileDto? Profile { get; init; }
}
