# Umbraco Community Cleanup

[![NuGet](https://img.shields.io/nuget/v/Umbraco.Community.Cleanup?label=NuGet&color=f5c1bc&labelColor=1b264f)](https://www.nuget.org/packages/Umbraco.Community.Cleanup)
![Umbraco 17.4 or newer](https://img.shields.io/badge/Umbraco-17.4%2B-f5c1bc?labelColor=1b264f)
[![License: MIT](https://img.shields.io/badge/license-MIT-f5c1bc?labelColor=1b264f)](https://github.com/VelikiiAntyan/Umbraco.Community.Cleanup/blob/main/LICENSE)

**Finds what your Umbraco 17 site no longer uses: media, unpublished pages, dictionary items, properties and data types. You look through the lists in the backoffice and decide what goes.**

![The Overview page: five cards with the number of unused media, unpublished pages, unused dictionary items, unused properties and unused data types](https://raw.githubusercontent.com/VelikiiAntyan/Umbraco.Community.Cleanup/main/docs/images/overview.png)

## The problem

After a few years every site is full of leftovers: photos of an old campaign, drafts that nobody finished, texts for a button that is gone, properties that no template reads. They take up space, and editors and developers have to look past them every day.

Nobody deletes them, because nobody is sure. Umbraco shows where one item is used, but it has no list of everything that is unused. It also misses some uses, for example a file that a text links by its path. For a dictionary item or a property it does not show whether your code still reads it.

This plugin does that search for the whole site and gives you five lists.

## The five lists

### Unused media

Files that no page, media item, member, document blueprint or dictionary item uses and that your code, views, CSS and settings do not name, and how much space they take. Point at a small picture to see a large one. Files added in the last 30 days are hidden at first.

![The list of unused media with file type, size, date and user, and a large preview of one photo](https://raw.githubusercontent.com/VelikiiAntyan/Umbraco.Community.Cleanup/main/docs/images/unused-media.png)

### Unpublished pages

Pages that are not published and that nothing uses, with who edited, published and unpublished them, and when. Pages edited in the last year are hidden at first.

![The list of unpublished pages with their type, state, dates, users and number of subpages](https://raw.githubusercontent.com/VelikiiAntyan/Umbraco.Community.Cleanup/main/docs/images/unpublished-pages.png)

### Unused dictionary items

Items whose key is not in your compiled code, your views or the labels of the backoffice.

![The list of unused dictionary items with their texts in two languages](https://raw.githubusercontent.com/VelikiiAntyan/Umbraco.Community.Cleanup/main/docs/images/unused-dictionary-items.png)

### Unused properties

Properties of document, element, media and member types whose alias is not in your code, views, settings or `App_Plugins`. A property that is read from a ModelsBuilder model, for example as `Model.HeroTitle`, counts as used. Properties with saved values are hidden at first.

![The list of unused properties with their type, tab and data type](https://raw.githubusercontent.com/VelikiiAntyan/Umbraco.Community.Cleanup/main/docs/images/unused-properties.png)

### Unused data types

Data types that no property and no collection uses. The default data types of Umbraco are never listed.

![The list of unused data types with their editor, folder and dates](https://raw.githubusercontent.com/VelikiiAntyan/Umbraco.Community.Cleanup/main/docs/images/unused-data-types.png)

## Nothing goes without a check

The plugin removes only what you select. Right before that it checks every item again, and an item in use stays. For media, pages and properties you see the result before you confirm:

![The dialog before media is moved: three files will be moved, one will not, because a page uses it now](https://raw.githubusercontent.com/VelikiiAntyan/Umbraco.Community.Cleanup/main/docs/images/check.png)

| List | A user also needs the section | Removed items |
|---|---|---|
| Unused media | Media | go to the recycle bin, the space is free only after you empty it |
| Unpublished pages | Content | go to the recycle bin, with their subpages |
| Unused dictionary items | Translation | are deleted for good, "Download" saves a copy that Umbraco can import |
| Unused properties | Settings | are deleted for good, with their values |
| Unused data types | Settings | are deleted for good |

## Why this plugin

- **It looks where Umbraco does not.** For media and pages it reads the saved values too, also inside blocks and rich texts, and the texts of dictionary items. For media, dictionary items and properties it reads your DLLs and views.
- **It works right after the install.** No settings, no code, nothing to import. The first check runs by itself.
- **You can work through long lists.** Filter them, for example by folder, type, user or date, sort them by column and remove many items at once.
- **You see the progress.** Media, pages and properties keep a history of their checks: how many items there were and how many you cleaned up.
- **It respects your rules.** Users see only the media and pages they have access to. What a site forbids with the Environment Permissions of Umbraco (since 17.9) can't be deleted. The Umbraco log says who removed how many items.
- **It fits your site.** Optional settings add your own database tables to the search or keep types and properties off the lists.
- **It is free**, with the MIT license. It works on SQL Server and SQLite.

## Start

```shell
dotnet add package Umbraco.Community.Cleanup
```

1. Start the site. The first check of the content runs by itself.
2. Add the group **Cleanup** to your user: Users > your user > Groups.
3. Take a database backup, reload the backoffice and open the section **Cleanup**.

The Overview page shows the optional settings, with the JSON for `appsettings.json`.

## Limits

- **The plugin can miss a use**, so look through a list before you delete. It does not see what another app or a headless front end reads, or a key or a path that the code builds from parts.
- **Umbraco Forms:** the plugin does not read the forms. What only a form uses, for example a dictionary item or a data type, is listed as unused.
- **Unused media:** a file that your code finds by its number, for example `Umbraco.Media(1234)`, is listed as unused.
- **Unpublished pages:** a page that only your code or views name is listed as unused.
- **Unused properties:** code that reads a whole page at once, for example to send it as JSON, is not seen. On a site with ModelsBuilder models the tab says so.
- **Large cleanups take time.** Moving media to the recycle bin can take seconds per file, and the browser tab has to stay open.
- **Versions:** Umbraco 17.4 or newer, not 18. On an older 17 update Umbraco first, the install would raise only a part of its packages.
- **Not included:** unused document types, duplicate files, and files on the disk without a media item.

## Uninstall

Remove the package, delete the user group **Cleanup** and run this on the database:

```sql
DROP TABLE cleanupMediaUsage;
DROP TABLE cleanupMediaCandidate;
DROP TABLE cleanupPageLink;
DROP TABLE cleanupPropertyValueCount;
DROP TABLE cleanupAnalysisHistory;
DELETE FROM umbracoKeyValue WHERE [key] LIKE '%Umbraco.Community.Cleanup%';
```

## Questions and ideas

Write [an issue on GitHub](https://github.com/VelikiiAntyan/Umbraco.Community.Cleanup/issues).

To build the plugin from source, open `Umbraco.Community.Cleanup.sln` in Visual Studio 2026. The built client is in the repository. To change it, use Node 24.13 or newer in `src/Umbraco.Community.Cleanup/Client`: `npm install`, then `npm run build`. How it works inside is in the [development notes](https://github.com/VelikiiAntyan/Umbraco.Community.Cleanup/blob/main/docs/development.md).

MIT © Anton Olefirenko
