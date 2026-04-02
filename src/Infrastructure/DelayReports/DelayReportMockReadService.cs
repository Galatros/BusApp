using System.Text.Json;
using BusApp.Application.DelayReports.Common;
using BusApp.Application.DelayReports.Common.Interfaces;
using Microsoft.Extensions.Logging;

namespace BusApp.Infrastructure.DelayReports;

public sealed class DelayReportMockReadService : IDelayReportReadService
{
    private static readonly JsonSerializerOptions SerializerOptions = new(JsonSerializerDefaults.Web);
    private static readonly string[] OrderedDays = ["Pon", "Wt", "Sr", "Czw", "Pt", "Sob", "Ndz"];
    private static readonly HistogramBinDefinition[] HistogramBins =
    [
        new("< -2", double.NegativeInfinity, -2),
        new("-2 do 0", -2, 0),
        new("0 do 2", 0, 2),
        new("2 do 4", 2, 4),
        new("4 do 6", 4, 6),
        new("6 do 8", 6, 8),
        new("8 do 10", 8, 10),
        new("> 10", 10, double.PositiveInfinity)
    ];

    private readonly DelayReportsMockOptions _options;
    private readonly ILogger<DelayReportMockReadService> _logger;
    private readonly Lazy<Task<DelayReportMockState>> _stateLoader;
    private readonly Lazy<Task<CurrentUserSessionDto>> _currentUserLoader;

    public DelayReportMockReadService(DelayReportsMockOptions options, ILogger<DelayReportMockReadService> logger)
    {
        _options = options;
        _logger = logger;
        _stateLoader = new Lazy<Task<DelayReportMockState>>(LoadStateAsync);
        _currentUserLoader = new Lazy<Task<CurrentUserSessionDto>>(LoadCurrentUserSessionAsync);
    }

    public async Task<DelayDashboardCatalogDto> GetCatalogAsync(CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        return (await _stateLoader.Value).Catalog;
    }

    public async Task<CurrentUserSessionDto> GetCurrentUserSessionAsync(CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        return await _currentUserLoader.Value;
    }

    public async Task<StopHeatmapChartDto> GetStopHeatmapAsync(DelayDashboardFiltersDto filters, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var state = await _stateLoader.Value;
        var normalizedFilters = NormalizeFilters(filters, state);
        var observations = ApplyFilters(state.Observations, normalizedFilters);

        var observationsByStopId = observations
            .GroupBy(observation => observation.StopId)
            .ToDictionary(group => group.Key, group => group.ToList());

        return new StopHeatmapChartDto
        {
            Title = "Heatmapa opoznien na przystankach w Krakowie",
            Metric = "medianDelayMinutes",
            Center = new MapViewportDto
            {
                Lat = 50.0619,
                Lon = 19.9368,
                Zoom = 12
            },
            Data = state.Stops
                .Select(stop =>
                {
                    if (!observationsByStopId.TryGetValue(stop.StopId, out var stopObservations) || stopObservations.Count == 0)
                    {
                        return null;
                    }

                    return new StopHeatmapDatumDto
                    {
                        StopId = stop.StopId,
                        StopName = stop.StopName,
                        Lat = stop.Lat,
                        Lon = stop.Lon,
                        Value = RoundToSingleDecimal(Median(stopObservations.Select(observation => observation.DelayMinutes))),
                        SampleSize = stopObservations.Count
                    };
                })
                .Where(stop => stop is not null)
                .Cast<StopHeatmapDatumDto>()
                .ToArray()
        };
    }

