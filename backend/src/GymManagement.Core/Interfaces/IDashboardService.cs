using GymManagement.Core.DTOs;

namespace GymManagement.Core.Interfaces;

public interface IDashboardService
{
    Task<DashboardSummaryDto> GetSummaryAsync();

    Task<SubscriptionOverviewDto> GetSubscriptionOverviewAsync();

    Task<List<MembershipPlanStatisticsDto>> GetMembershipStatisticsAsync();
}