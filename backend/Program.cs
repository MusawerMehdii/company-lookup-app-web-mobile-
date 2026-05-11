using CleanCompanyAPi.Controllers;
using CleanCompanyAPi.Data;
using CleanCompanyAPi.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

// 🔴 FORCE backend to listen on ALL network interfaces (THIS IS CORRECT)
builder.WebHost.ConfigureKestrel(serverOptions =>
{
    serverOptions.ListenAnyIP(5172); // HTTP
});

// Services
builder.Services.AddControllers();

builder.Services.AddScoped<ICompanyService, CompanyService>();
builder.Services.AddHttpClient<CompaniesController>();

builder.Services
    .AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(options =>
    {
        options.Authority = $"https://{builder.Configuration["Auth0:Domain"]}/";
        options.Audience = builder.Configuration["Auth0:Audience"];
        options.TokenValidationParameters = new TokenValidationParameters
        {
            NameClaimType = "name"
        };
    });

builder.Services.AddAuthorization();

builder.Services.AddCors(options =>
{
    options.AddPolicy("FrontendPolicy", policy =>
    {
        policy
            .AllowAnyOrigin() // 🔴 IMPORTANT FOR MOBILE
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

builder.Services.AddDbContext<AppDbContext>(options =>
    options.UseSqlServer(builder.Configuration.GetConnectionString("DefaultConnection")));

var app = builder.Build();

// ❌ REMOVE HTTPS REDIRECTION (THIS WAS BREAKING IT)
// app.UseHttpsRedirection();

app.UseCors("FrontendPolicy");

app.UseAuthentication();
app.UseAuthorization();

app.MapControllers();

// 🔴 DEBUG TEST ROUTE (TEMPORARY)
app.MapGet("/", () => "API WORKING");

app.Run();