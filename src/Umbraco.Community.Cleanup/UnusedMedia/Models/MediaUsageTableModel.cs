using NPoco;
using Umbraco.Cms.Infrastructure.Persistence.DatabaseAnnotations;

namespace Umbraco.Community.Cleanup.UnusedMedia.Models
{
    [TableName(TableName)]
    [PrimaryKey("id", AutoIncrement = true)]
    [ExplicitColumns]
    public class MediaUsageTableModel
    {
        public const string TableName = "cleanupMediaUsage";
        public const int MaxSourceLength = 255;

        [Column("id")]
        [PrimaryKeyColumn(AutoIncrement = true)]
        public int Id { get; set; }

        [Column("runId")]
        [Index(IndexTypes.NonClustered, Name = "IX_cleanupMediaUsage_runId_mediaId_ownerId", ForColumns = "runId,mediaId,ownerId")]
        public int RunId { get; set; }

        [Column("mediaId")]
        public int MediaId { get; set; }

        [Column("ownerId")]
        [NullSetting(NullSetting = NullSettings.Null)]
        public int? OwnerId { get; set; }

        [Column("source")]
        [Length(MaxSourceLength)]
        [NullSetting(NullSetting = NullSettings.Null)]
        public string? Source { get; set; }
    }
}
