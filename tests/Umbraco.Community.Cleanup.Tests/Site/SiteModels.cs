using System.Text;
using Microsoft.Extensions.Options;
using Umbraco.Cms.Core.Configuration.Models;
using Umbraco.Cms.Core.Models.PublishedContent;
using Umbraco.Cms.Core.Strings;
using Umbraco.Cms.Infrastructure.ModelsBuilder;
using Umbraco.Cms.Infrastructure.ModelsBuilder.Building;
using Umbraco.Community.Cleanup.CodeScan;
using Umbraco.Community.Cleanup.UnusedProperties;

namespace Umbraco.Community.Cleanup.Tests.Site
{
    // The models of a made-up site, written by the generator of Umbraco: the type "home" has the composition "hero"
    public static class SiteModels
    {
        public const string Namespace = "Shop.Models";

        public static IShortStringHelper ShortStringHelper { get; } =
            new DefaultShortStringHelper(new DefaultShortStringHelperConfig().WithDefault(new RequestHandlerSettings()));

        public static string[] Generate()
        {
            TypeModel hero = NewType(1, "hero", "heroTitle", "hero_text");
            TypeModel home = NewType(2, "home", "intro", "home");
            hero.IsMixin = true;
            home.MixinTypes.Add(hero);

            // C# does not allow a member with the name of its class
            home.Properties.Single(x => x.Alias == "home").ClrName = "HomeText";

            var settings = new ModelsBuilderSettings { ModelsMode = "SourceCodeManual", ModelsNamespace = Namespace };
            var builder = new TextBuilder(settings, new List<TypeModel> { hero, home });

            string[] files = builder.GetModelsToGenerate()
                .Select(x =>
                {
                    var file = new StringBuilder();
                    builder.Generate(file, x);

                    return file.ToString();
                })
                .ToArray();

            return files;
        }

        public static UnusedPropertiesSiteCheck CreateSiteCheck(ICodeLiteralReader codeLiteralReader, bool hasInMemoryModels)
        {
            IPublishedModelFactory factory = hasInMemoryModels ? new InMemoryModelFactory() : new NoopPublishedModelFactory();

            return new UnusedPropertiesSiteCheck(factory, codeLiteralReader, Options.Create(new DeliveryApiSettings()));
        }

        private static TypeModel NewType(int id, string alias, params string[] propertyAliases)
        {
            var type = new TypeModel
            {
                Id = id,
                Alias = alias,
                Name = alias,
                ClrName = UmbracoServices.GetClrName(ShortStringHelper, null, alias),
                ItemType = TypeModel.ItemTypes.Content
            };

            foreach (string propertyAlias in propertyAliases)
            {
                type.Properties.Add(new PropertyModel
                {
                    Alias = propertyAlias,
                    Name = propertyAlias,
                    ClrName = UmbracoServices.GetClrName(ShortStringHelper, null, propertyAlias),
                    ModelClrType = typeof(string)
                });
            }

            return type;
        }

        // The plugin knows the factory of Umbraco by its name, because that class is internal
        private class InMemoryModelFactory : IPublishedModelFactory
        {
            public IPublishedElement CreateModel(IPublishedElement element)
            {
                return element;
            }

            public System.Collections.IList? CreateModelList(string? alias)
            {
                return null;
            }

            public Type GetModelType(string? alias)
            {
                return typeof(IPublishedElement);
            }

            public Type MapModelType(Type type)
            {
                return type;
            }
        }
    }
}
