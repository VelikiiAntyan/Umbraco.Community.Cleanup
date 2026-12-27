using NPoco;
using Umbraco.Cms.Infrastructure.Persistence.DatabaseAnnotations;

namespace Umbraco.Community.Cleanup.Analysis.Models
{
    [TableName(TableName)]
    [PrimaryKey("id", AutoIncrement = true)]
    [ExplicitColumns]
    public class AnalysisHistoryTableModel
    {
        public const string TableName = "cleanupAnalysisHistory";

        [Column("id")]
        [PrimaryKeyColumn(AutoIncrement = true)]
        public int Id { get; set; }

        [Column("analysis")]
        [Length(50)]
        public string Analysis { get; set; } = string.Empty;

        [Column("finished")]
        public DateTime Finished { get; set; }

        [Column("itemCount")]
        public int ItemCount { get; set; }

        [Column("totalFileSize")]
        [NullSetting(NullSetting = NullSettings.Null)]
        public long? TotalFileSize { get; set; }

        [Column("removedCount")]
        public int RemovedCount { get; set; }
    }
}
