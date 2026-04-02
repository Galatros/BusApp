using BusApp.Application.DelayReports.Common;
using BusApp.Application.DelayReports.Common.Interfaces;

namespace BusApp.Application.DelayReports.Queries.GetDelayHistogram;

public record GetDelayHistogramQuery(DelayDashboardFiltersDto Filters) : IRequest<DelayHistogramChartDto>;

public class GetDelayHistogramQueryHandler : IRequestHandler<GetDelayHistogramQuery, DelayHistogramChartDto>
{
    private readonly IDelayReportReadService _delayReportReadService;

    public GetDelayHistogramQueryHandler(IDelayReportReadService delayReportReadService)
    {
        _delayReportReadService = delayReportReadService;
    }

    public Task<DelayHistogramChartDto> Handle(GetDelayHistogramQuery request, CancellationToken cancellationToken)
    {
        return _delayReportReadService.GetHistogramAsync(request.Filters, cancellationToken);
    }
}
