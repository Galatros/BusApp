using BusApp.Application.DelayReports.Common;
using BusApp.Application.DelayReports.Common.Interfaces;

namespace BusApp.Application.DelayReports.Queries.GetDelayWeekHeatmap;

public record GetDelayWeekHeatmapQuery(DelayDashboardFiltersDto Filters) : IRequest<WeekHourHeatmapChartDto>;

public class GetDelayWeekHeatmapQueryHandler : IRequestHandler<GetDelayWeekHeatmapQuery, WeekHourHeatmapChartDto>
{
    private readonly IDelayReportReadService _delayReportReadService;

    public GetDelayWeekHeatmapQueryHandler(IDelayReportReadService delayReportReadService)
    {
        _delayReportReadService = delayReportReadService;
    }

    public Task<WeekHourHeatmapChartDto> Handle(GetDelayWeekHeatmapQuery request, CancellationToken cancellationToken)
    {
        return _delayReportReadService.GetWeekHeatmapAsync(request.Filters, cancellationToken);
    }
}
