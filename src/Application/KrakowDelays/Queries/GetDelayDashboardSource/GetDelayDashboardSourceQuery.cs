using BusApp.Application.Common.Interfaces;

namespace BusApp.Application.KrakowDelays.Queries.GetDelayDashboardSource;

public record GetDelayDashboardSourceQuery : IRequest<DelayDashboardSourceResponse>;

public class GetDelayDashboardSourceQueryHandler : IRequestHandler<GetDelayDashboardSourceQuery, DelayDashboardSourceResponse>
{
    private readonly IDelayDashboardSourceProvider _sourceProvider;

    public GetDelayDashboardSourceQueryHandler(IDelayDashboardSourceProvider sourceProvider)
    {
        _sourceProvider = sourceProvider;
    }

    public Task<DelayDashboardSourceResponse> Handle(GetDelayDashboardSourceQuery request, CancellationToken cancellationToken)
    {
        return _sourceProvider.GetDashboardSourceAsync(cancellationToken);
    }
}
