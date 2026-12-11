
using GymManagement.Core.Entities;

namespace GymManagement.Core.DTOs;

public class MemberSubscriptionResponseDto
{
    public int Id { get; set; }

    public int MemberId { get; set; }

    public string MemberName { get; set; } = string.Empty;

    public int MembershipPlanId { get; set; }

    public string MembershipPlanName { get; set; } = string.Empty;

    public DateTime StartDate { get; set; }

    public DateTime EndDate { get; set; }

    public SubscriptionStatus Status { get; set; }
}
