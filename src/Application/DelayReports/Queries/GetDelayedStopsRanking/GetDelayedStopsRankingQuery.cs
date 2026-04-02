using BusApp.Application.DelayReports.Common;
using BusApp.Application.DelayReports.Common.Interfaces;

namespace BusApp.Application.DelayReports.Queries.GetDelayedStopsRanking;

public record GetDelayedStopsRankingQuery(DelayDashboardFiltersDto Filters) : IRequest<DelayedStopsRankingChartDto>;

public class GetDelayedStopsRankingQueryHandler : IRequestHandler<GetDelayedStopsRankingQuery, DelayedStopsRankingChartDto>
{
    private readonly IDelayReportReadService _delayReportReadService;

    public GetDelayedStopsRankingQueryHandler(IDelayReportReadService delayReportReadService)
    {
        _delayReportReadService = delayReportReadService;
    }

    public Task<DelayedStopsRankingChartDto> Handle(GetDelayedStopsRankingQuery request, CancellationToken cancellationToken)
    {
        return _delayReportReadService.GetStopsRankingAsync(request.Filters, cancellationToken);
    }
}
