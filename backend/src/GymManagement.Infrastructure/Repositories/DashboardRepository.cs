using GymManagement.Core.DTOs;
using GymManagement.Core.Entities;
using GymManagement.Core.Interfaces;
using GymManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GymManagement.Infrastructure.Repositories;

public class DashboardRepository : IDashboardRepository
{
    private readonly GymDbContext _context;

    public DashboardRepository(GymDbContext context)
    {
        _context = context;
    }

    public async Task<DashboardSummaryDto> GetSummaryAsync()
    {
        var today = DateTime.UtcNow;

        var totalMembers = await _context.Members.CountAsync();

        var activeMembers = await _context.Members
            .CountAsync(m => m.IsActive);

        var totalPlans = await _context.MembershipPlans.CountAsync();

        var activePlans = await _context.MembershipPlans
            .CountAsync(p => p.IsActive);

        var totalSubscriptions = await _context.MemberSubscriptions.CountAsync();

        var activeSubscriptions = await _context.MemberSubscriptions
            .CountAsync(s =>
                s.Status == SubscriptionStatus.Active &&
                s.StartDate <= today &&
                s.EndDate > today);

        var upcomingSubscriptions = await _context.MemberSubscriptions
            .CountAsync(s =>
                s.Status == SubscriptionStatus.Active &&
                s.StartDate > today);

        var expiredSubscriptions = await _context.MemberSubscriptions
            .CountAsync(s =>
                s.Status == SubscriptionStatus.Expired ||
                (s.Status == SubscriptionStatus.Active &&
                 s.EndDate <= today));

        var cancelledSubscriptions = await _context.MemberSubscriptions
            .CountAsync(s => s.Status == SubscriptionStatus.Cancelled);

        return new DashboardSummaryDto
        {
            TotalMembers = totalMembers,
            ActiveMembers = activeMembers,
            InactiveMembers = totalMembers - activeMembers,
            TotalMembershipPlans = totalPlans,
            ActiveMembershipPlans = activePlans,
            TotalSubscriptions = totalSubscriptions,
            ActiveSubscriptions = activeSubscriptions,
            UpcomingSubscriptions = upcomingSubscriptions,
            ExpiredSubscriptions = expiredSubscriptions,
            CancelledSubscriptions = cancelledSubscriptions
        };
    }

    public async Task<List<MembershipPlanStatisticsDto>> GetMembershipStatisticsAsync()
    {
        var today = DateTime.UtcNow;

        return await _context.MembershipPlans
            .Select(plan => new MembershipPlanStatisticsDto
            {
                MembershipPlanId = plan.Id,
                MembershipPlanName = plan.Name,

                TotalSubscriptions = _context.MemberSubscriptions
                    .Count(s => s.MembershipPlanId == plan.Id),

                ActiveSubscriptions = _context.MemberSubscriptions
                    .Count(s =>
                        s.MembershipPlanId == plan.Id &&
                        s.Status == SubscriptionStatus.Active &&
                        s.StartDate <= today &&
                        s.EndDate > today),

                ExpiredSubscriptions = _context.MemberSubscriptions
                    .Count(s =>
                        s.MembershipPlanId == plan.Id &&
                        (s.Status == SubscriptionStatus.Expired ||
                         (s.Status == SubscriptionStatus.Active &&
                          s.EndDate <= today))),

                CancelledSubscriptions = _context.MemberSubscriptions
                    .Count(s =>
                        s.MembershipPlanId == plan.Id &&
                        s.Status == SubscriptionStatus.Cancelled)
            })
            .ToListAsync();
    }
}