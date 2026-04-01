using System.Diagnostics;
using System.Globalization;
using System.Runtime.InteropServices;
using System.Text;
using BusApp.Application.Common.Interfaces;
using BusApp.Application.DelayAnalytics.Queries.GetDelayDashboard;
using Microsoft.Extensions.Logging;

namespace BusApp.Infrastructure.DelayAnalytics;

public sealed class DelayAnalyticsService : IDelayAnalyticsService
{
    private static readonly string[] RequiredColumns =
    [
        "UNIQUE_TRIP_KEY",
        "TRIP_ID",
        "TRIP_HEADSIGN",
        "ROUTE_SHORT_NAME",
        "STOP_ID",
        "STOP_NAME",
        "STOP_LAT",
        "STOP_LON",
        "STOP_SEQUENCE",
        "ACTUAL_ARRIVAL",
        "PLANNED_ARRIVAL",
        "DELAY_CALC"
    ];

    private readonly DelayAnalyticsOptions _options;
    private readonly ILogger<DelayAnalyticsService> _logger;
    private readonly SemaphoreSlim _loadLock = new(1, 1);

    private DelayDataset? _dataset;

    public DelayAnalyticsService(DelayAnalyticsOptions options, ILogger<DelayAnalyticsService> logger)
    {
        _options = options;
        _logger = logger;
    }

    public async Task<DelayDashboardVm> GetDashboardAsync(DateTime? from, DateTime? to, string? routeShortName, CancellationToken cancellationToken)
    {
        var dataset = await GetDatasetAsync(cancellationToken);
        var effectiveRoute = NormalizeRoute(routeShortName);

        if (!string.IsNullOrWhiteSpace(effectiveRoute) &&
            !dataset.AvailableRoutes.Contains(effectiveRoute, StringComparer.OrdinalIgnoreCase))
        {
            effectiveRoute = null;
        }

        var effectiveTo = ClampToDataset(ToMinutePrecision(to ?? dataset.Bounds.DefaultTo), dataset.Bounds.AvailableFrom, dataset.Bounds.AvailableTo);
        var effectiveFromCandidate = from is null ? dataset.Bounds.DefaultFrom : ToMinutePrecision(from.Value);
        var effectiveFrom = ClampToDataset(effectiveFromCandidate, dataset.Bounds.AvailableFrom, effectiveTo);

        if (effectiveFrom > effectiveTo)
        {
            effectiveFrom = effectiveTo;
        }

        var startMinuteKey = ToMinuteKey(effectiveFrom);
        var endMinuteKey = ToMinuteKey(effectiveTo);
        var startIndex = FindFirstBucketIndex(dataset.Buckets, startMinuteKey);

        var routeTotals = new Dictionary<string, DelayAccumulator>(StringComparer.OrdinalIgnoreCase);
        var tripTotals = new Dictionary<string, DelayAccumulator>(StringComparer.Ordinal);
        var stopTotals = new Dictionary<string, DelayAccumulator>(StringComparer.Ordinal);

        for (var index = startIndex; index < dataset.Buckets.Count; index++)
        {
            var bucket = dataset.Buckets[index];
            if (bucket.MinuteKey > endMinuteKey)
            {
                break;
            }

            MergeTotals(routeTotals, bucket.RouteAggregates);
            MergeTotals(tripTotals, bucket.TripAggregates);
            MergeStopTotals(stopTotals, bucket.StopAggregates, effectiveRoute);
        }

        var topRoutes = routeTotals
            .Select(static pair => new DelayHistogramItemDto
            {
                RouteShortName = pair.Key,
                AverageDelaySeconds = pair.Value.AverageDelaySeconds,
                ObservationCount = pair.Value.ObservationCount
            })
            .Where(static item => item.AverageDelaySeconds > 0)
            .OrderByDescending(static item => item.AverageDelaySeconds)
            .ThenByDescending(static item => item.ObservationCount)
            .Take(10)
            .ToList();

        var topTrips = tripTotals
            .Select(pair =>
            {
                var metadata = dataset.TripMetadata[pair.Key];
                return new DelayedTripDto
                {
                    UniqueTripKey = metadata.UniqueTripKey,
                    TripId = metadata.TripId,
                    RouteShortName = metadata.RouteShortName,
                    Headsign = metadata.Headsign,
                    AverageDelaySeconds = pair.Value.AverageDelaySeconds,
                    ObservationCount = pair.Value.ObservationCount
                };
            })
            .Where(static item => item.AverageDelaySeconds > 0)
            .OrderByDescending(static item => item.AverageDelaySeconds)
            .ThenByDescending(static item => item.ObservationCount)
            .Take(10)
            .ToList();

        var mapStops = stopTotals
            .Select(pair =>
            {
                var metadata = dataset.StopMetadata[pair.Key];
                return new DelayStopPointDto
                {
                    StopId = metadata.StopId,
                    StopName = metadata.StopName,
                    Latitude = metadata.Latitude,
                    Longitude = metadata.Longitude,
                    AverageDelaySeconds = pair.Value.AverageDelaySeconds,
                    ObservationCount = pair.Value.ObservationCount
                };
            })
            .Where(static item => item.AverageDelaySeconds > 0)
            .OrderByDescending(static item => item.AverageDelaySeconds)
            .ThenByDescending(static item => item.ObservationCount)
            .ToList();

        return new DelayDashboardVm
        {
            Bounds = dataset.Bounds,
            EffectiveFilters = new DelayFilterSelectionDto
            {
                From = effectiveFrom,
                To = effectiveTo,
                RouteShortName = effectiveRoute
            },
            AvailableRoutes = dataset.AvailableRoutes,
            TopDelayedRoutes = topRoutes,
            TopDelayedTrips = topTrips,
            MapStops = mapStops
        };
    }

