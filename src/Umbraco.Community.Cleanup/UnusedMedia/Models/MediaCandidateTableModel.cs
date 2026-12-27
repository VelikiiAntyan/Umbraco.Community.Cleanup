using NPoco;
using Umbraco.Cms.Infrastructure.Persistence.DatabaseAnnotations;

namespace Umbraco.Community.Cleanup.UnusedMedia.Models
{
    [TableName(TableName)]
    [PrimaryKey(new[] { "runId", "mediaId" }, AutoIncrement = false)]
    [ExplicitColumns]
    public class MediaCandidateTableModel
    {
        public const string TableName = "cleanupMediaCandidate";
        public const int MaxFileTypeLength = 50;

        [Column("runId")]
        [PrimaryKeyColumn(AutoIncrement = false, Name = "PK_cleanupMediaCandidate", OnColumns = "runId, mediaId")]
        public int RunId { get; set; }

        [Column("mediaId")]
        public int MediaId { get; set; }

        [Column("usedOnlyByTrashedItems")]
        public bool UsedOnlyByTrashedItems { get; set; }

        [Column("fileSize")]
        [NullSetting(NullSetting = NullSettings.Null)]
        public long? FileSize { get; set; }

        [Column("fileType")]
        [Length(MaxFileTypeLength)]
        public string FileType { get; set; } = string.Empty;
    }
}
