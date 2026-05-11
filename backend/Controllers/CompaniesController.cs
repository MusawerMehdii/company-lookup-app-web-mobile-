using CleanCompanyAPi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Net;

namespace CleanCompanyAPi.Controllers
{
    [Authorize]
    [Route("api/companies")]
    [ApiController]
    public class CompaniesController : ControllerBase
    {
        private readonly HttpClient _httpClient;

        public CompaniesController(HttpClient httpClient)
        {
            _httpClient = httpClient;
        }

        [HttpGet]
        public async Task<IActionResult> SearchCompanies(string query)
        {
            if (string.IsNullOrWhiteSpace(query))
                return BadRequest("Query parameter is required.");

            try
            {
                var response = await _httpClient.GetAsync(
                    $"https://data.brreg.no/enhetsregisteret/api/enheter?navn={query}");

                if (!response.IsSuccessStatusCode)
                    return StatusCode((int)HttpStatusCode.BadGateway,
                        "External API error while searching companies.");

                var content = await response.Content.ReadAsStringAsync();
                return Content(content, "application/json");
            }
            catch (TaskCanceledException)
            {
                return StatusCode((int)HttpStatusCode.GatewayTimeout,
                    "External API request timed out.");
            }
        }

        [HttpGet("{orgnr}")]
        public async Task<IActionResult> GetCompany(string orgnr)
        {
            if (string.IsNullOrWhiteSpace(orgnr))
                return BadRequest("Organization number is required.");

            try
            {
                var response = await _httpClient.GetAsync(
                    $"https://data.brreg.no/enhetsregisteret/api/enheter/{orgnr}");

                if (response.StatusCode == HttpStatusCode.NotFound)
                    return NotFound($"Company with orgnr {orgnr} not found.");

                if (!response.IsSuccessStatusCode)
                    return StatusCode((int)HttpStatusCode.BadGateway,
                        "External API error while fetching company.");

                var content = await response.Content.ReadAsStringAsync();
                return Content(content, "application/json");
            }
            catch (TaskCanceledException)
            {
                return StatusCode((int)HttpStatusCode.GatewayTimeout,
                    "External API request timed out.");
            }
        }
    }
}