
namespace GymManagement.Core.DTOs;

public class DashboardSummaryDto
{
    public int TotalMembers { get; set; }

    public int ActiveMembers { get; set; }

    public int InactiveMembers { get; set; }

    public int TotalMembershipPlans { get; set; }

    public int ActiveMembershipPlans { get; set; }

    public int TotalSubscriptions { get; set; }

    public int ActiveSubscriptions { get; set; }

    public int UpcomingSubscriptions { get; set; }

    public int ExpiredSubscriptions { get; set; }

    public int CancelledSubscriptions { get; set; }
}
