using BusApp.Application.DelayReports.Common;
using BusApp.Application.DelayReports.Queries.GetCurrentUserSession;
using BusApp.Application.DelayReports.Queries.GetDelayDashboardCatalog;
using BusApp.Application.DelayReports.Queries.GetDelayHistogram;
using BusApp.Application.DelayReports.Queries.GetDelayLineChart;
using BusApp.Application.DelayReports.Queries.GetDelayStopHeatmap;
using BusApp.Application.DelayReports.Queries.GetDelayWeekHeatmap;
using BusApp.Application.DelayReports.Queries.GetDelayedRoutesRanking;
using BusApp.Application.DelayReports.Queries.GetDelayedStopsRanking;
using Microsoft.AspNetCore.Http.HttpResults;

namespace BusApp.Web.Endpoints;

public class DelayReports : IEndpointGroup
{
    public static string? RoutePrefix => "/api/reports/delays";

    public static void Map(RouteGroupBuilder groupBuilder)
    {
        groupBuilder.MapGet(GetDelayDashboardCatalog, "catalog");
        groupBuilder.MapGet(GetCurrentUserSession, "me");
        groupBuilder.MapPost(GetStopHeatmap, "charts/stop-heatmap");
        groupBuilder.MapPost(GetWeekHeatmap, "charts/week-heatmap");
        groupBuilder.MapPost(GetLineChart, "charts/line-chart");
        groupBuilder.MapPost(GetHistogram, "charts/histogram");
        groupBuilder.MapPost(GetRoutesRanking, "charts/routes-ranking");
        groupBuilder.MapPost(GetStopsRanking, "charts/stops-ranking");
    }

    [EndpointSummary("Get delay dashboard catalog")]
    [EndpointDescription("Returns the dashboard filter catalog, date ranges and available route groups for the delay report.")]
    public static async Task<Ok<DelayDashboardCatalogDto>> GetDelayDashboardCatalog(ISender sender)
    {
        var catalog = await sender.Send(new GetDelayDashboardCatalogQuery());

        return TypedResults.Ok(catalog);
    }

    [EndpointSummary("Get current dashboard user session")]
    [EndpointDescription("Returns the mocked current user session displayed in the dashboard top bar.")]
    public static async Task<Ok<CurrentUserSessionDto>> GetCurrentUserSession(ISender sender)
    {
        var session = await sender.Send(new GetCurrentUserSessionQuery());

        return TypedResults.Ok(session);
    }

    [EndpointSummary("Get stop heatmap chart")]
    [EndpointDescription("Builds the stop heatmap read model for the selected date range and route filters.")]
    public static async Task<Ok<StopHeatmapChartDto>> GetStopHeatmap(ISender sender, DelayDashboardFiltersDto filters)
    {
        var chart = await sender.Send(new GetDelayStopHeatmapQuery(filters));

        return TypedResults.Ok(chart);
    }

    [EndpointSummary("Get week heatmap chart")]
    [EndpointDescription("Builds the day-of-week by hour-range heatmap for the selected date range and route filters.")]
    public static async Task<Ok<WeekHourHeatmapChartDto>> GetWeekHeatmap(ISender sender, DelayDashboardFiltersDto filters)
    {
        var chart = await sender.Send(new GetDelayWeekHeatmapQuery(filters));

        return TypedResults.Ok(chart);
    }

    [EndpointSummary("Get line chart")]
    [EndpointDescription("Builds the line chart read model for the selected routes and date range.")]
    public static async Task<Ok<DelayLineChartDto>> GetLineChart(ISender sender, DelayDashboardFiltersDto filters)
    {
        var chart = await sender.Send(new GetDelayLineChartQuery(filters));

        return TypedResults.Ok(chart);
    }

    [EndpointSummary("Get histogram chart")]
    [EndpointDescription("Builds the histogram of delays for the selected date range and route filters.")]
    public static async Task<Ok<DelayHistogramChartDto>> GetHistogram(ISender sender, DelayDashboardFiltersDto filters)
    {
        var chart = await sender.Send(new GetDelayHistogramQuery(filters));

        return TypedResults.Ok(chart);
    }

    [EndpointSummary("Get delayed routes ranking")]
    [EndpointDescription("Builds the ranking of the most delayed routes for the selected filters.")]
    public static async Task<Ok<DelayedRoutesRankingChartDto>> GetRoutesRanking(ISender sender, DelayDashboardFiltersDto filters)
    {
        var chart = await sender.Send(new GetDelayedRoutesRankingQuery(filters));

        return TypedResults.Ok(chart);
    }

    [EndpointSummary("Get delayed stops ranking")]
    [EndpointDescription("Builds the ranking of the most delayed stops for the selected filters.")]
    public static async Task<Ok<DelayedStopsRankingChartDto>> GetStopsRanking(ISender sender, DelayDashboardFiltersDto filters)
    {
        var chart = await sender.Send(new GetDelayedStopsRankingQuery(filters));

        return TypedResults.Ok(chart);
    }
}
