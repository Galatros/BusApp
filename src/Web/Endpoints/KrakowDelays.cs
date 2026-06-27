using BusApp.Application.KrakowDelays.Queries.GetDelayDashboardSource;
using Microsoft.AspNetCore.Http.HttpResults;

namespace BusApp.Web.Endpoints;

public class KrakowDelays : IEndpointGroup
{
    public static void Map(RouteGroupBuilder groupBuilder)
    {
        groupBuilder.AllowAnonymous();
        groupBuilder.MapGet(GetDashboardSource, "source");
    }

    [EndpointSummary("Get Kraków delay dashboard source")]
    [EndpointDescription("Returns the static Kraków public-transport delay dataset that feeds the dashboard charts. Backed by a mock that stands in for the future Snowflake integration.")]
    public static async Task<Ok<DelayDashboardSourceResponse>> GetDashboardSource(ISender sender)
    {
        var source = await sender.Send(new GetDelayDashboardSourceQuery());

        return TypedResults.Ok(source);
    }
}
