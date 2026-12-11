
using GymManagement.Core.DTOs;
using GymManagement.Core.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace GymManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MembershipPlansController : ControllerBase
{
    private readonly IMembershipPlanService _planService;

    public MembershipPlansController(IMembershipPlanService planService)
    {
        _planService = planService;
    }

    // GET: api/membershipplans
    [HttpGet]
    public async Task<ActionResult<List<MembershipPlanResponseDto>>> GetAllPlans()
    {
        var plans = await _planService.GetAllPlansAsync();

        return Ok(plans);
    }

    // GET: api/membershipplans/1
    [HttpGet("{id}")]
    public async Task<ActionResult<MembershipPlanResponseDto>> GetPlanById(int id)
    {
        try
        {
            var plan = await _planService.GetPlanByIdAsync(id);

            if (plan == null)
            {
                return NotFound(new { message = "Membership plan not found." });
            }

            return Ok(plan);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // POST: api/membershipplans
    [HttpPost]
    public async Task<ActionResult<MembershipPlanResponseDto>> CreatePlan(
        CreateMembershipPlanDto planDto)
    {
        try
        {
            var createdPlan = await _planService.CreatePlanAsync(planDto);

            return CreatedAtAction(
                nameof(GetPlanById),
                new { id = createdPlan.Id },
                createdPlan);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // PUT: api/membershipplans/1
    [HttpPut("{id}")]
    public async Task<ActionResult<MembershipPlanResponseDto>> UpdatePlan(
        int id,
        CreateMembershipPlanDto planDto)
    {
        try
        {
            var updatedPlan = await _planService.UpdatePlanAsync(id, planDto);

            if (updatedPlan == null)
            {
                return NotFound(new { message = "Membership plan not found." });
            }

            return Ok(updatedPlan);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // DELETE: api/membershipplans/1
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeletePlan(int id)
    {
        try
        {
            var deleted = await _planService.DeletePlanAsync(id);

            if (!deleted)
            {
                return NotFound(new { message = "Membership plan not found." });
            }

            return NoContent();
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
}
