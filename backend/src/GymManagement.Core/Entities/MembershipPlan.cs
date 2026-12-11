
using System.ComponentModel.DataAnnotations;

namespace GymManagement.Core.Entities;

public class MembershipPlan
{
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string Name { get; set; } = string.Empty;

    [MaxLength(500)]
    public string Description { get; set; } = string.Empty;

    [Range(1, 3650)]
    public int DurationInDays { get; set; }

    [Range(typeof(decimal), "0.01", "9999999.99")]
    public decimal Price { get; set; }

    public bool IsActive { get; set; } = true;
}
