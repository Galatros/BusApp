using BusApp.Application.DelayAnalytics.Queries.GetDelayDashboard;

namespace BusApp.Application.Common.Interfaces;

public interface IDelayAnalyticsService
{
    Task<DelayDashboardVm> GetDashboardAsync(DateTime? from, DateTime? to, string? routeShortName, CancellationToken cancellationToken);
}
