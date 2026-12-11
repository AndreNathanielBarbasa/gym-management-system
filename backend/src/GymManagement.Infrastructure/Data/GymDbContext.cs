
using GymManagement.Core.Entities;
using Microsoft.EntityFrameworkCore;

namespace GymManagement.Infrastructure.Data;

public class GymDbContext : DbContext
{
    public GymDbContext(DbContextOptions<GymDbContext> options)
        : base(options)
    {
    }

    // Database tables
    public DbSet<Member> Members { get; set; }

    public DbSet<MembershipPlan> MembershipPlans { get; set; }

    public DbSet<MemberSubscription> MemberSubscriptions { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Member configuration
        modelBuilder.Entity<Member>(entity =>
        {
            entity.HasKey(m => m.Id);

            entity.Property(m => m.FirstName)
                .HasMaxLength(100)
                .IsRequired();

            entity.Property(m => m.LastName)
                .HasMaxLength(100)
                .IsRequired();

            entity.Property(m => m.Email)
                .HasMaxLength(255)
                .IsRequired();

            entity.HasIndex(m => m.Email)
                .IsUnique();

            entity.Property(m => m.ContactNumber)
                .HasMaxLength(20)
                .IsRequired();
        });

        // MembershipPlan configuration
        modelBuilder.Entity<MembershipPlan>(entity =>
        {
            entity.HasKey(p => p.Id);

            entity.Property(p => p.Name)
                .HasMaxLength(100)
                .IsRequired();

            entity.Property(p => p.Description)
                .HasMaxLength(500);

            entity.Property(p => p.DurationInDays)
                .IsRequired();

            entity.Property(p => p.Price)
                .HasPrecision(10, 2)
                .IsRequired();

            entity.Property(p => p.IsActive)
                .IsRequired();
        });

        // MemberSubscription configuration
        modelBuilder.Entity<MemberSubscription>(entity =>
        {
            entity.HasKey(s => s.Id);

            entity.Property(s => s.StartDate)
                .IsRequired();

            entity.Property(s => s.EndDate)
                .IsRequired();

            entity.Property(s => s.Status)
                .HasConversion<string>()
                .HasMaxLength(20)
                .IsRequired();

            entity.HasOne(s => s.Member)
                .WithMany()
                .HasForeignKey(s => s.MemberId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasOne(s => s.MembershipPlan)
                .WithMany()
                .HasForeignKey(s => s.MembershipPlanId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasIndex(s => new { s.MemberId, s.Status });
        });
    }
}