    private async Task<DelayDataset> GetDatasetAsync(CancellationToken cancellationToken)
    {
        var csvFile = new FileInfo(_options.CsvPath);

        if (!csvFile.Exists)
        {
            throw new FileNotFoundException($"Delay CSV file was not found at '{csvFile.FullName}'.", csvFile.FullName);
        }

        var cachedDataset = _dataset;
        if (cachedDataset is not null &&
            string.Equals(cachedDataset.SourcePath, csvFile.FullName, StringComparison.OrdinalIgnoreCase) &&
            cachedDataset.LastWriteTimeUtc == csvFile.LastWriteTimeUtc)
        {
            return cachedDataset;
        }

        await _loadLock.WaitAsync(cancellationToken);
        try
        {
            cachedDataset = _dataset;
            if (cachedDataset is not null &&
                string.Equals(cachedDataset.SourcePath, csvFile.FullName, StringComparison.OrdinalIgnoreCase) &&
                cachedDataset.LastWriteTimeUtc == csvFile.LastWriteTimeUtc)
            {
                return cachedDataset;
            }

            var loadedDataset = await Task.Run(() => LoadDataset(csvFile, _options, cancellationToken), cancellationToken);
            _dataset = loadedDataset;

            return loadedDataset;
        }
        finally
        {
            _loadLock.Release();
        }
    }

