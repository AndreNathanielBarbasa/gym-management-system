using GymManagement.Core.Entities;

namespace GymManagement.Core.Interfaces;

public interface IMemberSubscriptionRepository
{
    Task<List<MemberSubscription>> GetAllAsync();
    Task<MemberSubscription?> GetByIdAsync(int id);
    Task<bool> HasActiveSubscriptionAsync(int memberId);
    Task AddAsync(MemberSubscription subscription);
    void Update(MemberSubscription subscription);
    void Delete(MemberSubscription subscription);
    Task SaveChangesAsync();
}