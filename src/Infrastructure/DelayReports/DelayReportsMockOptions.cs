namespace BusApp.Infrastructure.DelayReports;

public sealed class DelayReportsMockOptions
{
    public string DashboardSeedPath { get; init; } = string.Empty;
    public string StopRankingSeedPath { get; init; } = string.Empty;
    public string CurrentUserSessionPath { get; init; } = string.Empty;
}
