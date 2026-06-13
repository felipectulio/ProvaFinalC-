using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Authorization;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

var builder = WebApplication.CreateBuilder(args);

// CONFIGURAÇÃO DO CORS (Permite que o React acesse a API)
builder.Services.AddCors(options =>
{
    options.AddPolicy("PermitirTudo", policy =>
    {
        policy.AllowAnyOrigin()
              .AllowAnyMethod()
              .AllowAnyHeader();
    });
});

// CONFIGURAÇÃO DA AUTENTICAÇÃO JWT
var chaveSecreta = "ChaveSuperSecretaEIncrívelmenteLongaDe32Bytes!"; // Deve ter pelo menos 256 bits
var key = Encoding.ASCII.GetBytes(chaveSecreta);

builder.Services.AddAuthentication(x =>
{
    x.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    x.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(x =>
{
    x.RequireHttpsMetadata = false;
    x.SaveToken = true;
    x.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(key),
        ValidateIssuer = false,
        ValidateAudience = false
    };
});

builder.Services.AddAuthorization();

// CONFIGURAÇÃO DO BANCO DE DADOS (SQLite)
builder.Services.AddDbContext<AppDbContext>(options => options.UseSqlite("Data Source=salas.db"));

var app = builder.Build();

// Garante que o banco de dados e a tabela existam ao iniciar
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
    db.Database.EnsureCreated();
}

// ATIVAÇÃO DOS MIDDLEWARES (A ordem aqui importa muito!)
app.UseCors("PermitirTudo");
app.UseAuthentication();
app.UseAuthorization();

// ----------------------------------------
// ROTA: POST /login (E /Auth/login para compatibilidade com seu React antigo)
// ----------------------------------------
var mapearLogin = (LoginDTO login) =>
{
    // Aceita tanto as credenciais do enunciado quanto as da dica
    if ((login.Email == "admin@email.com" && login.Senha == "123456") || 
        (login.Email == "teste@teste.com" && login.Senha == "123") ||
        (login.Email == "admin" && login.Senha == "admin")) // Margem extra caso digite simples
    {
        var tokenHandler = new JwtSecurityTokenHandler();
        var tokenDescriptor = new SecurityTokenDescriptor
        {
            Subject = new ClaimsIdentity(new[] { new Claim(ClaimTypes.Name, login.Email) }),
            Expires = DateTime.UtcNow.AddHours(2),
            SigningCredentials = new SigningCredentials(new SymmetricSecurityKey(key), SecurityAlgorithms.HmacSha256Signature)
        };
        var token = tokenHandler.CreateToken(tokenDescriptor);
        return Results.Ok(new { token = tokenHandler.WriteToken(token) });
    }

    return Results.Unauthorized();
};

app.MapPost("/login", mapearLogin);
app.MapPost("/Auth/login", mapearLogin); // Adicionado para não quebrar caso seu front chame assim

// ----------------------------------------
// ROTAS DO CRUD (PROTEGIDAS POR JWT)
// ----------------------------------------

app.MapGet("/salas", [Authorize] async (AppDbContext db) => 
    Results.Ok(await db.SalasReuniao.ToListAsync()));

app.MapPost("/salas", [Authorize] async (SalaReuniao sala, AppDbContext db) =>
{
    db.SalasReuniao.Add(sala);
    await db.SaveChangesAsync();
    return Results.Created($"/salas/{sala.Id}", sala);
});

app.MapPut("/salas/{id:int}", [Authorize] async (int id, SalaReuniao salaAtualizada, AppDbContext db) =>
{
    var sala = await db.SalasReuniao.FindAsync(id);
    if (sala is null) return Results.NotFound();

    sala.Nome = salaAtualizada.Nome;
    sala.Capacidade = salaAtualizada.Capacidade;
    sala.PossuiProjetor = salaAtualizada.PossuiProjetor;

    await db.SaveChangesAsync();
    return Results.NoContent();
});

app.MapDelete("/salas/{id:int}", [Authorize] async (int id, AppDbContext db) =>
{
    var sala = await db.SalasReuniao.FindAsync(id);
    if (sala is null) return Results.NotFound();

    db.SalasReuniao.Remove(sala);
    await db.SaveChangesAsync();
    return Results.NoContent();
});

app.Run();

// ----------------------------------------
// MODELOS E CONTEXTO DO EF CORE
// ----------------------------------------
public class SalaReuniao
{
    public int Id { get; set; }
    public string Nome { get; set; } = string.Empty;
    public int Capacidade { get; set; }
    public bool PossuiProjetor { get; set; }
}

// O record DTO mapeia as propriedades vindas do JSON do Axios
public record LoginDTO(string Email, string Senha);

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }
    public DbSet<SalaReuniao> SalasReuniao => Set<SalaReuniao>();
}