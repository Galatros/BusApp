using BusApp.Application.DelayAnalytics.Queries.GetDelayDashboard;
using Microsoft.AspNetCore.Http.HttpResults;
using Microsoft.AspNetCore.Mvc;

namespace BusApp.Web.Endpoints;

public class DelayAnalytics : IEndpointGroup
{
    public static void Map(RouteGroupBuilder groupBuilder)
    {
        groupBuilder.AllowAnonymous();
        groupBuilder.MapGet(GetDelayDashboard);
    }

    [EndpointSummary("Get delay analytics dashboard data")]
    [EndpointDescription("Builds ranking and map data for the public delay analytics dashboard based on the configured CSV source.")]
    public static async Task<Ok<DelayDashboardVm>> GetDelayDashboard(
        ISender sender,
        [AsParameters] DelayAnalyticsRequest request)
    {
        var dashboard = await sender.Send(new GetDelayDashboardQuery(request.From, request.To, request.RouteShortName));

        return TypedResults.Ok(dashboard);
    }

    public sealed record DelayAnalyticsRequest(DateTime? From, DateTime? To, string? RouteShortName);
}
