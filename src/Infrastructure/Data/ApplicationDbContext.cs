using System.Reflection;
using Microsoft.EntityFrameworkCore;

namespace BusApp.Infrastructure.Data;

// Kept as scaffolding for a future local database. The app currently sources dashboard data
// from the (mock Snowflake) IDelayDashboardSourceProvider, so there are no entities yet.
public class ApplicationDbContext : DbContext
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);
        builder.ApplyConfigurationsFromAssembly(Assembly.GetExecutingAssembly());
    }
}