    public async Task<WeekHourHeatmapChartDto> GetWeekHeatmapAsync(DelayDashboardFiltersDto filters, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var state = await _stateLoader.Value;
        var normalizedFilters = NormalizeFilters(filters, state);
        var observations = ApplyFilters(state.Observations, normalizedFilters);

        if (observations.Count == 0)
        {
            return new WeekHourHeatmapChartDto
            {
                Title = "Opoznienia wedlug dnia tygodnia i pory dnia",
                Days = OrderedDays,
                HourRanges = state.TimeSlots.Select(slot => slot.Label).ToArray(),
                Values = Array.Empty<WeekHourHeatmapCellDto>()
            };
        }

        var valuesByKey = observations
            .GroupBy(observation => $"{observation.DayShortLabel}-{observation.HourRange}")
            .ToDictionary(group => group.Key, group => group.ToList());

        return new WeekHourHeatmapChartDto
        {
            Title = "Opoznienia wedlug dnia tygodnia i pory dnia",
            Days = OrderedDays,
            HourRanges = state.TimeSlots.Select(slot => slot.Label).ToArray(),
            Values = state.TimeSlots
                .SelectMany(slot =>
                    OrderedDays.Select(day =>
                    {
                        valuesByKey.TryGetValue($"{day}-{slot.Label}", out var cellObservations);

                        return new WeekHourHeatmapCellDto
                        {
                            Day = day,
                            HourRange = slot.Label,
                            Value = RoundToSingleDecimal(Average(cellObservations?.Select(observation => observation.DelayMinutes)))
                        };
                    }))
                .ToArray()
        };
    }

    public async Task<DelayLineChartDto> GetLineChartAsync(DelayDashboardFiltersDto filters, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var state = await _stateLoader.Value;
        var normalizedFilters = NormalizeFilters(filters, state);
        var observations = ApplyFilters(state.Observations, normalizedFilters);
        var selectedRoutes = GetCatalogOrderedRoutes(state, normalizedFilters.SelectedRouteIds).Take(5).ToArray();

        return new DelayLineChartDto
        {
            Title = "Srednie opoznienie wybranych linii w ciagu dnia",
            Series = selectedRoutes
                .Select(route =>
                {
                    var routeObservations = observations
                        .Where(observation => observation.RouteId == route.RouteId)
                        .ToArray();

                    if (routeObservations.Length == 0)
                    {
                        return null;
                    }

                    return new DelayLineSeriesDto
                    {
                        RouteId = route.RouteId,
                        RouteName = route.RouteName,
                        Data = state.TimeSlots
                            .Select(slot =>
                            {
                                var slotObservations = routeObservations
                                    .Where(observation => observation.HourRange == slot.Label)
                                    .Select(observation => observation.DelayMinutes);

                                return new DelayLinePointDto
                                {
                                    Timestamp = normalizedFilters.DateRange.End.ToDateTime(new TimeOnly(slot.StartHour, 0)),
                                    DelayMinutes = RoundToSingleDecimal(Average(slotObservations))
                                };
                            })
                            .ToArray()
                    };
                })
                .Where(series => series is not null)
                .Cast<DelayLineSeriesDto>()
                .ToArray()
        };
    }

    public async Task<DelayHistogramChartDto> GetHistogramAsync(DelayDashboardFiltersDto filters, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var state = await _stateLoader.Value;
        var normalizedFilters = NormalizeFilters(filters, state);
        var observations = ApplyFilters(state.Observations, normalizedFilters);

        return new DelayHistogramChartDto
        {
            Title = "Rozklad opoznien dla wszystkich obserwacji",
            Bins = HistogramBins
                .Select(bin => new HistogramBinDto
                {
                    Range = bin.Label,
                    Count = observations.Count(observation => observation.DelayMinutes >= bin.Min && observation.DelayMinutes < bin.Max)
                })
                .ToArray()
        };
    }

