
using System.ComponentModel.DataAnnotations;

namespace GymManagement.Core.Entities;

public class MemberSubscription
{
    public int Id { get; set; }

    public int MemberId { get; set; }

    public int MembershipPlanId { get; set; }

    public DateTime StartDate { get; set; }

    public DateTime EndDate { get; set; }

    public SubscriptionStatus Status { get; set; } = SubscriptionStatus.Active;

    // Navigation properties
    public Member Member { get; set; } = null!;

    public MembershipPlan MembershipPlan { get; set; } = null!;
}

public enum SubscriptionStatus
{
    Active = 1,
    Expired = 2,
    Cancelled = 3
}
