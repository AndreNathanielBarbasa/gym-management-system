
using GymManagement.Core.DTOs;

namespace GymManagement.Core.Interfaces;

public interface IDashboardRepository
{
    Task<DashboardSummaryDto> GetSummaryAsync();
    Task<List<MembershipPlanStatisticsDto>> GetMembershipStatisticsAsync();
}
