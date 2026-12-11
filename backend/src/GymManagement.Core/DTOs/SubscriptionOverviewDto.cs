namespace GymManagement.Core.DTOs;

public class SubscriptionOverviewDto
{
    public List<MemberSubscriptionResponseDto> ActiveSubscriptions { get; set; } = new();

    public List<MemberSubscriptionResponseDto> UpcomingSubscriptions { get; set; } = new();

    public List<MemberSubscriptionResponseDto> ExpiredSubscriptions { get; set; } = new();

    public List<MemberSubscriptionResponseDto> CancelledSubscriptions { get; set; } = new();
}