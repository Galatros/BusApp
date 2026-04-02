using BusApp.Application.DelayReports.Common;
using BusApp.Application.DelayReports.Common.Interfaces;

namespace BusApp.Application.DelayReports.Queries.GetDelayStopHeatmap;

public record GetDelayStopHeatmapQuery(DelayDashboardFiltersDto Filters) : IRequest<StopHeatmapChartDto>;

public class GetDelayStopHeatmapQueryHandler : IRequestHandler<GetDelayStopHeatmapQuery, StopHeatmapChartDto>
{
    private readonly IDelayReportReadService _delayReportReadService;

    public GetDelayStopHeatmapQueryHandler(IDelayReportReadService delayReportReadService)
    {
        _delayReportReadService = delayReportReadService;
    }

    public Task<StopHeatmapChartDto> Handle(GetDelayStopHeatmapQuery request, CancellationToken cancellationToken)
    {
        return _delayReportReadService.GetStopHeatmapAsync(request.Filters, cancellationToken);
    }
}
