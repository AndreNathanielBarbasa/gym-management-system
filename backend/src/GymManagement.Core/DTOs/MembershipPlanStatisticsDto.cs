namespace GymManagement.Core.DTOs;

public class MembershipPlanStatisticsDto
{
    public int MembershipPlanId { get; set; }

    public string MembershipPlanName { get; set; } = string.Empty;

    public int TotalSubscriptions { get; set; }

    public int ActiveSubscriptions { get; set; }

    public int ExpiredSubscriptions { get; set; }

    public int CancelledSubscriptions { get; set; }
}