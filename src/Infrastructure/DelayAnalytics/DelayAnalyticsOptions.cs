namespace BusApp.Infrastructure.DelayAnalytics;

public class DelayAnalyticsOptions
{
    public const string SectionName = "DelayAnalytics";

    public string CsvPath { get; set; } = @"C:\Users\user\Desktop\Delays.csv";

    public int DefaultWindowMinutes { get; set; } = 180;

    public int RecentDeduplicationWindowSize { get; set; } = 10_000;
}
