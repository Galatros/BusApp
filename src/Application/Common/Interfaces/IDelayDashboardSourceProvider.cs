using BusApp.Application.KrakowDelays.Queries.GetDelayDashboardSource;

namespace BusApp.Application.Common.Interfaces;

/// <summary>
/// Provides the Kraków delay dashboard dataset. Currently backed by a mock that returns static
/// data; later this is the seam where the real Snowflake integration plugs in.
/// </summary>
public interface IDelayDashboardSourceProvider
{
    Task<DelayDashboardSourceResponse> GetDashboardSourceAsync(CancellationToken cancellationToken);
}
