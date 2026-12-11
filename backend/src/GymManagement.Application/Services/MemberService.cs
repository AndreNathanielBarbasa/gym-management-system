
using GymManagement.Core.DTOs;
using GymManagement.Core.Entities;
using GymManagement.Core.Interfaces;

namespace GymManagement.Application.Services;

public class MemberService : IMemberService
{
    private readonly IMemberRepository _memberRepository;

    public MemberService(IMemberRepository memberRepository)
    {
        _memberRepository = memberRepository;
    }

    public async Task<List<MemberResponseDto>> GetAllMembersAsync()
    {
        var members = await _memberRepository.GetAllAsync();

        return members.Select(MapToResponseDto).ToList();
    }

    public async Task<MemberResponseDto?> GetMemberByIdAsync(int id)
    {
        if (id <= 0)
        {
            throw new ArgumentException("Invalid member ID.");
        }

        var member = await _memberRepository.GetByIdAsync(id);

        return member == null ? null : MapToResponseDto(member);
    }

    public async Task<MemberResponseDto> CreateMemberAsync(CreateMemberDto memberDto)
    {
        ArgumentNullException.ThrowIfNull(memberDto);

        var firstName = memberDto.FirstName?.Trim() ?? string.Empty;
        var lastName = memberDto.LastName?.Trim() ?? string.Empty;
        var email = memberDto.Email?.Trim().ToLowerInvariant() ?? string.Empty;
        var contactNumber = memberDto.ContactNumber?.Trim() ?? string.Empty;

        if (string.IsNullOrWhiteSpace(firstName) ||
            string.IsNullOrWhiteSpace(lastName) ||
            string.IsNullOrWhiteSpace(email) ||
            string.IsNullOrWhiteSpace(contactNumber))
        {
            throw new ArgumentException("All member fields are required.");
        }

        if (await _memberRepository.EmailExistsAsync(email))
        {
            throw new InvalidOperationException("Email already exists.");
        }

        var member = new Member
        {
            FirstName = firstName,
            LastName = lastName,
            Email = email,
            ContactNumber = contactNumber
        };

        await _memberRepository.AddAsync(member);
        await _memberRepository.SaveChangesAsync();

        return MapToResponseDto(member);
    }

    public async Task<MemberResponseDto?> UpdateMemberAsync(int id, CreateMemberDto memberDto)
    {
        if (id <= 0)
        {
            throw new ArgumentException("Invalid member ID.");
        }

        ArgumentNullException.ThrowIfNull(memberDto);

        var existingMember = await _memberRepository.GetByIdAsync(id);

        if (existingMember == null)
        {
            return null;
        }

        var firstName = memberDto.FirstName?.Trim() ?? string.Empty;
        var lastName = memberDto.LastName?.Trim() ?? string.Empty;
        var email = memberDto.Email?.Trim().ToLowerInvariant() ?? string.Empty;
        var contactNumber = memberDto.ContactNumber?.Trim() ?? string.Empty;

        if (string.IsNullOrWhiteSpace(firstName) ||
            string.IsNullOrWhiteSpace(lastName) ||
            string.IsNullOrWhiteSpace(email) ||
            string.IsNullOrWhiteSpace(contactNumber))
        {
            throw new ArgumentException("All member fields are required.");
        }

        if (existingMember.Email != email &&
            await _memberRepository.EmailExistsAsync(email))
        {
            throw new InvalidOperationException("Email already exists.");
        }

        existingMember.FirstName = firstName;
        existingMember.LastName = lastName;
        existingMember.Email = email;
        existingMember.ContactNumber = contactNumber;

        _memberRepository.Update(existingMember);
        await _memberRepository.SaveChangesAsync();

        return MapToResponseDto(existingMember);
    }

    public async Task<bool> DeleteMemberAsync(int id)
    {
        if (id <= 0)
        {
            throw new ArgumentException("Invalid member ID.");
        }

        var member = await _memberRepository.GetByIdAsync(id);

        if (member == null)
        {
            return false;
        }

        var hasSubscriptions = await _memberRepository.HasSubscriptionsAsync(id);

        if (hasSubscriptions)
        {
            throw new InvalidOperationException(
                "Cannot delete this member because subscription records exist.");
        }

        _memberRepository.Delete(member);
        await _memberRepository.SaveChangesAsync();

        return true;
    }

    private static MemberResponseDto MapToResponseDto(Member member)
    {
        return new MemberResponseDto
        {
            Id = member.Id,
            FirstName = member.FirstName,
            LastName = member.LastName,
            Email = member.Email,
            ContactNumber = member.ContactNumber,
            DateJoined = member.DateJoined,
            IsActive = member.IsActive
        };
    }
}
