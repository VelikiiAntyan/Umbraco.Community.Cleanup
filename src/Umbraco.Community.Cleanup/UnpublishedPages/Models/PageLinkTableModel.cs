using NPoco;
using Umbraco.Cms.Infrastructure.Persistence.DatabaseAnnotations;

namespace Umbraco.Community.Cleanup.UnpublishedPages.Models
{
    [TableName(TableName)]
    [PrimaryKey("id", AutoIncrement = true)]
    [ExplicitColumns]
    public class PageLinkTableModel
    {
        public const string TableName = "cleanupPageLink";

        [Column("id")]
        [PrimaryKeyColumn(AutoIncrement = true)]
        public int Id { get; set; }

        [Column("pageId")]
        [Index(IndexTypes.NonClustered, Name = "IX_cleanupPageLink_pageId_ownerId", ForColumns = "pageId,ownerId")]
        public int PageId { get; set; }

        [Column("ownerId")]
        public int OwnerId { get; set; }
    }
}