    public async Task<DelayedRoutesRankingChartDto> GetRoutesRankingAsync(DelayDashboardFiltersDto filters, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var state = await _stateLoader.Value;
        var normalizedFilters = NormalizeFilters(filters, state);
        var observations = ApplyFilters(state.Observations, normalizedFilters);
        var observationsByRouteId = observations
            .GroupBy(observation => observation.RouteId)
            .ToDictionary(group => group.Key, group => group.ToArray());

        return new DelayedRoutesRankingChartDto
        {
            Title = "Najbardziej opoznione linie",
            Data = state.Routes
                .Select(route =>
                {
                    if (!observationsByRouteId.TryGetValue(route.RouteId, out var routeObservations) || routeObservations.Length == 0)
                    {
                        return null;
                    }

                    return new DelayedRouteRankingEntryDto
                    {
                        RouteId = route.RouteId,
                        RouteName = route.RouteName,
                        AvgDelayMinutes = RoundToSingleDecimal(Average(routeObservations.Select(observation => observation.DelayMinutes))),
                        DelayedTripsPercent = RoundToSingleDecimal(
                            routeObservations.Count(observation => observation.DelayMinutes > 2) * 100d / routeObservations.Length),
                        SampleSize = routeObservations.Length
                    };
                })
                .Where(route => route is not null)
                .Cast<DelayedRouteRankingEntryDto>()
                .OrderByDescending(route => route.AvgDelayMinutes)
                .Take(5)
                .ToArray()
        };
    }

    public async Task<DelayedStopsRankingChartDto> GetStopsRankingAsync(DelayDashboardFiltersDto filters, CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();
        var state = await _stateLoader.Value;
        var normalizedFilters = NormalizeFilters(filters, state);
        var observations = ApplyFilters(state.Observations, normalizedFilters);
        var observationsByStopId = observations
            .GroupBy(observation => observation.StopId)
            .ToDictionary(group => group.Key, group => group.ToArray());

        return new DelayedStopsRankingChartDto
        {
            Title = state.StopRankingSeed.Title,
            Data = state.StopRankingSeed.Data
                .Select(stopSeed =>
                {
                    if (!observationsByStopId.TryGetValue(stopSeed.StopId, out var stopObservations) || stopObservations.Length == 0)
                    {
                        return null;
                    }

                    return new DelayedStopRankingEntryCandidate(
                        new DelayedStopRankingEntryDto
                        {
                            StopId = stopSeed.StopId,
                            StopName = stopSeed.StopName,
                            District = stopSeed.District,
                            InterchangeType = stopSeed.InterchangeType,
                            AvgDelayMinutes = RoundToSingleDecimal(Average(stopObservations.Select(observation => observation.DelayMinutes))),
                            DelayedTripsPercent = RoundToSingleDecimal(
                                stopObservations.Count(observation => observation.DelayMinutes > 2) * 100d / stopObservations.Length),
                            SampleSize = stopObservations.Length
                        },
                        stopSeed.ReferenceDelayMinutes);
                })
                .Where(stop => stop is not null)
                .Cast<DelayedStopRankingEntryCandidate>()
                .OrderByDescending(stop => stop.Entry.AvgDelayMinutes)
                .ThenByDescending(stop => stop.ReferenceDelayMinutes)
                .Take(5)
                .Select(stop => stop.Entry)
                .ToArray()
        };
    }

    private async Task<DelayReportMockState> LoadStateAsync()
    {
        var dashboardSeed = await DeserializeAsync<DelayDashboardSeedModel>(_options.DashboardSeedPath);
        var stopRankingSeed = await DeserializeAsync<DelayedStopsRankingSeedModel>(_options.StopRankingSeedPath);

        var routeGroups = dashboardSeed.RouteGroups
            .Select(group => new DelayRouteGroupDto
            {
                GroupId = group.GroupId,
                Label = group.Label,
                Description = group.Description,
                Routes = group.Routes
                    .Select(route => new DelayRouteDto
                    {
                        RouteId = route.RouteId,
                        RouteName = route.RouteName,
                        ShortName = route.ShortName,
                        BadgeLabel = route.BadgeLabel,
                        Color = route.Color,
                        Mode = route.Mode,
                        ServiceType = route.ServiceType
                    })
                    .ToArray()
            })
            .ToArray();

        var catalog = new DelayDashboardCatalogDto
        {
            City = dashboardSeed.City,
            ScopeLabel = dashboardSeed.ScopeLabel,
            AvailableDateRange = new DateRangeDto
            {
                Start = DateOnly.Parse(dashboardSeed.AvailableDateRange.Start),
                End = DateOnly.Parse(dashboardSeed.AvailableDateRange.End)
            },
            DefaultDateRange = new DateRangeDto
            {
                Start = DateOnly.Parse(dashboardSeed.DefaultDateRange.Start),
                End = DateOnly.Parse(dashboardSeed.DefaultDateRange.End)
            },
            RouteGroups = routeGroups
        };

        var routes = routeGroups.SelectMany(group => group.Routes).ToArray();
        var observations = CreateObservations(dashboardSeed);

        _logger.LogInformation(
            "Loaded mock delay report seed from {SeedPath}. Prepared {RouteCount} routes, {StopCount} stops and {ObservationCount} observations.",
            _options.DashboardSeedPath,
            routes.Length,
            dashboardSeed.Stops.Length,
            observations.Count);

        return new DelayReportMockState(
            catalog,
            routes,
            dashboardSeed.Stops,
            dashboardSeed.TimeSlots,
            stopRankingSeed,
            observations);
    }

