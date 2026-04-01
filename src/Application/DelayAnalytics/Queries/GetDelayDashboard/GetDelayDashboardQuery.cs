using BusApp.Application.Common.Interfaces;

namespace BusApp.Application.DelayAnalytics.Queries.GetDelayDashboard;

public record GetDelayDashboardQuery(DateTime? From, DateTime? To, string? RouteShortName) : IRequest<DelayDashboardVm>;

public class GetDelayDashboardQueryHandler : IRequestHandler<GetDelayDashboardQuery, DelayDashboardVm>
{
    private readonly IDelayAnalyticsService _delayAnalyticsService;

    public GetDelayDashboardQueryHandler(IDelayAnalyticsService delayAnalyticsService)
    {
        _delayAnalyticsService = delayAnalyticsService;
    }

    public Task<DelayDashboardVm> Handle(GetDelayDashboardQuery request, CancellationToken cancellationToken)
    {
        return _delayAnalyticsService.GetDashboardAsync(request.From, request.To, request.RouteShortName, cancellationToken);
    }
}
