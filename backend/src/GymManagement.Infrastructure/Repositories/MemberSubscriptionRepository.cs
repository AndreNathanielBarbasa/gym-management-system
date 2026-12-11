
using GymManagement.Core.Entities;
using GymManagement.Core.Interfaces;
using GymManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GymManagement.Infrastructure.Repositories;

public class MemberSubscriptionRepository : IMemberSubscriptionRepository
{
    private readonly GymDbContext _context;

    public MemberSubscriptionRepository(GymDbContext context)
    {
        _context = context;
    }

    public async Task<List<MemberSubscription>> GetAllAsync()
    {
        return await _context.MemberSubscriptions
            .AsNoTracking()
            .Include(s => s.Member)
            .Include(s => s.MembershipPlan)
            .ToListAsync();
    }

    public async Task<MemberSubscription?> GetByIdAsync(int id)
    {
        return await _context.MemberSubscriptions
            .Include(s => s.Member)
            .Include(s => s.MembershipPlan)
            .FirstOrDefaultAsync(s => s.Id == id);
    }

    public async Task<bool> HasActiveSubscriptionAsync(int memberId)
    {
        var currentDate = DateTime.UtcNow;

        return await _context.MemberSubscriptions
            .AnyAsync(s =>
                s.MemberId == memberId &&
                s.Status == SubscriptionStatus.Active &&
                s.StartDate <= currentDate &&
                s.EndDate > currentDate);
    }

    public async Task AddAsync(MemberSubscription subscription)
    {
        await _context.MemberSubscriptions.AddAsync(subscription);
    }

    public void Update(MemberSubscription subscription)
    {
        _context.MemberSubscriptions.Update(subscription);
    }

    public void Delete(MemberSubscription subscription)
    {
        _context.MemberSubscriptions.Remove(subscription);
    }

    public async Task SaveChangesAsync()
    {
        await _context.SaveChangesAsync();
    }
}