    private async Task<CurrentUserSessionDto> LoadCurrentUserSessionAsync()
    {
        return await DeserializeAsync<CurrentUserSessionDto>(_options.CurrentUserSessionPath);
    }

    private async Task<TModel> DeserializeAsync<TModel>(string path)
    {
        if (!File.Exists(path))
        {
            throw new FileNotFoundException($"Mock delay report file was not found: {path}", path);
        }

        await using var stream = File.OpenRead(path);
        var model = await JsonSerializer.DeserializeAsync<TModel>(stream, SerializerOptions);
        return Guard.Against.Null(model, message: $"Failed to deserialize mock delay report file: {path}");
    }

    private static List<DelayObservation> CreateObservations(DelayDashboardSeedModel seed)
    {
        var profilesByRouteId = seed.RouteProfiles.ToDictionary(profile => profile.RouteId, profile => profile);
        var observations = new List<DelayObservation>();

        foreach (var dateProfile in seed.DateProfiles)
        {
            var normalizedDayShortLabel = NormalizeDayShortLabel(dateProfile.DayShortLabel);
            var isWeekend = normalizedDayShortLabel is "Sob" or "Ndz";
            var date = DateOnly.Parse(dateProfile.Date);

            foreach (var stop in seed.Stops)
            {
                foreach (var routeId in stop.ServedRouteIds)
                {
                    if (!profilesByRouteId.TryGetValue(routeId, out var profile))
                    {
                        continue;
                    }

                    foreach (var timeSlot in seed.TimeSlots)
                    {
                        var slotBoost = profile.SlotBoosts.TryGetValue(timeSlot.Label, out var slotValue) ? slotValue : 0;
                        var stopBoost = profile.StopBoosts.TryGetValue(stop.StopId, out var stopValue) ? stopValue : 0;
                        var noise = (HashToNoise(routeId, stop.StopId, dateProfile.Date, timeSlot.Label) - 0.5d) * profile.Volatility * 2.4d;

                        var delayMinutes =
                            profile.BaseDelayMinutes +
                            timeSlot.TrafficLoad * profile.SlotSensitivity +
                            stop.HotspotWeight * profile.StopSensitivity +
                            dateProfile.NetworkPressure * profile.DaySensitivity +
                            slotBoost +
                            stopBoost +
                            (isWeekend ? profile.WeekendModifier : 0) +
                            noise -
                            1.3d;

                        observations.Add(new DelayObservation(
                            routeId,
                            stop.StopId,
                            date,
                            date.ToDateTime(new TimeOnly(timeSlot.StartHour, 0)),
                            normalizedDayShortLabel,
                            timeSlot.Label,
                            RoundToSingleDecimal(Math.Clamp(delayMinutes, -2.8d, 11.9d))));
                    }
                }
            }
        }

        return observations;
    }

