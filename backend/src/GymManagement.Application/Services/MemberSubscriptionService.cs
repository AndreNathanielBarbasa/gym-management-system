
using GymManagement.Core.DTOs;
using GymManagement.Core.Entities;
using GymManagement.Core.Interfaces;

namespace GymManagement.Application.Services;

public class MemberSubscriptionService : IMemberSubscriptionService
{
    private readonly IMemberSubscriptionRepository _subscriptionRepository;
    private readonly IMemberRepository _memberRepository;
    private readonly IMembershipPlanRepository _planRepository;

    public MemberSubscriptionService(
        IMemberSubscriptionRepository subscriptionRepository,
        IMemberRepository memberRepository,
        IMembershipPlanRepository planRepository)
    {
        _subscriptionRepository = subscriptionRepository;
        _memberRepository = memberRepository;
        _planRepository = planRepository;
    }

    public async Task<List<MemberSubscriptionResponseDto>> GetAllSubscriptionsAsync()
    {
        var subscriptions = await _subscriptionRepository.GetAllAsync();

        return subscriptions.Select(MapToResponse).ToList();
    }

    public async Task<MemberSubscriptionResponseDto?> GetSubscriptionByIdAsync(int id)
    {
        if (id <= 0)
            throw new ArgumentException("Invalid subscription ID.");

        var subscription = await _subscriptionRepository.GetByIdAsync(id);

        return subscription == null ? null : MapToResponse(subscription);
    }

    public async Task<MemberSubscriptionResponseDto> CreateSubscriptionAsync(
        CreateMemberSubscriptionDto subscriptionDto)
    {
        var member = await _memberRepository.GetByIdAsync(subscriptionDto.MemberId);

        if (member == null)
            throw new InvalidOperationException("Member does not exist.");

        if (!member.IsActive)
            throw new InvalidOperationException("Member is inactive.");

        var plan = await _planRepository.GetByIdAsync(subscriptionDto.MembershipPlanId);

        if (plan == null)
            throw new InvalidOperationException("Membership plan does not exist.");

        if (!plan.IsActive)
            throw new InvalidOperationException("Membership plan is inactive.");

        if (subscriptionDto.StartDate == default)
            throw new ArgumentException("A valid subscription start date is required.");

        if (await _subscriptionRepository.HasActiveSubscriptionAsync(member.Id))
            throw new InvalidOperationException(
                "Member already has an active subscription.");

        var startDate = NormalizeToUtc(subscriptionDto.StartDate);

        var subscription = new MemberSubscription
        {
            MemberId = member.Id,
            MembershipPlanId = plan.Id,
            Member = member,
            MembershipPlan = plan,
            StartDate = startDate,
            EndDate = startDate.AddDays(plan.DurationInDays),
            Status = SubscriptionStatus.Active
        };

        await _subscriptionRepository.AddAsync(subscription);
        await _subscriptionRepository.SaveChangesAsync();

        return MapToResponse(subscription);
    }

    public async Task<MemberSubscriptionResponseDto?> UpdateSubscriptionAsync(
        int id,
        CreateMemberSubscriptionDto subscriptionDto)
    {
        if (id <= 0)
            throw new ArgumentException("Invalid subscription ID.");

        var subscription = await _subscriptionRepository.GetByIdAsync(id);

        if (subscription == null)
            return null;

        var member = await _memberRepository.GetByIdAsync(subscriptionDto.MemberId);

        if (member == null)
            throw new InvalidOperationException("Member does not exist.");

        if (!member.IsActive)
            throw new InvalidOperationException("Member is inactive.");

        var plan = await _planRepository.GetByIdAsync(subscriptionDto.MembershipPlanId);

        if (plan == null)
            throw new InvalidOperationException("Membership plan does not exist.");

        if (!plan.IsActive)
            throw new InvalidOperationException("Membership plan is inactive.");

        if (subscriptionDto.StartDate == default)
            throw new ArgumentException("A valid subscription start date is required.");

        var otherActiveSubscription = (await _subscriptionRepository.GetAllAsync())
            .Any(s =>
                s.Id != id &&
                s.MemberId == member.Id &&
                s.Status == SubscriptionStatus.Active);

        if (otherActiveSubscription)
            throw new InvalidOperationException(
                "Member already has another active subscription.");

        var startDate = NormalizeToUtc(subscriptionDto.StartDate);

        subscription.MemberId = member.Id;
        subscription.MembershipPlanId = plan.Id;
        subscription.Member = member;
        subscription.MembershipPlan = plan;
        subscription.StartDate = startDate;
        subscription.EndDate = startDate.AddDays(plan.DurationInDays);
        subscription.Status = SubscriptionStatus.Active;

        _subscriptionRepository.Update(subscription);
        await _subscriptionRepository.SaveChangesAsync();

        return MapToResponse(subscription);
    }

    public async Task<bool> DeleteSubscriptionAsync(int id)
    {
        if (id <= 0)
            throw new ArgumentException("Invalid subscription ID.");

        var subscription = await _subscriptionRepository.GetByIdAsync(id);

        if (subscription == null)
            return false;

        _subscriptionRepository.Delete(subscription);
        await _subscriptionRepository.SaveChangesAsync();

        return true;
    }

    private static DateTime NormalizeToUtc(DateTime date)
    {
        return date.Kind switch
        {
            DateTimeKind.Utc => date,
            DateTimeKind.Local => date.ToUniversalTime(),
            _ => DateTime.SpecifyKind(date, DateTimeKind.Utc)
        };
    }

    private static MemberSubscriptionResponseDto MapToResponse(
        MemberSubscription subscription)
    {
        return new MemberSubscriptionResponseDto
        {
            Id = subscription.Id,
            MemberId = subscription.MemberId,
            MemberName = $"{subscription.Member.FirstName} {subscription.Member.LastName}",
            MembershipPlanId = subscription.MembershipPlanId,
            MembershipPlanName = subscription.MembershipPlan.Name,
            StartDate = subscription.StartDate,
            EndDate = subscription.EndDate,
            Status = subscription.Status
        };
    }
}
