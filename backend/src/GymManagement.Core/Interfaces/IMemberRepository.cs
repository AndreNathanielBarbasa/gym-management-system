
using GymManagement.Core.Entities;

namespace GymManagement.Core.Interfaces;

public interface IMemberRepository
{
    Task<List<Member>> GetAllAsync();

    Task<Member?> GetByIdAsync(int id);

    Task<Member?> GetByEmailAsync(string email);

    Task AddAsync(Member member);

    void Update(Member member);

    void Delete(Member member);

    Task<bool> EmailExistsAsync(string email);

    Task<bool> HasSubscriptionsAsync(int memberId);

    Task SaveChangesAsync();
}
