
using GymManagement.Core.Entities;
using GymManagement.Core.Interfaces;
using GymManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace GymManagement.Infrastructure.Repositories;

public class MemberRepository : IMemberRepository
{
    private readonly GymDbContext _context;

    public MemberRepository(GymDbContext context)
    {
        _context = context;
    }

    public async Task<List<Member>> GetAllAsync()
    {
        return await _context.Members
            .AsNoTracking()
            .ToListAsync();
    }

    public async Task<Member?> GetByIdAsync(int id)
    {
        return await _context.Members
            .FirstOrDefaultAsync(m => m.Id == id);
    }

    public async Task<Member?> GetByEmailAsync(string email)
    {
        return await _context.Members
            .FirstOrDefaultAsync(m => m.Email == email);
    }

    public async Task AddAsync(Member member)
    {
        await _context.Members.AddAsync(member);
    }

    public void Update(Member member)
    {
        _context.Members.Update(member);
    }

    public void Delete(Member member)
    {
        _context.Members.Remove(member);
    }

    public async Task<bool> EmailExistsAsync(string email)
    {
        return await _context.Members
            .AnyAsync(m => m.Email == email);
    }

    public async Task<bool> HasSubscriptionsAsync(int memberId)
    {
        return await _context.MemberSubscriptions
            .AnyAsync(s => s.MemberId == memberId);
    }

    public async Task SaveChangesAsync()
    {
        await _context.SaveChangesAsync();
    }
}
