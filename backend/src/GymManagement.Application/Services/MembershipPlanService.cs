
using GymManagement.Core.DTOs;
using GymManagement.Core.Entities;
using GymManagement.Core.Interfaces;

namespace GymManagement.Application.Services;

public class MembershipPlanService : IMembershipPlanService
{
    private readonly IMembershipPlanRepository _planRepository;

    public MembershipPlanService(IMembershipPlanRepository planRepository)
    {
        _planRepository = planRepository;
    }

    public async Task<List<MembershipPlanResponseDto>> GetAllPlansAsync()
    {
        var plans = await _planRepository.GetAllAsync();

        return plans.Select(MapToResponseDto).ToList();
    }

    public async Task<MembershipPlanResponseDto?> GetPlanByIdAsync(int id)
    {
        if (id <= 0)
        {
            throw new ArgumentException("Invalid membership plan ID.");
        }

        var plan = await _planRepository.GetByIdAsync(id);

        return plan == null ? null : MapToResponseDto(plan);
    }

    public async Task<MembershipPlanResponseDto> CreatePlanAsync(
        CreateMembershipPlanDto planDto)
    {
        ValidatePlan(planDto);

        var plan = new MembershipPlan
        {
            Name = planDto.Name.Trim(),
            Description = planDto.Description.Trim(),
            DurationInDays = planDto.DurationInDays,
            Price = planDto.Price
        };

        await _planRepository.AddAsync(plan);
        await _planRepository.SaveChangesAsync();

        return MapToResponseDto(plan);
    }

    public async Task<MembershipPlanResponseDto?> UpdatePlanAsync(
        int id,
        CreateMembershipPlanDto planDto)
    {
        if (id <= 0)
        {
            throw new ArgumentException("Invalid membership plan ID.");
        }

        ValidatePlan(planDto);

        var existingPlan = await _planRepository.GetByIdAsync(id);

        if (existingPlan == null)
        {
            return null;
        }

        existingPlan.Name = planDto.Name.Trim();
        existingPlan.Description = planDto.Description.Trim();
        existingPlan.DurationInDays = planDto.DurationInDays;
        existingPlan.Price = planDto.Price;

        _planRepository.Update(existingPlan);
        await _planRepository.SaveChangesAsync();

        return MapToResponseDto(existingPlan);
    }

    public async Task<bool> DeletePlanAsync(int id)
    {
        if (id <= 0)
        {
            throw new ArgumentException("Invalid membership plan ID.");
        }

        var plan = await _planRepository.GetByIdAsync(id);

        if (plan == null)
        {
            return false;
        }

        // Prevent deletion when subscriptions reference this plan.
        var hasSubscriptions =
            await _planRepository.HasSubscriptionsAsync(id);

        if (hasSubscriptions)
        {
            throw new InvalidOperationException(
                "Cannot delete this membership plan because existing subscriptions are using it.");
        }

        _planRepository.Delete(plan);
        await _planRepository.SaveChangesAsync();

        return true;
    }

    private static void ValidatePlan(CreateMembershipPlanDto planDto)
    {
        if (string.IsNullOrWhiteSpace(planDto.Name))
        {
            throw new ArgumentException("Membership plan name is required.");
        }

        if (planDto.Name.Trim().Length > 100)
        {
            throw new ArgumentException("Membership plan name cannot exceed 100 characters.");
        }

        if (planDto.Description?.Trim().Length > 500)
        {
            throw new ArgumentException("Description cannot exceed 500 characters.");
        }

        if (planDto.DurationInDays < 1 || planDto.DurationInDays > 3650)
        {
            throw new ArgumentException("Duration must be between 1 and 3650 days.");
        }

        if (planDto.Price < 0.01m || planDto.Price > 9999999.99m)
        {
            throw new ArgumentException("Invalid membership plan price.");
        }
    }

    private static MembershipPlanResponseDto MapToResponseDto(
        MembershipPlan plan)
    {
        return new MembershipPlanResponseDto
        {
            Id = plan.Id,
            Name = plan.Name,
            Description = plan.Description,
            DurationInDays = plan.DurationInDays,
            Price = plan.Price,
            IsActive = plan.IsActive
        };
    }
}
