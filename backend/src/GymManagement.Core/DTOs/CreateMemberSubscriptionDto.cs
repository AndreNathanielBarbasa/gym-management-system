
using System.ComponentModel.DataAnnotations;

namespace GymManagement.Core.DTOs;

public class CreateMemberSubscriptionDto
{
    [Range(1, int.MaxValue)]
    public int MemberId { get; set; }

    [Range(1, int.MaxValue)]
    public int MembershipPlanId { get; set; }

    public DateTime StartDate { get; set; }
}
