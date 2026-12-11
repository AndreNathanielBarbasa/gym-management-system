
using GymManagement.Core.Entities;

namespace GymManagement.Core.Interfaces;

public interface IMembershipPlanRepository
{
    Task<List<MembershipPlan>> GetAllAsync();

    Task<MembershipPlan?> GetByIdAsync(int id);

    Task AddAsync(MembershipPlan membershipPlan);

    void Update(MembershipPlan membershipPlan);

    void Delete(MembershipPlan membershipPlan);

    Task<bool> HasSubscriptionsAsync(int membershipPlanId);

    Task SaveChangesAsync();
}
