namespace Umbraco.Community.Cleanup
{
    public static class DateTimeExtensions
    {
        // The database gives its UTC dates without a kind
        public static DateTimeOffset AsUtc(this DateTime value)
        {
            DateTime utcValue = value.Kind switch
            {
                DateTimeKind.Utc => value,
                DateTimeKind.Local => value.ToUniversalTime(),
                _ => DateTime.SpecifyKind(value, DateTimeKind.Utc)
            };

            var offset = new DateTimeOffset(utcValue);

            return offset;
        }
    }
}
