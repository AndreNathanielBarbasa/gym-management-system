
using GymManagement.Core.Interfaces;
using Microsoft.AspNetCore.Mvc;

namespace GymManagement.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class DashboardController : ControllerBase
{
    private readonly IDashboardService _dashboardService;

    public DashboardController(IDashboardService dashboardService)
    {
        _dashboardService = dashboardService;
    }

    [HttpGet("summary")]
    public async Task<IActionResult> GetSummary()
    {
        var summary = await _dashboardService.GetSummaryAsync();

        return Ok(summary);
    }

    [HttpGet("subscriptions")]
    public async Task<IActionResult> GetSubscriptionOverview()
    {
        var overview =
            await _dashboardService.GetSubscriptionOverviewAsync();

        return Ok(overview);
    }

    [HttpGet("membership-statistics")]
    public async Task<IActionResult> GetMembershipStatistics()
    {
        var statistics =
            await _dashboardService.GetMembershipStatisticsAsync();

        return Ok(statistics);
    }
}
