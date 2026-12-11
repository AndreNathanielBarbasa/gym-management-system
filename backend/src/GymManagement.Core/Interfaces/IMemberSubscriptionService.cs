using GymManagement.Core.DTOs;

namespace GymManagement.Core.Interfaces;

public interface IMemberSubscriptionService
{
    Task<List<MemberSubscriptionResponseDto>> GetAllSubscriptionsAsync();

    Task<MemberSubscriptionResponseDto?> GetSubscriptionByIdAsync(int id);

    Task<MemberSubscriptionResponseDto> CreateSubscriptionAsync(
        CreateMemberSubscriptionDto subscriptionDto);

    Task<MemberSubscriptionResponseDto?> UpdateSubscriptionAsync(
        int id,
        CreateMemberSubscriptionDto subscriptionDto);

    Task<bool> DeleteSubscriptionAsync(int id);
}