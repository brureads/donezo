using Microsoft.AspNetCore.Mvc;

namespace Donezo.Api.Middleware;

public class ExceptionMiddleware
{
    private readonly RequestDelegate _next;
    private readonly ILogger<ExceptionMiddleware> _logger;

    public ExceptionMiddleware(
        RequestDelegate next,
        ILogger<ExceptionMiddleware> logger)
    {
        _next = next;
        _logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await _next(context);
        }
        catch (Exception ex)
        {
            _logger.LogError(ex, "Erro durante a requisicao.");

            if (context.Response.HasStarted)
                throw;

            var statusCode = ex switch
            {
                KeyNotFoundException => 404,
                ArgumentException => 400,
                UnauthorizedAccessException => 401,
                _ => 500
            };

            var problem = new ProblemDetails
            {
                Status = statusCode,
                Title = statusCode switch
                {
                    404 => "Registro não encontrado.",
                    400 => "Requisição inválida.",
                    401 => "Acesso não autorizado.",
                    _ => "Erro interno do servidor."
                }
            };

            context.Response.Clear();
            context.Response.StatusCode = statusCode;

            await context.Response.WriteAsJsonAsync(
     problem,
     options: null,
     contentType: "application/problem+json",
     cancellationToken: context.RequestAborted);
        }
    }
}