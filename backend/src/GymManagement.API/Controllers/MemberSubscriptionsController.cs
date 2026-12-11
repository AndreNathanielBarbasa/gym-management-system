
using GymManagement.Core.DTOs;
using GymManagement.Core.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace GymManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MemberSubscriptionsController : ControllerBase
{
    private readonly IMemberSubscriptionService _subscriptionService;

    public MemberSubscriptionsController(
        IMemberSubscriptionService subscriptionService)
    {
        _subscriptionService = subscriptionService;
    }

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var subscriptions =
            await _subscriptionService.GetAllSubscriptionsAsync();

        return Ok(subscriptions);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var subscription =
            await _subscriptionService.GetSubscriptionByIdAsync(id);

        if (subscription == null)
            return NotFound();

        return Ok(subscription);
    }

    [HttpPost]
    public async Task<IActionResult> Create(
        CreateMemberSubscriptionDto subscriptionDto)
    {
        try
        {
            var subscription =
                await _subscriptionService.CreateSubscriptionAsync(subscriptionDto);

            return CreatedAtAction(
                nameof(GetById),
                new { id = subscription.Id },
                subscription
            );
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
        catch (InvalidOperationException ex)
        {
            return Conflict(new { message = ex.Message });
        }
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(
        int id,
        CreateMemberSubscriptionDto subscriptionDto)
    {
        var subscription =
            await _subscriptionService.UpdateSubscriptionAsync(id, subscriptionDto);

        if (subscription == null)
            return NotFound();

        return Ok(subscription);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted =
            await _subscriptionService.DeleteSubscriptionAsync(id);

        if (!deleted)
            return NotFound();

        return NoContent();
    }
}
