using BusApp.Application.DelayReports.Common;

namespace BusApp.Application.DelayReports.Common.Interfaces;

public interface IDelayReportReadService
{
    Task<DelayDashboardCatalogDto> GetCatalogAsync(CancellationToken cancellationToken);
    Task<CurrentUserSessionDto> GetCurrentUserSessionAsync(CancellationToken cancellationToken);
    Task<StopHeatmapChartDto> GetStopHeatmapAsync(DelayDashboardFiltersDto filters, CancellationToken cancellationToken);
    Task<WeekHourHeatmapChartDto> GetWeekHeatmapAsync(DelayDashboardFiltersDto filters, CancellationToken cancellationToken);
    Task<DelayLineChartDto> GetLineChartAsync(DelayDashboardFiltersDto filters, CancellationToken cancellationToken);
    Task<DelayHistogramChartDto> GetHistogramAsync(DelayDashboardFiltersDto filters, CancellationToken cancellationToken);
    Task<DelayedRoutesRankingChartDto> GetRoutesRankingAsync(DelayDashboardFiltersDto filters, CancellationToken cancellationToken);
    Task<DelayedStopsRankingChartDto> GetStopsRankingAsync(DelayDashboardFiltersDto filters, CancellationToken cancellationToken);
}
