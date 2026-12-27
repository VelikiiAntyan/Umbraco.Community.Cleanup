using NPoco;
using Umbraco.Cms.Infrastructure.Persistence.DatabaseAnnotations;

namespace Umbraco.Community.Cleanup.UnusedProperties.Models
{
    [TableName(TableName)]
    [PrimaryKey("propertyTypeKey", AutoIncrement = false)]
    [ExplicitColumns]
    public class PropertyValueCountTableModel
    {
        public const string TableName = "cleanupPropertyValueCount";

        [Column("propertyTypeKey")]
        [PrimaryKeyColumn(AutoIncrement = false)]
        public Guid PropertyTypeKey { get; set; }

        [Column("directItems")]
        public int DirectItems { get; set; }

        [Column("blockItems")]
        public int BlockItems { get; set; }

        [Column("lastValueDate")]
        [NullSetting(NullSetting = NullSettings.Null)]
        public DateTime? LastValueDate { get; set; }
    }
}
