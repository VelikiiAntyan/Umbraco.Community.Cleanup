using Microsoft.Extensions.Logging;

namespace Umbraco.Community.Cleanup.Tests.Site
{
    // Keeps what the plugin logs
    public class ListLogger<T> : ILogger<T>
    {
        public List<(LogLevel Level, string Message)> Entries { get; } = new();

        public List<string> Warnings => Entries.Where(x => x.Level >= LogLevel.Warning).Select(x => x.Message).ToList();

        public IDisposable? BeginScope<TState>(TState state)
            where TState : notnull
        {
            return null;
        }

        public bool IsEnabled(LogLevel logLevel)
        {
            return true;
        }

        public void Log<TState>(LogLevel logLevel, EventId eventId, TState state, Exception? exception, Func<TState, Exception?, string> formatter)
        {
            Entries.Add((logLevel, formatter(state, exception)));
        }
    }
}