    private static DelayDashboardFiltersDto NormalizeFilters(DelayDashboardFiltersDto filters, DelayReportMockState state)
    {
        var allRouteIds = state.Routes.Select(route => route.RouteId).ToHashSet(StringComparer.OrdinalIgnoreCase);
        var defaultFiltersRequested =
            filters.SelectedRouteIds.Count == 0 &&
            filters.DateRange.Start == default &&
            filters.DateRange.End == default;

        var selectedRouteIds = defaultFiltersRequested
            ? state.Routes.Select(route => route.RouteId).ToArray()
            : filters.SelectedRouteIds.Where(routeId => allRouteIds.Contains(routeId)).ToArray();

        var requestedStart = filters.DateRange.Start == default ? state.Catalog.DefaultDateRange.Start : filters.DateRange.Start;
        var requestedEnd = filters.DateRange.End == default ? state.Catalog.DefaultDateRange.End : filters.DateRange.End;

        if (requestedStart > requestedEnd)
        {
            (requestedStart, requestedEnd) = (requestedEnd, requestedStart);
        }

        return new DelayDashboardFiltersDto
        {
            SelectedRouteIds = selectedRouteIds,
            DateRange = new DateRangeDto
            {
                Start = requestedStart < state.Catalog.AvailableDateRange.Start
                    ? state.Catalog.AvailableDateRange.Start
                    : requestedStart,
                End = requestedEnd > state.Catalog.AvailableDateRange.End
                    ? state.Catalog.AvailableDateRange.End
                    : requestedEnd
            }
        };
    }

    private static List<DelayObservation> ApplyFilters(
        IReadOnlyCollection<DelayObservation> observations,
        DelayDashboardFiltersDto filters)
    {
        var selectedRouteIds = filters.SelectedRouteIds.ToHashSet(StringComparer.OrdinalIgnoreCase);

        return observations
            .Where(observation =>
                selectedRouteIds.Contains(observation.RouteId) &&
                observation.Date >= filters.DateRange.Start &&
                observation.Date <= filters.DateRange.End)
            .ToList();
    }

    private static IReadOnlyList<DelayRouteDto> GetCatalogOrderedRoutes(DelayReportMockState state, IEnumerable<string> routeIds)
    {
        var routeIdSet = routeIds.ToHashSet(StringComparer.OrdinalIgnoreCase);
        return state.Routes.Where(route => routeIdSet.Contains(route.RouteId)).ToArray();
    }

    private static string NormalizeDayShortLabel(string value) =>
        value switch
        {
            "Śr" => "Sr",
            _ => value
        };

    private static double HashToNoise(params string[] tokens)
    {
        var seed = string.Join("|", tokens);
        var hash = 0;

        foreach (var character in seed)
        {
            hash = (hash * 33 + character) % 1_000_003;
        }

        return (hash % 1_000) / 1_000d;
    }

    private static double RoundToSingleDecimal(double value) => Math.Round(value, 1, MidpointRounding.AwayFromZero);

    private static double Average(IEnumerable<double>? values)
    {
        if (values is null)
        {
            return 0;
        }

        var materializedValues = values.ToArray();
        return materializedValues.Length == 0 ? 0 : materializedValues.Average();
    }

    private static double Median(IEnumerable<double> values)
    {
        var orderedValues = values.OrderBy(value => value).ToArray();

        if (orderedValues.Length == 0)
        {
            return 0;
        }

        var middleIndex = orderedValues.Length / 2;

        if (orderedValues.Length % 2 == 0)
        {
            return (orderedValues[middleIndex - 1] + orderedValues[middleIndex]) / 2d;
        }

        return orderedValues[middleIndex];
    }

    private sealed record DelayReportMockState(
        DelayDashboardCatalogDto Catalog,
        IReadOnlyList<DelayRouteDto> Routes,
        IReadOnlyList<DelayStopModel> Stops,
        IReadOnlyList<DelayTimeSlotModel> TimeSlots,
        DelayedStopsRankingSeedModel StopRankingSeed,
        IReadOnlyList<DelayObservation> Observations);

    private sealed record DelayObservation(
        string RouteId,
        string StopId,
        DateOnly Date,
        DateTime Timestamp,
        string DayShortLabel,
        string HourRange,
        double DelayMinutes);

