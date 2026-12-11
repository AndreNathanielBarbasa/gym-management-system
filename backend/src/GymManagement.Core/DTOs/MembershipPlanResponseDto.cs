
namespace GymManagement.Core.DTOs;

public class MembershipPlanResponseDto
{
    public int Id { get; set; }

    public string Name { get; set; } = string.Empty;

    public string Description { get; set; } = string.Empty;

    public int DurationInDays { get; set; }

    public decimal Price { get; set; }

    public bool IsActive { get; set; }
}
