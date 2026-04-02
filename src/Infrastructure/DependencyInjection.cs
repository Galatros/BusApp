using BusApp.Application.Common.Interfaces;
using BusApp.Application.DelayReports.Common.Interfaces;
using BusApp.Infrastructure.Data;
using BusApp.Infrastructure.Data.Interceptors;
using BusApp.Infrastructure.DelayReports;
using BusApp.Infrastructure.Identity;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Diagnostics;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;

namespace Microsoft.Extensions.DependencyInjection;

public static class DependencyInjection
{
    public static void AddInfrastructureServices(this IHostApplicationBuilder builder)
    {
        var connectionString = builder.Configuration.GetConnectionString(Services.Database);
        Guard.Against.Null(connectionString, message: $"Connection string '{Services.Database}' not found.");

        var delayReportsMockOptions = new DelayReportsMockOptions
        {
            DashboardSeedPath = Path.Combine(
                builder.Environment.ContentRootPath,
                "ClientApp",
                "src",
                "shared",
                "mocks",
                "krakow",
                "dashboard-source.json"),
            StopRankingSeedPath = Path.Combine(
                builder.Environment.ContentRootPath,
                "ClientApp",
                "src",
                "shared",
                "mocks",
                "krakow",
                "stop-delay-ranking.json"),
            CurrentUserSessionPath = Path.Combine(
                builder.Environment.ContentRootPath,
                "ClientApp",
                "src",
                "shared",
                "mocks",
                "krakow",
                "current-user-session.json")
        };

        builder.Services.AddScoped<ISaveChangesInterceptor, AuditableEntityInterceptor>();
        builder.Services.AddScoped<ISaveChangesInterceptor, DispatchDomainEventsInterceptor>();

        builder.Services.AddDbContext<ApplicationDbContext>((sp, options) =>
        {
            options.AddInterceptors(sp.GetServices<ISaveChangesInterceptor>());
            options.UseSqlServer(connectionString);
            options.ConfigureWarnings(warnings => warnings.Ignore(RelationalEventId.PendingModelChangesWarning));
        });

        builder.EnrichSqlServerDbContext<ApplicationDbContext>();

        builder.Services.AddScoped<IApplicationDbContext>(provider => provider.GetRequiredService<ApplicationDbContext>());

        builder.Services.AddScoped<ApplicationDbContextInitialiser>();

        builder.Services.AddAuthentication(options =>
            {
                options.DefaultScheme = IdentityConstants.ApplicationScheme;
                options.DefaultSignInScheme = IdentityConstants.ExternalScheme;
            })
            .AddIdentityCookies();

        builder.Services.AddAuthorizationBuilder();

        builder.Services
            .AddIdentityCore<ApplicationUser>()
            .AddRoles<IdentityRole>()
            .AddEntityFrameworkStores<ApplicationDbContext>()
            .AddSignInManager()
            .AddDefaultTokenProviders()
            .AddApiEndpoints();

        builder.Services.AddSingleton(TimeProvider.System);
        builder.Services.AddSingleton(delayReportsMockOptions);
        builder.Services.AddSingleton<IDelayReportReadService, DelayReportMockReadService>();
        builder.Services.AddTransient<IIdentityService, IdentityService>();
    }
}