    private DelayDataset LoadDataset(FileInfo csvFile, DelayAnalyticsOptions options, CancellationToken cancellationToken)
    {
        var stopwatch = Stopwatch.StartNew();
        var minuteBuckets = new Dictionary<long, MutableMinuteBucket>();
        var tripMetadata = new Dictionary<string, TripMetadata>(StringComparer.Ordinal);
        var stopMetadata = new Dictionary<string, StopMetadata>(StringComparer.Ordinal);
        var routes = new HashSet<string>(StringComparer.OrdinalIgnoreCase);
        var recentObservationKeys = new HashSet<ObservationFingerprint>();
        var recentObservationQueue = new Queue<ObservationFingerprint>();

        var availableFrom = DateTime.MaxValue;
        var availableTo = DateTime.MinValue;
        var parsedRows = 0;
        var aggregatedRows = 0;

        using var stream = new FileStream(
            csvFile.FullName,
            FileMode.Open,
            FileAccess.Read,
            FileShare.ReadWrite,
            bufferSize: 1 << 16,
            options: FileOptions.SequentialScan);
        using var reader = new StreamReader(stream, Encoding.UTF8, detectEncodingFromByteOrderMarks: true);

        var header = reader.ReadLine();
        Guard.Against.NullOrWhiteSpace(header, message: "Delay CSV file is empty.");

        var headerColumns = header.Split(',');
        var columnIndexes = BuildColumnIndexes(headerColumns);

        while (!reader.EndOfStream)
        {
            cancellationToken.ThrowIfCancellationRequested();

            var line = reader.ReadLine();
            if (string.IsNullOrWhiteSpace(line))
            {
                continue;
            }

            parsedRows++;

            var columns = line.Split(',');
            if (columns.Length < headerColumns.Length)
            {
                continue;
            }

            if (!TryCreateObservation(columns, columnIndexes, out var observation))
            {
                continue;
            }

            if (!RememberObservation(options, recentObservationKeys, recentObservationQueue, observation!.Fingerprint))
            {
                continue;
            }

            aggregatedRows++;
            routes.Add(observation.RouteShortName);

            tripMetadata.TryAdd(
                observation.UniqueTripKey,
                new TripMetadata(
                    observation.UniqueTripKey,
                    observation.TripId,
                    observation.RouteShortName,
                    observation.Headsign));

            stopMetadata.TryAdd(
                observation.StopId,
                new StopMetadata(
                    observation.StopId,
                    observation.StopName,
                    observation.Latitude,
                    observation.Longitude));

            var minuteKey = ToMinuteKey(observation.ActualArrival);
            ref var bucket = ref CollectionsMarshal.GetValueRefOrAddDefault(minuteBuckets, minuteKey, out var exists);
            if (!exists || bucket is null)
            {
                bucket = new MutableMinuteBucket(minuteKey);
            }

            bucket.AddRouteDelay(observation.RouteShortName, observation.DelaySeconds);
            bucket.AddTripDelay(observation.UniqueTripKey, observation.DelaySeconds);
            bucket.AddStopDelay(observation.RouteShortName, observation.StopId, observation.DelaySeconds);

            if (observation.ActualArrival < availableFrom)
            {
                availableFrom = observation.ActualArrival;
            }

            if (observation.ActualArrival > availableTo)
            {
                availableTo = observation.ActualArrival;
            }
        }

        if (aggregatedRows == 0)
        {
            throw new InvalidOperationException("Delay CSV file does not contain any usable observations.");
        }

        var availableFromMinute = ToMinutePrecision(availableFrom);
        var availableToMinute = ToMinutePrecision(availableTo);
        var defaultWindow = TimeSpan.FromMinutes(Math.Max(1, options.DefaultWindowMinutes));
        var defaultFrom = ToMinutePrecision(availableToMinute - defaultWindow);
        if (defaultFrom < availableFromMinute)
        {
            defaultFrom = availableFromMinute;
        }

        var bounds = new DelayDatasetBoundsDto
        {
            AvailableFrom = availableFromMinute,
            AvailableTo = availableToMinute,
            DefaultFrom = defaultFrom,
            DefaultTo = availableToMinute
        };

        var buckets = minuteBuckets
            .OrderBy(static pair => pair.Key)
            .Select(static pair => pair.Value.ToImmutable())
            .ToList();

        var dataset = new DelayDataset(
            csvFile.FullName,
            csvFile.LastWriteTimeUtc,
            bounds,
            routes.OrderBy(static route => route, StringComparer.OrdinalIgnoreCase).ToList(),
            buckets,
            tripMetadata,
            stopMetadata);

        stopwatch.Stop();
        _logger.LogInformation(
            "Loaded delay analytics dataset from {CsvPath}. Parsed {ParsedRows} rows and aggregated {AggregatedRows} observations into {BucketCount} minute buckets in {ElapsedMilliseconds} ms.",
            csvFile.FullName,
            parsedRows,
            aggregatedRows,
            buckets.Count,
            stopwatch.ElapsedMilliseconds);

        return dataset;
    }

    private static bool TryCreateObservation(string[] columns, IReadOnlyDictionary<string, int> columnIndexes, out DelayObservation? observation)
    {
        observation = default;

        var uniqueTripKey = columns[columnIndexes["UNIQUE_TRIP_KEY"]].Trim();
        var tripId = columns[columnIndexes["TRIP_ID"]].Trim();
        var headsign = columns[columnIndexes["TRIP_HEADSIGN"]].Trim();
        var routeShortName = NormalizeRoute(columns[columnIndexes["ROUTE_SHORT_NAME"]]);
        var stopId = columns[columnIndexes["STOP_ID"]].Trim();
        var stopName = columns[columnIndexes["STOP_NAME"]].Trim();

        if (string.IsNullOrWhiteSpace(uniqueTripKey) ||
            string.IsNullOrWhiteSpace(routeShortName) ||
            string.IsNullOrWhiteSpace(stopId))
        {
            return false;
        }

        if (!double.TryParse(columns[columnIndexes["STOP_LAT"]], NumberStyles.Float, CultureInfo.InvariantCulture, out var latitude) ||
            !double.TryParse(columns[columnIndexes["STOP_LON"]], NumberStyles.Float, CultureInfo.InvariantCulture, out var longitude) ||
            !int.TryParse(columns[columnIndexes["STOP_SEQUENCE"]], NumberStyles.Integer, CultureInfo.InvariantCulture, out var stopSequence) ||
            !DateTime.TryParseExact(columns[columnIndexes["ACTUAL_ARRIVAL"]], "yyyy-MM-dd HH:mm:ss", CultureInfo.InvariantCulture, DateTimeStyles.None, out var actualArrival) ||
            !DateTime.TryParseExact(columns[columnIndexes["PLANNED_ARRIVAL"]], "yyyy-MM-dd HH:mm:ss", CultureInfo.InvariantCulture, DateTimeStyles.None, out var plannedArrival) ||
            !double.TryParse(columns[columnIndexes["DELAY_CALC"]], NumberStyles.Float, CultureInfo.InvariantCulture, out var delaySeconds))
        {
            return false;
        }

        observation = new DelayObservation(
            uniqueTripKey,
            tripId,
            headsign,
            routeShortName,
            stopId,
            stopName,
            latitude,
            longitude,
            stopSequence,
            actualArrival,
            delaySeconds,
            new ObservationFingerprint(uniqueTripKey, stopId, stopSequence, actualArrival, plannedArrival));

        return true;
    }

