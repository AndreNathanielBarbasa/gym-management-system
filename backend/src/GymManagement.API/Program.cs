
using GymManagement.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using GymManagement.Core.Interfaces;
using GymManagement.Infrastructure.Repositories;
using GymManagement.Application.Services;

var builder = WebApplication.CreateBuilder(args);

// Register services.
builder.Services.AddOpenApi();
builder.Services.AddControllers();

// Configure CORS for the React frontend.
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins(
                "http://localhost:5173",
                "https://gym-management-system-eight-blue.vercel.app"
              )
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

// Configure PostgreSQL database connection.
var connectionString = builder.Configuration.GetConnectionString("DefaultConnection");

builder.Services.AddDbContext<GymDbContext>(options =>
    options.UseNpgsql(connectionString));

// Register repository and service dependencies.
builder.Services.AddScoped<IMemberRepository, MemberRepository>();
builder.Services.AddScoped<IMemberService, MemberService>();

builder.Services.AddScoped<IMembershipPlanRepository, MembershipPlanRepository>();
builder.Services.AddScoped<IMembershipPlanService, MembershipPlanService>();
builder.Services.AddScoped<IMemberSubscriptionRepository, MemberSubscriptionRepository>();
builder.Services.AddScoped<IMemberSubscriptionService, MemberSubscriptionService>();
builder.Services.AddScoped<IDashboardRepository, DashboardRepository>();
builder.Services.AddScoped<IDashboardService, DashboardService>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.MapOpenApi();
}

// Enable CORS.
app.UseCors("AllowFrontend");

app.UseHttpsRedirection();

// Activate API controllers.
app.MapControllers();

app.Run();
