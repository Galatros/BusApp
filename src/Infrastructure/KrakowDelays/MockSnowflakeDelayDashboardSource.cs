using System.Reflection;
using System.Text.Json;
using BusApp.Application.Common.Interfaces;
using BusApp.Application.KrakowDelays.Queries.GetDelayDashboardSource;

namespace BusApp.Infrastructure.KrakowDelays;

/// <summary>
/// Mock stand-in for the future Snowflake integration. Returns the static Kraków delay dataset
/// bundled as embedded JSON resources. To go live, replace this implementation with one that
/// queries Snowflake (and optionally caches in Redis) — the Application and Web layers stay the same.
/// </summary>
public sealed class MockSnowflakeDelayDashboardSource : IDelayDashboardSourceProvider
{
    private static readonly JsonSerializerOptions SerializerOptions = new(JsonSerializerDefaults.Web);

    private readonly Lazy<DelayDashboardSourceResponse> _response = new(Load);

    public Task<DelayDashboardSourceResponse> GetDashboardSourceAsync(CancellationToken cancellationToken)
    {
        return Task.FromResult(_response.Value);
    }

    private static DelayDashboardSourceResponse Load()
    {
        var seed = Deserialize<DelayDashboardSeedDto>("dashboard-source.json");
        var stopRanking = Deserialize<DelayedStopsRankingDto>("stop-delay-ranking.json");

        return new DelayDashboardSourceResponse
        {
            Seed = seed,
            StopRanking = stopRanking
        };
    }

    private static T Deserialize<T>(string fileName)
    {
        var assembly = Assembly.GetExecutingAssembly();
        var resourceName = assembly.GetManifestResourceNames()
            .Single(name => name.EndsWith(fileName, StringComparison.Ordinal));

        using var stream = assembly.GetManifestResourceStream(resourceName)
            ?? throw new InvalidOperationException($"Embedded resource '{resourceName}' was not found.");

        return JsonSerializer.Deserialize<T>(stream, SerializerOptions)
            ?? throw new InvalidOperationException($"Embedded resource '{resourceName}' could not be deserialized.");
    }
}