    private sealed record DelayedStopRankingEntryCandidate(DelayedStopRankingEntryDto Entry, double ReferenceDelayMinutes);

    private sealed record HistogramBinDefinition(string Label, double Min, double Max);
}

internal sealed record DelayDashboardSeedModel
{
    public string City { get; init; } = string.Empty;
    public string ScopeLabel { get; init; } = string.Empty;
    public DateRangeSeedModel AvailableDateRange { get; init; } = new();
    public DateRangeSeedModel DefaultDateRange { get; init; } = new();
    public DelayRouteGroupModel[] RouteGroups { get; init; } = Array.Empty<DelayRouteGroupModel>();
    public DelayStopModel[] Stops { get; init; } = Array.Empty<DelayStopModel>();
    public DelayTimeSlotModel[] TimeSlots { get; init; } = Array.Empty<DelayTimeSlotModel>();
    public DelayDateProfileModel[] DateProfiles { get; init; } = Array.Empty<DelayDateProfileModel>();
    public RouteDelayProfileModel[] RouteProfiles { get; init; } = Array.Empty<RouteDelayProfileModel>();
}

internal sealed record DateRangeSeedModel
{
    public string Start { get; init; } = string.Empty;
    public string End { get; init; } = string.Empty;
}

internal sealed record DelayRouteGroupModel
{
    public string GroupId { get; init; } = string.Empty;
    public string Label { get; init; } = string.Empty;
    public string Description { get; init; } = string.Empty;
    public DelayRouteModel[] Routes { get; init; } = Array.Empty<DelayRouteModel>();
}

internal sealed record DelayRouteModel
{
    public string RouteId { get; init; } = string.Empty;
    public string RouteName { get; init; } = string.Empty;
    public string ShortName { get; init; } = string.Empty;
    public string BadgeLabel { get; init; } = string.Empty;
    public string Color { get; init; } = string.Empty;
    public string Mode { get; init; } = string.Empty;
    public string ServiceType { get; init; } = string.Empty;
}

internal sealed record DelayStopModel
{
    public string StopId { get; init; } = string.Empty;
    public string StopName { get; init; } = string.Empty;
    public double Lat { get; init; }
    public double Lon { get; init; }
    public double HotspotWeight { get; init; }
    public string[] ServedRouteIds { get; init; } = Array.Empty<string>();
}

internal sealed record DelayTimeSlotModel
{
    public string Label { get; init; } = string.Empty;
    public int StartHour { get; init; }
    public double TrafficLoad { get; init; }
}

internal sealed record DelayDateProfileModel
{
    public string Date { get; init; } = string.Empty;
    public string DayShortLabel { get; init; } = string.Empty;
    public double NetworkPressure { get; init; }
}

internal sealed record RouteDelayProfileModel
{
    public string RouteId { get; init; } = string.Empty;
    public double BaseDelayMinutes { get; init; }
    public double SlotSensitivity { get; init; }
    public double StopSensitivity { get; init; }
    public double DaySensitivity { get; init; }
    public double WeekendModifier { get; init; }
    public double Volatility { get; init; }
    public Dictionary<string, double> SlotBoosts { get; init; } = new(StringComparer.OrdinalIgnoreCase);
    public Dictionary<string, double> StopBoosts { get; init; } = new(StringComparer.OrdinalIgnoreCase);
}

internal sealed record DelayedStopsRankingSeedModel
{
    public string Title { get; init; } = string.Empty;
    public DelayedStopRankingSeedEntryModel[] Data { get; init; } = Array.Empty<DelayedStopRankingSeedEntryModel>();
}

internal sealed record DelayedStopRankingSeedEntryModel
{
    public string StopId { get; init; } = string.Empty;
    public string StopName { get; init; } = string.Empty;
    public string District { get; init; } = string.Empty;
    public string InterchangeType { get; init; } = string.Empty;
    public double ReferenceDelayMinutes { get; init; }
}
