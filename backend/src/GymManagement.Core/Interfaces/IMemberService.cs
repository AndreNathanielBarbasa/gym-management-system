
using GymManagement.Core.DTOs;

namespace GymManagement.Core.Interfaces;

public interface IMemberService
{
    Task<List<MemberResponseDto>> GetAllMembersAsync();

    Task<MemberResponseDto?> GetMemberByIdAsync(int id);

    Task<MemberResponseDto> CreateMemberAsync(CreateMemberDto memberDto);

    Task<MemberResponseDto?> UpdateMemberAsync(int id, CreateMemberDto memberDto);

    Task<bool> DeleteMemberAsync(int id);
}
