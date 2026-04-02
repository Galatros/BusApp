using BusApp.Application.DelayReports.Common;
using BusApp.Application.DelayReports.Common.Interfaces;

namespace BusApp.Application.DelayReports.Queries.GetDelayedRoutesRanking;

public record GetDelayedRoutesRankingQuery(DelayDashboardFiltersDto Filters) : IRequest<DelayedRoutesRankingChartDto>;

public class GetDelayedRoutesRankingQueryHandler : IRequestHandler<GetDelayedRoutesRankingQuery, DelayedRoutesRankingChartDto>
{
    private readonly IDelayReportReadService _delayReportReadService;

    public GetDelayedRoutesRankingQueryHandler(IDelayReportReadService delayReportReadService)
    {
        _delayReportReadService = delayReportReadService;
    }

    public Task<DelayedRoutesRankingChartDto> Handle(GetDelayedRoutesRankingQuery request, CancellationToken cancellationToken)
    {
        return _delayReportReadService.GetRoutesRankingAsync(request.Filters, cancellationToken);
    }
}