    private static IReadOnlyDictionary<string, int> BuildColumnIndexes(IReadOnlyList<string> headerColumns)
    {
        var indexes = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);

        for (var index = 0; index < headerColumns.Count; index++)
        {
            indexes[headerColumns[index].Trim()] = index;
        }

        foreach (var requiredColumn in RequiredColumns)
        {
            if (!indexes.ContainsKey(requiredColumn))
            {
                throw new InvalidOperationException($"Delay CSV file is missing required column '{requiredColumn}'.");
            }
        }

        return indexes;
    }

    private static bool RememberObservation(
        DelayAnalyticsOptions options,
        ISet<ObservationFingerprint> recentObservationKeys,
        Queue<ObservationFingerprint> recentObservationQueue,
        ObservationFingerprint fingerprint)
    {
        if (recentObservationKeys.Contains(fingerprint))
        {
            return false;
        }

        recentObservationKeys.Add(fingerprint);
        recentObservationQueue.Enqueue(fingerprint);

        while (recentObservationQueue.Count > Math.Max(1, options.RecentDeduplicationWindowSize))
        {
            recentObservationKeys.Remove(recentObservationQueue.Dequeue());
        }

        return true;
    }

    private static void MergeTotals<TKey>(
        IDictionary<TKey, DelayAccumulator> totals,
        IReadOnlyDictionary<TKey, DelayAccumulator> bucketValues)
        where TKey : notnull
    {
        foreach (var pair in bucketValues)
        {
            if (totals.TryGetValue(pair.Key, out var existing))
            {
                totals[pair.Key] = existing.Merge(pair.Value);
            }
            else
            {
                totals[pair.Key] = pair.Value;
            }
        }
    }

    private static void MergeStopTotals(
        IDictionary<string, DelayAccumulator> totals,
        IReadOnlyDictionary<StopRouteKey, DelayAccumulator> bucketValues,
        string? routeShortName)
    {
        foreach (var pair in bucketValues)
        {
            if (!string.IsNullOrWhiteSpace(routeShortName) &&
                !string.Equals(pair.Key.RouteShortName, routeShortName, StringComparison.OrdinalIgnoreCase))
            {
                continue;
            }

            if (totals.TryGetValue(pair.Key.StopId, out var existing))
            {
                totals[pair.Key.StopId] = existing.Merge(pair.Value);
            }
            else
            {
                totals[pair.Key.StopId] = pair.Value;
            }
        }
    }

    private static string? NormalizeRoute(string? routeShortName)
    {
        var normalized = routeShortName?.Trim();
        return string.IsNullOrWhiteSpace(normalized) ? null : normalized;
    }

    private static long ToMinuteKey(DateTime value)
    {
        return ToMinutePrecision(value).Ticks / TimeSpan.TicksPerMinute;
    }

    private static DateTime ToMinutePrecision(DateTime value)
    {
        return new DateTime(value.Year, value.Month, value.Day, value.Hour, value.Minute, 0, value.Kind);
    }

    private static DateTime ClampToDataset(DateTime value, DateTime min, DateTime max)
    {
        if (value < min)
        {
            return min;
        }

        return value > max ? max : value;
    }

    private static int FindFirstBucketIndex(IReadOnlyList<DelayMinuteBucket> buckets, long minuteKey)
    {
        var low = 0;
        var high = buckets.Count - 1;
        var answer = buckets.Count;

        while (low <= high)
        {
            var mid = low + ((high - low) / 2);
            if (buckets[mid].MinuteKey >= minuteKey)
            {
                answer = mid;
                high = mid - 1;
            }
            else
            {
                low = mid + 1;
            }
        }

        return answer;
    }

    private sealed record DelayDataset(
        string SourcePath,
        DateTime LastWriteTimeUtc,
        DelayDatasetBoundsDto Bounds,
        IReadOnlyList<string> AvailableRoutes,
        IReadOnlyList<DelayMinuteBucket> Buckets,
        IReadOnlyDictionary<string, TripMetadata> TripMetadata,
        IReadOnlyDictionary<string, StopMetadata> StopMetadata);

    private sealed record DelayMinuteBucket(
        long MinuteKey,
        IReadOnlyDictionary<string, DelayAccumulator> RouteAggregates,
        IReadOnlyDictionary<string, DelayAccumulator> TripAggregates,
        IReadOnlyDictionary<StopRouteKey, DelayAccumulator> StopAggregates);

    private sealed class MutableMinuteBucket
    {
        private readonly Dictionary<string, DelayAccumulator> _routeAggregates = new(StringComparer.OrdinalIgnoreCase);
        private readonly Dictionary<string, DelayAccumulator> _tripAggregates = new(StringComparer.Ordinal);
        private readonly Dictionary<StopRouteKey, DelayAccumulator> _stopAggregates = [];

        public MutableMinuteBucket(long minuteKey)
        {
            MinuteKey = minuteKey;
        }

        public long MinuteKey { get; }

        public void AddRouteDelay(string routeShortName, double delaySeconds)
        {
            if (_routeAggregates.TryGetValue(routeShortName, out var accumulator))
            {
                _routeAggregates[routeShortName] = accumulator.Add(delaySeconds);
            }
            else
            {
                _routeAggregates[routeShortName] = DelayAccumulator.Single(delaySeconds);
            }
        }

        public void AddTripDelay(string uniqueTripKey, double delaySeconds)
        {
            if (_tripAggregates.TryGetValue(uniqueTripKey, out var accumulator))
            {
                _tripAggregates[uniqueTripKey] = accumulator.Add(delaySeconds);
            }
            else
            {
                _tripAggregates[uniqueTripKey] = DelayAccumulator.Single(delaySeconds);
            }
        }

        public void AddStopDelay(string routeShortName, string stopId, double delaySeconds)
        {
            var key = new StopRouteKey(routeShortName, stopId);
            if (_stopAggregates.TryGetValue(key, out var accumulator))
            {
                _stopAggregates[key] = accumulator.Add(delaySeconds);
            }
            else
            {
                _stopAggregates[key] = DelayAccumulator.Single(delaySeconds);
            }
        }

        public DelayMinuteBucket ToImmutable()
        {
            return new DelayMinuteBucket(MinuteKey, _routeAggregates, _tripAggregates, _stopAggregates);
        }
    }

    private sealed record DelayObservation(
        string UniqueTripKey,
        string TripId,
        string Headsign,
        string RouteShortName,
        string StopId,
        string StopName,
        double Latitude,
        double Longitude,
        int StopSequence,
        DateTime ActualArrival,
        double DelaySeconds,
        ObservationFingerprint Fingerprint);

    private readonly record struct ObservationFingerprint(
        string UniqueTripKey,
        string StopId,
        int StopSequence,
        DateTime ActualArrival,
        DateTime PlannedArrival);

    private readonly record struct StopRouteKey(string RouteShortName, string StopId);

    private sealed record TripMetadata(
        string UniqueTripKey,
        string TripId,
        string RouteShortName,
        string Headsign);

    private sealed record StopMetadata(
        string StopId,
        string StopName,
        double Latitude,
        double Longitude);

    private readonly record struct DelayAccumulator(double TotalDelaySeconds, int ObservationCount)
    {
        public double AverageDelaySeconds => ObservationCount == 0 ? 0 : TotalDelaySeconds / ObservationCount;

        public static DelayAccumulator Single(double delaySeconds)
        {
            return new DelayAccumulator(delaySeconds, 1);
        }

        public DelayAccumulator Add(double delaySeconds)
        {
            return new DelayAccumulator(TotalDelaySeconds + delaySeconds, ObservationCount + 1);
        }

        public DelayAccumulator Merge(DelayAccumulator other)
        {
            return new DelayAccumulator(TotalDelaySeconds + other.TotalDelaySeconds, ObservationCount + other.ObservationCount);
        }
    }
}
