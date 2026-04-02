using BusApp.Application.DelayReports.Common;
using BusApp.Application.DelayReports.Common.Interfaces;

namespace BusApp.Application.DelayReports.Queries.GetDelayLineChart;

public record GetDelayLineChartQuery(DelayDashboardFiltersDto Filters) : IRequest<DelayLineChartDto>;

public class GetDelayLineChartQueryHandler : IRequestHandler<GetDelayLineChartQuery, DelayLineChartDto>
{
    private readonly IDelayReportReadService _delayReportReadService;

    public GetDelayLineChartQueryHandler(IDelayReportReadService delayReportReadService)
    {
        _delayReportReadService = delayReportReadService;
    }

    public Task<DelayLineChartDto> Handle(GetDelayLineChartQuery request, CancellationToken cancellationToken)
    {
        return _delayReportReadService.GetLineChartAsync(request.Filters, cancellationToken);
    }
}
