
using GymManagement.Core.DTOs;
using GymManagement.Core.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace GymManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class MembersController : ControllerBase
{
    private readonly IMemberService _memberService;

    public MembersController(IMemberService memberService)
    {
        _memberService = memberService;
    }

    // GET: api/members
    [HttpGet]
    public async Task<ActionResult<List<MemberResponseDto>>> GetAllMembers()
    {
        var members = await _memberService.GetAllMembersAsync();

        return Ok(members);
    }

    // GET: api/members/1
    [HttpGet("{id}")]
    public async Task<ActionResult<MemberResponseDto>> GetMemberById(int id)
    {
        try
        {
            var member = await _memberService.GetMemberByIdAsync(id);

            if (member == null)
            {
                return NotFound(new { message = "Member not found." });
            }

            return Ok(member);
        }
        catch (ArgumentException ex)
        {
            return BadRequest(new { message = ex.Message });
        }
    }

    // POST: api/members
    [HttpPost]
    public async Task<ActionResult<MemberResponseDto>> CreateMember(CreateMemberDto memberDto)
    {
        try
        {
            var createdMember = await _memberService.CreateMemberAsync(memberDto);

            return CreatedAtAction(
                nameof(GetMemberById),
                new { id = createdMember.Id },
                createdMember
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

    // PUT: api/members/1
    [HttpPut("{id}")]
    public async Task<ActionResult<MemberResponseDto>> UpdateMember(
        int id,
        CreateMemberDto memberDto)
    {
        try
        {
            var updatedMember = await _memberService.UpdateMemberAsync(id, memberDto);

            if (updatedMember == null)
            {
                return NotFound(new { message = "Member not found." });
            }

            return Ok(updatedMember);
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

    // DELETE: api/members/1
    [HttpDelete("{id}")]
    public async Task<IActionResult> DeleteMember(int id)
    {
        try
        {
            var deleted = await _memberService.DeleteMemberAsync(id);

            if (!deleted)
            {
                return NotFound(new { message = "Member not found." });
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
