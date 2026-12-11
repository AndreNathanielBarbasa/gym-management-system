using GymManagement.Core.DTOs;
using GymManagement.Core.Entities;
using GymManagement.Core.Interfaces;

namespace GymManagement.Application.Services;

public class DashboardService : IDashboardService
{
    private readonly IDashboardRepository _dashboardRepository;
    private readonly IMemberSubscriptionRepository _subscriptionRepository;

    public DashboardService(
        IDashboardRepository dashboardRepository,
        IMemberSubscriptionRepository subscriptionRepository)
    {
        _dashboardRepository = dashboardRepository;
        _subscriptionRepository = subscriptionRepository;
    }

    public async Task<DashboardSummaryDto> GetSummaryAsync()
    {
        return await _dashboardRepository.GetSummaryAsync();
    }

    public async Task<List<MembershipPlanStatisticsDto>> GetMembershipStatisticsAsync()
    {
        return await _dashboardRepository.GetMembershipStatisticsAsync();
    }

    public async Task<SubscriptionOverviewDto> GetSubscriptionOverviewAsync()
    {
        var subscriptions = await _subscriptionRepository.GetAllAsync();

        var today = DateTime.UtcNow;

        var overview = new SubscriptionOverviewDto
        {
            ActiveSubscriptions = subscriptions
                .Where(s =>
                    s.Status == SubscriptionStatus.Active &&
                    s.StartDate <= today &&
                    s.EndDate > today)
                .Select(MapToResponse)
                .ToList(),

            UpcomingSubscriptions = subscriptions
                .Where(s =>
                    s.Status == SubscriptionStatus.Active &&
                    s.StartDate > today)
                .Select(MapToResponse)
                .ToList(),

            ExpiredSubscriptions = subscriptions
                .Where(s =>
                    s.Status == SubscriptionStatus.Expired ||
                    (s.Status == SubscriptionStatus.Active &&
                     s.EndDate <= today))
                .Select(MapToResponse)
                .ToList(),

            CancelledSubscriptions = subscriptions
                .Where(s => s.Status == SubscriptionStatus.Cancelled)
                .Select(MapToResponse)
                .ToList()
        };

        return overview;
    }

    private static MemberSubscriptionResponseDto MapToResponse(
        MemberSubscription subscription)
    {
        return new MemberSubscriptionResponseDto
        {
            Id = subscription.Id,
            MemberId = subscription.MemberId,
            MemberName = $"{subscription.Member.FirstName} {subscription.Member.LastName}",
            MembershipPlanId = subscription.MembershipPlanId,
            MembershipPlanName = subscription.MembershipPlan.Name,
            StartDate = subscription.StartDate,
            EndDate = subscription.EndDate,
            Status = subscription.Status
        };
    }
}