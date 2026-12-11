
using GymManagement.Core.DTOs;

namespace GymManagement.Core.Interfaces;

public interface IMembershipPlanService
{
    Task<List<MembershipPlanResponseDto>> GetAllPlansAsync();

    Task<MembershipPlanResponseDto?> GetPlanByIdAsync(int id);

    Task<MembershipPlanResponseDto> CreatePlanAsync(
        CreateMembershipPlanDto planDto);

    Task<MembershipPlanResponseDto?> UpdatePlanAsync(
        int id,
        CreateMembershipPlanDto planDto);

    Task<bool> DeletePlanAsync(int id);
}
