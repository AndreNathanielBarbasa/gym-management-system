
using GymManagement.Core.Entities;
using GymManagement.Core.Interfaces;
using GymManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GymManagement.Infrastructure.Repositories;

public class MembershipPlanRepository : IMembershipPlanRepository
{
    private readonly GymDbContext _context;

    public MembershipPlanRepository(GymDbContext context)
    {
        _context = context;
    }

    public async Task<List<MembershipPlan>> GetAllAsync()
    {
        return await _context.MembershipPlans
            .AsNoTracking()
            .ToListAsync();
    }

    public async Task<MembershipPlan?> GetByIdAsync(int id)
    {
        return await _context.MembershipPlans
            .FirstOrDefaultAsync(p => p.Id == id);
    }

    public async Task AddAsync(MembershipPlan membershipPlan)
    {
        await _context.MembershipPlans.AddAsync(membershipPlan);
    }

    public void Update(MembershipPlan membershipPlan)
    {
        _context.MembershipPlans.Update(membershipPlan);
    }

    public void Delete(MembershipPlan membershipPlan)
    {
        _context.MembershipPlans.Remove(membershipPlan);
    }

    public async Task<bool> HasSubscriptionsAsync(int membershipPlanId)
    {
        return await _context.MemberSubscriptions
            .AnyAsync(s => s.MembershipPlanId == membershipPlanId);
    }

    public async Task SaveChangesAsync()
    {
        await _context.SaveChangesAsync();
    }
}
