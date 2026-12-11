
using System.ComponentModel.DataAnnotations;

namespace GymManagement.Core.Entities;

public class Member
{
    public int Id { get; set; }

    [Required]
    [MaxLength(100)]
    public string FirstName { get; set; } = string.Empty;

    [Required]
    [MaxLength(100)]
    public string LastName { get; set; } = string.Empty;

    [Required]
    [EmailAddress]
    [MaxLength(255)]
    public string Email { get; set; } = string.Empty;

    [Required]
    [MaxLength(20)]
    public string ContactNumber { get; set; } = string.Empty;

    public DateTime DateJoined { get; set; } = DateTime.UtcNow;

    public bool IsActive { get; set; } = true;
}
