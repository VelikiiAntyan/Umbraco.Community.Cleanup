using Umbraco.Cms.Core.Models;
using DataTypeGuids = Umbraco.Cms.Core.Constants.DataTypes.Guids;

namespace Umbraco.Community.Cleanup.UnusedDataTypes
{
    public static class UmbracoDefaultDataTypes
    {
        private static readonly Guid _listViewMembersGuid = new Guid("aa2c52a0-ce87-4e65-a47c-7df09358585d");

        private static readonly Guid _mediaPickerLegacyGuid = new Guid("135d60e0-64d9-49ed-ab08-893c9ba44ae5");

        private static readonly Guid _multipleMediaPickerLegacyGuid = new Guid("9dbbcbbb-2327-434a-b355-af1b84e5010a");

        private static readonly HashSet<Guid> _keys = new HashSet<Guid>
        {
            DataTypeGuids.LabelStringGuid,
            DataTypeGuids.LabelIntGuid,
            DataTypeGuids.LabelBigIntGuid,
            DataTypeGuids.LabelDateTimeGuid,
            DataTypeGuids.LabelTimeGuid,
            DataTypeGuids.LabelDecimalGuid,
            new Guid(DataTypeGuids.LabelBytes),
            new Guid(DataTypeGuids.LabelPixels),
            DataTypeGuids.UploadGuid,
            DataTypeGuids.UploadVideoGuid,
            DataTypeGuids.UploadAudioGuid,
            DataTypeGuids.UploadArticleGuid,
            DataTypeGuids.UploadVectorGraphicsGuid,
            DataTypeGuids.TextareaGuid,
            DataTypeGuids.TextstringGuid,
            DataTypeGuids.RichtextEditorGuid,
            DataTypeGuids.NumericGuid,
            DataTypeGuids.CheckboxGuid,
            DataTypeGuids.CheckboxListGuid,
            DataTypeGuids.DropdownGuid,
            DataTypeGuids.DatePickerGuid,
            DataTypeGuids.RadioboxGuid,
            DataTypeGuids.DropdownMultipleGuid,
            DataTypeGuids.ApprovedColorGuid,
            DataTypeGuids.DatePickerWithTimeGuid,
            DataTypeGuids.ListViewContentGuid,
            DataTypeGuids.ListViewMediaGuid,
            DataTypeGuids.TagsGuid,
            DataTypeGuids.ImageCropperGuid,
            DataTypeGuids.ContentPickerGuid,
            DataTypeGuids.MemberPickerGuid,
            DataTypeGuids.RelatedLinksGuid,
            DataTypeGuids.MediaPicker3Guid,
            DataTypeGuids.MediaPicker3MultipleGuid,
            DataTypeGuids.MediaPicker3SingleImageGuid,
            DataTypeGuids.MediaPicker3MultipleImagesGuid,
            DataTypeGuids.DateTimePickerWithTimeZoneGuid,
            _listViewMembersGuid,
            _mediaPickerLegacyGuid,
            _multipleMediaPickerLegacyGuid
        };

        public static bool Contains(IDataType dataType)
        {
            bool isDefault = Contains(dataType.Id, dataType.Key);

            return isDefault;
        }

        public static bool Contains(int id, Guid key)
        {
            bool isDefault = id < 0 || _keys.Contains(key);

            return isDefault;
        }
    }
}
