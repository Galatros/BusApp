using BusApp.Application.DelayReports.Common;
using BusApp.Application.DelayReports.Common.Interfaces;

namespace BusApp.Application.DelayReports.Queries.GetCurrentUserSession;

public record GetCurrentUserSessionQuery : IRequest<CurrentUserSessionDto>;

public class GetCurrentUserSessionQueryHandler : IRequestHandler<GetCurrentUserSessionQuery, CurrentUserSessionDto>
{
    private readonly IDelayReportReadService _delayReportReadService;

    public GetCurrentUserSessionQueryHandler(IDelayReportReadService delayReportReadService)
    {
        _delayReportReadService = delayReportReadService;
    }

    public Task<CurrentUserSessionDto> Handle(GetCurrentUserSessionQuery request, CancellationToken cancellationToken)
    {
        return _delayReportReadService.GetCurrentUserSessionAsync(cancellationToken);
    }
}
