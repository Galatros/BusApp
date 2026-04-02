using BusApp.Application.DelayReports.Common;
using BusApp.Application.DelayReports.Common.Interfaces;

namespace BusApp.Application.DelayReports.Queries.GetDelayDashboardCatalog;

public record GetDelayDashboardCatalogQuery : IRequest<DelayDashboardCatalogDto>;

public class GetDelayDashboardCatalogQueryHandler : IRequestHandler<GetDelayDashboardCatalogQuery, DelayDashboardCatalogDto>
{
    private readonly IDelayReportReadService _delayReportReadService;

    public GetDelayDashboardCatalogQueryHandler(IDelayReportReadService delayReportReadService)
    {
        _delayReportReadService = delayReportReadService;
    }

    public Task<DelayDashboardCatalogDto> Handle(GetDelayDashboardCatalogQuery request, CancellationToken cancellationToken)
    {
        return _delayReportReadService.GetCatalogAsync(cancellationToken);
    }
}
