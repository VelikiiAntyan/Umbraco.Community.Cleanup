using System.Text.Json;
using Umbraco.Community.Cleanup.UnusedProperties;
using Umbraco.Community.Cleanup.UnusedProperties.Models;

namespace Umbraco.Community.Cleanup.Tests.UnusedProperties
{
    public class BlockValueCounterTests
    {
        private const int _node = 100;
        private const int _title = 1;
        private const int _isWide = 2;
        private const int _inner = 3;

        private const string _block = "11111111-1111-4111-8111-111111111111";
        private const string _otherBlock = "22222222-2222-4222-8222-222222222222";
        private const string _blockUdi = "umb://element/11111111111141118111111111111111";
        private const string _cardType = "33333333-3333-4333-8333-333333333333";

        [Fact]
        public void A_value_in_a_block_is_counted()
        {
            Assert.True(HasTitle(Blocks("\"Lake\"")));
        }

        [Fact]
        public void A_value_in_the_settings_of_a_block_is_counted()
        {
            string value = $$"""
                { "layout": { "Umbraco.BlockList": [ { "contentKey": "{{_otherBlock}}", "settingsKey": "{{_block}}" } ] },
                  "contentData": [],
                  "settingsData": [ { "key": "{{_block}}", "contentTypeKey": "{{_cardType}}", "values": [ { "alias": "title", "value": "Lake" } ] } ] }
                """;

            Assert.True(HasTitle(value));
        }

        [Fact]
        public void A_value_in_an_area_of_a_block_grid_is_counted()
        {
            string value = $$"""
                { "layout": { "Umbraco.BlockGrid": [ { "contentKey": "{{_otherBlock}}", "areas": [ { "key": "{{_otherBlock}}", "items": [ { "contentKey": "{{_block}}", "areas": [] } ] } ] } ] },
                  "contentData": [ { "key": "{{_block}}", "contentTypeKey": "{{_cardType}}", "values": [ { "alias": "title", "value": "Lake" } ] } ] }
                """;

            Assert.True(HasTitle(value));
        }

        [Fact]
        public void A_value_in_a_block_of_a_rich_text_is_counted()
        {
            Assert.True(HasTitle($$"""{ "markup": "<p>Text</p>", "blocks": {{Blocks("\"Lake\"")}} }"""));
        }

        [Fact]
        public void A_value_in_a_block_inside_a_block_is_counted()
        {
            string inner = Blocks("\"Lake\"");

            Assert.True(HasTitle(Blocks(inner, "inner")));
            Assert.True(HasTitle(Blocks(JsonSerializer.Serialize(inner), "inner")));
        }

        [Fact]
        public void A_value_saved_by_an_older_Umbraco_is_counted()
        {
            string value = $$"""
                { "layout": { "Umbraco.BlockList": [ { "contentUdi": "{{_blockUdi}}" } ] },
                  "contentData": [ { "udi": "{{_blockUdi}}", "contentTypeKey": "{{_cardType}}", "title": "Lake" } ] }
                """;

            Assert.True(HasTitle(value));
        }

        [Theory]
        [InlineData("null")]
        [InlineData("\"\"")]
        [InlineData("\" \"")]
        [InlineData("\"[]\"")]
        [InlineData("\"{}\"")]
        [InlineData("[]")]
        [InlineData("{}")]
        public void An_empty_value_is_not_counted(string value)
        {
            Assert.False(HasTitle(Blocks(value)));
        }

        [Theory]
        [InlineData("isWide", "true", true)]
        [InlineData("isWide", "\"1\"", true)]
        [InlineData("isWide", "false", false)]
        [InlineData("isWide", "0", false)]
        [InlineData("isWide", "\"0\"", false)]
        [InlineData("isWide", "\"false\"", false)]
        [InlineData("title", "0", true)]
        public void Off_is_a_value_only_when_the_property_is_not_a_true_false(string alias, string value, bool isCounted)
        {
            int propertyTypeId = alias == "isWide" ? _isWide : _title;

            Assert.Equal(isCounted, Count(Blocks(value, alias)).ContainsKey(propertyTypeId));
        }

        [Fact]
        public void A_block_that_is_not_in_the_layout_is_not_counted()
        {
            string value = $$"""
                { "layout": { "Umbraco.BlockList": [ { "contentKey": "{{_otherBlock}}" } ] },
                  "contentData": [ { "key": "{{_block}}", "contentTypeKey": "{{_cardType}}", "values": [ { "alias": "title", "value": "Lake" } ] } ] }
                """;

            Assert.False(HasTitle(value));
        }

        [Fact]
        public void Items_are_counted_once_with_the_date_of_the_last_value()
        {
            var counter = new BlockValueCounter(CreateSchema());
            var date = new DateTime(2026, 5, 1);
            counter.Add(_node, date, Blocks("\"Lake\""));
            counter.Add(_node, date.AddDays(-1), Blocks("\"Lake\""));
            counter.Add(_node + 1, date.AddDays(-2), Blocks("\"Lake\""));

            Assert.Equal(new[] { _node, _node + 1 }, counter.Counts[_title].NodeIds.Order());
            Assert.Equal(date, counter.Counts[_title].LastValueDate);
        }

        private static string Blocks(string value, string alias = "title")
        {
            string blocks = $$"""
                { "layout": { "Umbraco.BlockList": [ { "contentKey": "{{_block}}" } ] },
                  "contentData": [ { "key": "{{_block}}", "contentTypeKey": "{{_cardType}}", "values": [ { "alias": "{{alias}}", "value": {{value}} } ] } ] }
                """;

            return blocks;
        }

        private static bool HasTitle(string value)
        {
            return Count(value).ContainsKey(_title);
        }

        private static Dictionary<int, BlockValueCountModel> Count(string value)
        {
            var counter = new BlockValueCounter(CreateSchema());
            counter.Add(_node, new DateTime(2026, 5, 1), value);

            return counter.Counts;
        }

        // The title belongs to a composition of the card
        private static PropertySchema CreateSchema()
        {
            var schema = new PropertySchema(
                new List<PropertyTypeRowModel>
                {
                    new() { Id = _title, Alias = "title", ContentTypeId = 2, DataTypeId = 1 },
                    new() { Id = _isWide, Alias = "isWide", ContentTypeId = 1, DataTypeId = 2 },
                    new() { Id = _inner, Alias = "inner", ContentTypeId = 1, DataTypeId = 1 }
                },
                new List<ContentTypeRowModel>
                {
                    new() { Id = 1, Key = new Guid(_cardType), Alias = "card", IsElement = true },
                    new() { Id = 2, Key = Guid.NewGuid(), Alias = "cardBase", IsElement = true }
                },
                new List<PropertyGroupRowModel>(),
                new List<DataTypeRowModel>
                {
                    new() { Id = 1, EditorAlias = "Umbraco.TextBox" },
                    new() { Id = 2, EditorAlias = "Umbraco.TrueFalse" }
                },
                new List<CompositionRowModel> { new() { ParentContentTypeId = 2, ChildContentTypeId = 1 } },
                new List<int>());

            return schema;
        }
    }
}
