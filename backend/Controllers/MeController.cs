using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace CleanCompanyAPi.Controllers
{
    [Route("api/me")]
    [ApiController]
    public class MeController : ControllerBase
    {
        [Authorize]
        [HttpGet]
        public IActionResult GetProfile()
        {
            var userClaims = User.Claims.Select(c => new
            {
                c.Type,
                c.Value
            });

            return Ok(userClaims);
        }
    }
}