# Development notes

How the plugin works inside, what was decided and why, and what to check after a change. The page for users is `README.md` in the root.

`P/` means `src/Umbraco.Community.Cleanup/`.

## What it does

A backoffice section "Cleanup" with an Overview and five tabs. Each tab lists items that nothing uses and removes the selected ones.

| Tab | Lists | Removes | Needs the section |
|---|---|---|---|
| Unused media | files that no reference, saved value, dictionary text, extra table, code, file or setting of the site uses | to the media recycle bin | Media |
| Unpublished pages | pages that are not published and that nothing outside the recycle bin uses | to the content recycle bin, with all pages below | Content |
| Unused dictionary items | items whose key is not in the site's code, views or backoffice labels | for good | Translation |
| Unused properties | property types whose alias or model name is not in code, views, settings, labels or `App_Plugins` | for good, with all values | Settings |
| Unused data types | data types that no property and no collection uses | for good | Settings |

Rules of the plugin (decided):
1. By default every tab lists only dead items: nothing uses them, and their removal removes nothing used, for example a parent with a used item below it. A filter may show other items, but those can't be removed. Exception: a property with values can be removed after a red warning in the confirm dialog.
2. An item that only items in the recycle bin use counts as unused.
3. A user opens a tab and sees the results: no button, scan or import comes first. Exception: media, pages and properties need the result of an analysis. The first one runs by itself after the install, later ones only when a user clicks "Run again".
4. The plugin finds the items itself. Nothing is prepared outside the site.
5. It is a NuGet package for any Umbraco 17 site: a package reference, no registration code, optional settings. It uses only Umbraco services and core tables, nothing that a site adds.
6. It works on SQL Server and SQLite: queries are built with NPoco `Sql<ISqlContext>` and paged by NPoco, casts and JSON are handled in C#. No long `UNION ALL` or `VALUES` lists, SQLite allows 500 terms.

Decided against as tabs: the media recycle bin, empty media folders, duplicate media, users who never logged in. Media without a file and files without a media item need a check of the whole media storage, so they can't open at once. Old content versions are deleted by Umbraco's own cleanup job. Tabs that would fit: types with no items, data types whose editor UI is missing.

## Project and build

- Razor class library, `net10.0`, with `Nullable` and `ImplicitUsings` on. The client is built into `P/wwwroot/App_Plugins/UmbracoCommunityCleanup/`. The built files and `package-lock.json` are committed, so a build in Visual Studio needs no npm.
- The solution is `Umbraco.Community.Cleanup.sln` in the root of the repository. It needs Visual Studio 2026 (.NET 10).
- `tests/Umbraco.Community.Cleanup.Tests` holds the tests of how the plugin finds uses, see "Tests". It is not a part of the package.
- Package versions are in `P/Umbraco.Community.Cleanup.csproj`. The Umbraco packages have the range `[17.4.0, 18)`, see "NuGet package".
- Version: one `<Version>` in the csproj. The target `WriteUmbracoPackageVersion` writes it into both `umbraco-package.json` files before each build. The backoffice uses it as the cache buster of the bundle URL, so raise it with every release.
- Client (`P/Client`): Vite, TypeScript, Lit, `@umbraco-cms/backoffice`, Node 24.13 or newer. `npm run build` builds it, `npm run watch` rebuilds on change and adds source maps. Run `npm run build` before a commit: it removes them, they must not get into the package.
- `npm run generate-client` rebuilds `P/Client/src/api` from the Swagger document `/umbraco/swagger/umbracocommunitycleanup/swagger.json`. Put the URL of the running site into the script in `P/Client/package.json` first, and do not commit it.
- API: `/umbraco/umbracocommunitycleanup/api/v1/`. Umbraco's Swagger filter adds the 401 and 403 answers. A `ProducesResponseType(401)` on an action breaks the document (duplicate key).
- Texts: area `umbracoCommunityCleanup` in `P/Client/src/lang/en/`: `shared.ts`, `overview.ts` and one file per tab. A text with a count is a function `(count, shown)`; `shown` is the count formatted for the backoffice language (`countTerm` in `P/Client/src/components/list-workspace-base.ts`). The texts call an analysis a "check", as the readme does.
- `README.md` in the root of the repository is the page on GitHub and on nuget.org: the problem, the lists with screenshots, the advantages, the start, the limits, the uninstall, the build from source. nuget.org shows no HTML and no images with relative paths, so it is plain Markdown, with full `raw.githubusercontent.com` URLs for the images.
- `docs/images/` holds the screenshots of the readme and of the Marketplace, see "Screenshots".
- `CHANGELOG.md`: a change that a user notices gets a line in the section of the next version, in the same commit. That section is also the text of the release on GitHub, so its links are full URLs. `PackageReleaseNotes` in the csproj points to the file.
- `umbraco-marketplace.json`: title, categories, tags and screenshots on the Umbraco Marketplace, see "Publish a version".
- `.github/ISSUE_TEMPLATE/`: the forms "Bug" and "Idea", which the link on the Overview leads to. A new tab also needs a line in the list "Where" of `bug.yml`.
- `P/README.txt` is the first page a new user sees: it goes into the root of the package as `readme.txt`, and Visual Studio opens it after an install. UTF-8 with BOM, at most 75 characters in a line. The banner is made of strokes: letters of solid blocks (`█`) fall apart where the lines stand apart, as on GitHub.

## Section, menu and access

- Manifests: `P/Client/src/section/manifest.ts` and one `manifest.ts` per tab. A tab is a `menuItem` and a `workspace` with its own entity type (`P/Client/src/constants.ts`), at `/umbraco/section/cleanup/workspace/<entityType>`. An entity type is unique in the whole backoffice, therefore the prefix `cleanup-`.
- The sidebar is the plugin's own element (`P/Client/src/section/sidebar-menu.element.ts`): Umbraco's `menu` kind always shows a header, which would repeat the name of the section.
- The menu items are the plugin's own element (`P/Client/src/section/menu-item.element.ts`): Umbraco's element shows only icons of its own icon registry, not a drawing on a tile. Before Umbraco 17.11.0 it also does not highlight the open item after a page refresh, and "Overview" is not a workspace. A manifest has no `icon`, the element takes the drawing from `P/Client/src/section/overview-tabs.ts`.
- Tab order: the `weight` in the manifests, for the menu and the Overview cards. The "Tabs" box has its own list, `TAB_BLOCKS` in `P/Client/src/section/cleanup-overview.element.ts`: change both.
- The entry point (`P/Client/src/entrypoints/entrypoint.ts`) gives the API client its address and the sign-in of the user. It is a part of the bundle, not a file of its own: when that file came late, a tab sent its requests without the sign-in.
- Section access: the user's allowed sections must contain `Umbraco.Community.Cleanup.Section` (`P/Authorization/CleanupSectionHandler.cs`, policy on the base controller). Umbraco's own section check is internal.
- User group: the package creates the group "Cleanup" (alias `cleanup`) with this section only. An admin adds it to a user (Users > user > Groups). A group that already exists is left as it is, a group deleted later is not made again.
- Each tab also needs the Umbraco section whose data it changes: a condition on the menu item and Umbraco's policy on the controller. A tab opened by its URL without the section shows "To see this tab, you need access to the … section.". Workspace conditions are not used: with one, such a page shows a loader forever.
- Umbraco's editing services do not check node permissions, only its controllers do. So the media and pages tabs check them for each item before a move, and their lists keep to the user's start nodes.
- Environment Permissions: from 17.9.0 a site can forbid schema changes. Only Umbraco's controllers check that too, so the plugin asks the same service (`P/Authorization/EnvironmentPermissionCheck.cs`), found by its name because 17.4.0 does not have it:
  - dictionary items and data types: their `Delete` permission. The tab shows a notice, "Delete" is off, the server answers 403;
  - properties: the `Update` permission of the owning type (document types with element types, media types, member types). A forbidden property stays, with the reason in the confirm dialog;
  - the lists, the analyses and "Download" work as before. Media and pages are content, Umbraco has no such permission for them.

## Database

- Migration plan `Umbraco.Community.Cleanup` (`P/Migrations/CleanupMigration.cs`): the step `add-cleanup-user-group`, then `add-cleanup-tables`. The state is the `umbracoKeyValue` row `Umbraco.Core.Upgrader.State+Umbraco.Community.Cleanup`. After the first release a change of a table is a new step at the end.
- `cleanupMediaUsage`, `cleanupMediaCandidate`: result of the media analysis.
- `cleanupPageLink`: links to pages that Umbraco does not track, result of the pages analysis.
- `cleanupPropertyValueCount`: values per property type, result of the properties analysis.
- `cleanupAnalysisHistory`: one row per finished analysis, never deleted.
- `umbracoKeyValue` rows `Umbraco.Community.Cleanup.<name>.*`: state of the analyses, see "Analyses".

## Overview

`P/Client/src/section/cleanup-overview.element.ts`, a dashboard: one card per tab, then the boxes "Cleanup", "Tabs" and "Settings", then the link "Report a problem".

- Cards (`P/Client/src/section/overview-card.element.ts`) come from the `menuItem` manifests, so they have the names, order and access rules of the menu. `P/Client/src/section/overview-tabs.ts` holds the icon and the requests of each card. A new tab needs an entry there, otherwise it has no card and no icon in the menu.
- The number on a card is the total that the tab shows when it opens. The request asks for a full first page, not for one item: SQL Server keeps the plan of the first request, and a plan for one row makes the last pages of Unused media slow.
- Before the first analysis has finished a card shows "–", never 0.
- Icons: the plugin's own drawings (`P/Client/src/section/overview-icons.ts`) on a pink tile, on the cards, in the titles of the tabs and in the menu, so a tab has the same picture everywhere (decided). In the menu the tile is 30 px and the drawing 22 px, at 16 px it can't be read. The tile of the open item is white, because in the light theme the item itself is pink. The menu has only six items, so they are larger than in other sections: 42 px high, with a font of 15 px (decided). It has no room for the arrow of an item with children, the tile stands there. In a side menu that a user made narrower than 223 px the font is 14 px, so the longest name still fits down to about 210 px.
- The boxes are native `<details>` with the look of `uui-box`, which can't collapse. A text that points to another box names it, because that box can be closed.
- The layout follows the width of the content (container queries), also inside each box. A wide screen has two columns.
- The texts are short on purpose, for a person who opens the plugin for the first time.
- "Report a problem" opens the page for a new issue on GitHub (`NEW_ISSUE_URL` in `P/Client/src/constants.ts`) in a new browser tab. It looks like a note on purpose, and the name of the author is not in the text (decided). It stands below the grid of the boxes, so it is the last line also with two columns. `noreferrer` keeps the address of the backoffice from GitHub.
- "Settings" box (`P/Client/src/section/overview-settings.element.ts`, server `P/Settings/CleanupSettingsService.cs`): the settings JSON to copy, and per setting its text and current value with its mistakes. The values are those of the running server. A new setting needs a line in `SETTING_LINES`, its place in `SETTINGS_JSON` and an entry in `CleanupSettingsService` (`_knownSettingNames` and `GetSettings`).

## Rules for every tab

Every tab extends `CleanupListWorkspaceBase` (`P/Client/src/components/list-workspace-base.ts`). It gives its section, page request, filters, columns, rows and action. The base has the paging, sort, URL, loading and error states, selection, confirm dialog, sending in parts and messages.

### List
- Every column sorts, on the server, over all pages. Equal values keep the name order in the same direction, then the key, so descending is the exact reverse of ascending. Empty values count as the lowest. Only the "Preview" column does not sort.
- Page, page size, sort and filters are in the query string, so going back from an opened item restores them. A value that the server answers with 400 is dropped: first the sort and the page, then the filters. A cleared default date stays as an empty value, so a reload does not bring the default back.
- An answer that comes after a newer request is dropped. A page past the end loads the last page.
- Date filters go to the API as UTC. A "to" date is the start of the next local day and is exclusive.
- Every option of a list filter shows how many items the table has after picking it: the count under all filters except its own. An option with 0 stays, so a chosen value is not lost. "Unused dictionary items" has no numbers.
- `umb-input-date` is not used: it shows the date format of the browser, not of the backoffice language. The plugin has its own calendar (`P/Client/src/components/calendar.element.ts`).
- `uui-pagination` is not used: with numbers of four digits it grows until it shows every page. The pager is `P/Client/src/components/pager.element.ts`.

### Table
- `P/Client/src/components/table.element.ts` extends `umb-table` and relies on its inner markup.
- With the side menu open every table fits without a sideways scroll on a 1,920 px screen and in a window of 1,536 px, a laptop with 125% scaling (decided). Unpublished pages uses all the room in both, so a new column needs narrower others.
- Laptop widths: a container query on the box of the table (`narrowTable` in `list-workspace-base.ts`, up to 1,500 px) sets smaller cell paddings and lets the headers break into lines. Unpublished pages and Unused properties also have narrower columns there: the widths are CSS variables in the styles of the tab. With them Unused properties fits in 1,280 px too, a laptop with 150% scaling, but not with the two columns of the values.
- The box of the table is a size container, so a table that is too wide scrolls inside it. Without that it pushes the whole page out of the window: after the side menu was resized, Umbraco's split panel grows with its content. To see that state, set `umb-split-panel-position` in the localStorage to `15.625%`, use a window of 1,536 or 1,280 px and reload.
- `umb-table` has the automatic table layout. A fixed column needs a `width` and a `div` with the same `min-width` in the cell, otherwise the columns move on every page change.
- The table has no vertical scroll of its own, the page scrolls (decided). `overflow-x: auto` with `overflow-y: clip` lets the header stick to the page.
- The box sets its own `scrollbar-color`: Umbraco's scroll container hides the scrollbars inside it until the mouse is over the page.
- The host of a tab has `height: 100%`, otherwise `umb-body-layout` does not scroll.

### Actions
- Before media, pages and properties are removed, the tab asks the server for the uses of the selected items (`POST …/uses`). The dialog shows what will be removed, what will not and why. The server checks each item again right before it is removed.
- Items go to the server in parts, one part at a time. Small selections of media and pages go one by one, so the rows leave one after the other. Properties go by owning type.
- When a part fails or the user leaves the tab, the rest is not sent, and the result names how many items were not processed. The part already sent goes on on the server.
- No answer (lost connection, 408, 502, 503, 504, 524) and a server error (500) have their own warnings: some items may be processed. Only the statuses in `NOT_PROCESSED_STATUSES` count as not processed.
- An item that stays is deselected and shows the reason under its name. For items on other pages the message lists the reasons.
- Log (`P/Actions/ActionLogger.cs`): one Information entry per request with the tab, the counts and the user, and for what is deleted for good also the names: the keys of the dictionary items with all items below them, `typeAlias.alias` of the properties, the names of the data types. An item that Umbraco refuses writes a Warning, an exception an Error.
- Names of items have `dir="auto"`, and Unicode isolates in messages, so Hebrew and Arabic names keep their punctuation in place.
- A path (folders, tab and group) is shown name by name, each in its own direction (`renderPath` in `P/Client/src/components/names.ts`). As one text, its first Hebrew or Latin letter would set the order of the whole path. The server joins the names with ` / `, and the client splits the path there. A filter with paths needs `hasPaths`.
- The chip of such a filter shows the last three names. The chosen folder is the last one, so the others are cut first. The tooltip has the whole path.
- Animations are off with "reduce motion" and in a hidden browser tab. An animation stands still in a hidden tab, so each wait for one has a timer.

## Analyses

Media, pages and properties read all saved values, which is too slow for a request. An analysis does it in the background.

- `P/Analysis/AnalysisRunner.cs` runs the three `ICleanupAnalysis`: `MediaUsage`, `PageLinks`, `UnusedProperties`. A server runs one at a time, the others wait in a queue. The start of one that is queued or running, on any server, is ignored.
- First run: `P/Analysis/FirstAnalysisHandler.cs`, at the start of a server that is not a `Subscriber`, for each analysis that has never finished. Umbraco before 17.8 does not know the role yet at the start (`Unknown`), so there any server can do the first run.
- `….AnalysisRun` holds the state of the run with its id, server and heartbeat. The server writes the heartbeat every 30 s. A run without one for 2 minutes counts as interrupted, and another server can start a new one.
- Two servers can't run the same analysis: the start, the heartbeat and every write of a result check the run id under the lock `Constants.Locks.KeyValues`. A server that lost its run stops and can't write anything more.
- `….AnalysisStarted` and `….AnalysisFinished` are written in the transaction that writes the result. A run that fails or stops keeps the previous result.
- The actions also read the values saved since the start of the analysis minus 1 hour, so a use that is newer than the analysis is found.
- A transaction that writes must write or take the lock before it reads. On SQLite one that reads first can't write any more when something else, for example a sign-in, wrote in between: it waits until the timeout of 1 hour, and the other analyses wait with it.
- State line (`P/Client/src/components/analysis-status.element.ts`): green, orange from 3 days, red from 30 days. The server does not know how far a run is: the bar compares the time with the last run. The age ("22 hours ago") is always in English, like the texts around it.

History (`P/Analysis/AnalysisHistoryService.cs`):
- `itemCount` is the total that the tab opens with, for a user who sees everything. So the defaults of the filters are in two places. Change both:
  - media and pages: the default age in `P/Client/src/constants.ts` and in the analysis service of the tab;
  - properties: `UnusedPropertiesFilterModel` on the server, `P/Client/src/section/overview-tabs.ts` and the tab itself on the client.
- "Run again" of media and pages sends the time zone of the browser, because their default dates end at midnight of the user. The first run uses the time zone of the server.
- `removedCount`: what the tab removed after that analysis and before the next one. Without it a cleanup is hidden by the items that editors add.
- The change against the previous analysis shows only while the tab has its default filters.
- A user who sees only a part of the items (a start node, no Browse permission) gets no history.

## Unused media

Code: `P/UnusedMedia/`, shared readers in `P/References/`, client `P/Client/src/unused-media/`.

What counts as a use:
- a relation whose type is a dependency (`isDependency`), from an item outside the recycle bin;
- the key, the UDI or the file path in a saved value: the current version of every document, media item, member and blueprint, and the published version of a published document;
- the key, the UDI or the file path in a text of a dictionary item (`DictionaryTextReader`), also when that item is unused itself;
- a setting of Umbraco in the database (`UmbracoSettingReader`): the start node of a user or a user group, the settings of a data type (the start node of a picker, the picture of a block), the description of a type or a property, which can show a picture;
- a column of an extra table from the settings;
- the key, the UDI or the file path in the DLLs, the files and the settings of the site (`MediaCodeReader`), also in a comment.

Relations and values are both needed: links in rich texts converted from 13 have no relation. A media item that holds its own key or path, or has a relation to itself, does not use itself. Old versions and logs are not a use.

- Path matching (`MediaReferenceFinder`): the folder decides, not the file name. A path with another or a cut file name counts for every file of the folder, a doubtful match counts as a use. `\/` and `%2F` are read as `/`.
- `MediaCodeReader` reads:
  - every DLL of the site with its attributes and the files inside it, once per app run. `CodeScan:Assemblies` does not limit it: a key or a path is not there by chance, as an alias can be;
  - the files of the content root and the web root with an extension from `_fileExtensions`, through the file providers of the site, so in development also the static files of referenced projects;
  - the settings as the site sees them, so environment variables too.
- It skips what names media without using them: `uSync` folders, the media folder, the logs, `*.staticwebassets.*`. Also `bin`, `obj`, `umbraco` and `node_modules`.
- A file or folder that can't be read is logged once per app run, because every move of a file reads the site again.
- It keeps what it found in a file until the size or the date of the file changes, so a check before a move mostly lists the files. With 200 DLLs and 3,000 files the first check takes 2 s, a later one 0.1 s.
- Never listed: folders, items with children, items in the recycle bin.
- Media used only by items in the recycle bin are hidden by a filter that is on by default. The tag shows the state at the last analysis.
- Default filter "Added to": 30 days ago, so a new upload that is not placed yet is not listed.
- The analysis writes its rows under a new run id in small transactions, so other requests are not blocked. One last transaction switches `….MediaUsage.RunId` to the new run. The lists read only the current run.
- The file size and the file type are saved by the analysis, because reading them for the list is slow. The size is that of the original files, without the resized copies of the image cache.
- Folder filter: a folder includes everything below it. The list holds the folders with the most files (`_maxFolderOptions`) and always the chosen one.
- The list joins the candidates to `umbracoNode` instead of checking `umbracoRelation` per row: that table has no index on `childId` alone.
- `delete` and `uses` check an item again: the relations, the values saved since the last analysis, the dictionary texts, the settings of Umbraco, the extra tables, the code, the files and the settings.
- `DisableDeleteWhenReferenced`: when on, Umbraco refuses the move while any relation except "relate parent on delete" points to the item, also from the recycle bin. The dialog shows such items under "Will not be moved".

## Unpublished pages

Code: `P/UnpublishedPages/`, client `P/Client/src/unpublished-pages/`.

Not listed:
- pages of a type in `SkipDocumentTypes`;
- pages that an item outside the recycle bin uses: a dependency relation, a link in a saved value that has no relation (`cleanupPageLink`), a link in a text of a dictionary item, or a row of an extra table. An owner that is the page itself or below it does not count, because it moves with the page;
- pages that a setting of Umbraco names: the same settings as for media (`UmbracoSettingReader`), the 404 page (`Umbraco:CMS:Content:Error404Collection`), and the login page and the error page of a protected page. There the protected page is the owner, so one below the login page or in the recycle bin does not count;
- pages with such an unpublished used page below them;
- pages with a value in a property from `KeepPagesWithValueIn`, pages with a scheduled publish, and the unpublished pages above them;
- pages that the user can't browse;
- while `DisableDeleteWhenReferenced` is on, pages with any relation that makes Umbraco refuse the move, also a copy related to its original.

Not a use: what belongs to the page itself and is deleted with it (host names, redirects, permissions, notifications), and the definition of a created package.

How it works:
- A page moves with every page below it, so a page with a published page below is never moved. A filter that is on by default hides such pages, and their rows have no checkbox. A site can still use such a published page, for example in its search index or in an API.
- `delete` and `uses` take the reason from the same method, `GetNotMovedStatus`, so the dialog and the move agree.
- "Published before" and "Never published": `umbracoDocument.published` is 0 for both. A page that was published keeps an `umbracoDocumentVersion` row with `published = 1`, which also gives the date and the user of "Last published".
- "Unpublished": the latest `Unpublish` row in `umbracoLog`, empty when the log does not go back that far.
- Default filter "Last edited to": one year ago.
- "Root page" (decided): the cleanup is done site by site. It is the second id in the path of the page.
- There is no URL column, an unpublished page has no working URL. There is no filter by the unpublish date or user, "Last edited" covers them.
- The list reads the ids of all candidate pages with one query. The hidden pages, the filter by root page, the sort by "Subpages" and the paging run in C#. An id list in the text of a SQL query with `GROUP BY` is very slow.
- `GetPagesBelow` has a path condition per database: `LIKE` on SQL Server, a range on SQLite, which does not use the index for a `LIKE` with a pattern from a column.

## Unused dictionary items

Code: `P/UnusedDictionaryItems/`, `P/CodeScan/`, client `P/Client/src/unused-dictionary-items/`.

A key counts as used when one of these holds, case ignored:
- it is a string literal in a scanned assembly, also in an attribute (`CodeLiteralReader`: the metadata of the DLLs, read once per app run);
- it is a text in double quotes in a `*.cshtml` file outside `@* *@` (`ViewLiteralReader`: every folder of the site without the web root, `bin`, `obj`, `umbraco` and `node_modules`, read again when a file changes or when one could not be read. Until then the texts found before count too);
- it starts with a literal of at least 4 characters that ends in `.`, `-` or `_`;
- it starts with a text that the code joins with something else and passes to a dictionary read (`DictionaryKeyStartFinder`);
- a backoffice label names it: `#Key`, `{#Key}` or `{umbLocalize: Key}` in names and descriptions of properties, groups and types, in the names of data types, folders and templates, which the tree translates too, in the mandatory and validation messages of properties, and in data type settings. `.` and `_` are the same there, because a site can offer its dictionary items as backoffice terms with `_` for `.`.

- Attributes (`AttributeTextFinder`) are, for example, a validation message or the JSON name of a field. Those of the compiler and of the project file are skipped (`System.Runtime`, `System.Reflection`, `System.Diagnostics`), they hold names from the code.
- "Found" only means that the same text is somewhere, also in code that never runs. "Not found" is not a proof: a key built from parts without a fixed start, or read by another app, is not seen.
- A delete takes everything below the item, so a parent is listed only when nothing below it is used.
- There is no date column: Umbraco stores no dates for dictionary items.
- "Download" saves a ZIP with one `.udt` file per selected top item, which Translation > Import restores. "Delete" downloads nothing.
- The ZIP is saved with `blobDownload` of the backoffice: the router catches a link click of the plugin's own.

## Unused properties

Code: `P/UnusedProperties/`, `P/CodeScan/`, client `P/Client/src/unused-properties/`.

One row per property type, on the type that owns it. A property of a composition is one row, and a removal takes it from every type that composes it.

An alias counts as used when it is found in one of these places (`UnusedPropertyUseFinder`), case ignored:
1. compiled code: an exact string literal of the scanned assemblies, also in an attribute;
2. views: a text in double quotes in a `*.cshtml` file, as for the dictionary items;
3. the name of a key or a string value in a `*.json` file of the app folder, without the web root, Umbraco's data folder, build files and `umbraco-package-schema.json`. Umbraco copies that schema into every site, and its keys are common aliases such as `title`;
4. the name of a key or a value in the settings, without the plugin's own section. An alias in `KeepPagesWithValueIn` is a use. The names in `Umbraco:CMS` do not count, Umbraco gives them, for example `Content`;
5. a whole word in the `.js`, `.json` and `.html` files under `App_Plugins`, without the plugin's own folder;
6. data type settings: block labels, for the element type of the block and for the type of its settings (`$settings.alias`), and collection columns;
7. Umbraco's own property aliases (`Constants.Conventions`), and member properties with "Member can edit";
8. on a site with models: something reads the property by its name in the model, see "Models" below.

- A property found nowhere whose data type has an editor UI that is not Umbraco's gets the tag "Custom editor": the editor itself can be the reason for the property. A filter that is on by default hides it.
- "Has saved values" is "No" by default (decided), so the tab opens with the properties that have no content to lose.
- The analysis counts per property type the items with a value of their own, and the items with a value inside blocks (`BlockValueCounter`: Block List, Block Grid, Single Block and rich text with blocks, nested blocks too). Empty values, `[]`, `{}` and a true/false property that is off don't count. Only blocks that the layout names count, as in the editor.
- Models: a site has them when Umbraco builds them in memory or when a DLL holds generated ones (`UnusedPropertiesSiteCheck`). The setting `ModelsMode` does not tell it: in production Umbraco requires `Nothing`, also with compiled models.
  - The name in the model is made from the alias with Umbraco's own method (`UmbracoServices.GetClrName`). A compiled model can have an older name, so the names in the DLL count too, and `Get` + name, the static method of a composition.
  - Views: the name as a whole word, in its exact case, outside `@* *@`. That is more than a real read, for example a word in a text counts too, but a property in use must not be listed.
  - Code: a call of a getter or a method with that name, also in an expression (`MethodCodeReader`), a text with the name (`nameof`, `dynamic`), or a property with that name in a class of the site, because a mapper such as AutoMapper fills it without naming it. The type is not compared: a name that two models share counts for both.
  - Generated code is not a use (`GeneratedModelReader`): it is known by `[GeneratedCode("Umbraco.ModelsBuilder…")]` on each member. The part of a partial class that a developer wrote has no such attribute, so what it reads counts.
  - These rules apply to the DLLs with models, those with an interface of a model, and every DLL that references one of them, also when it does not reference Umbraco or when `CodeScan:Assemblies` leaves it out. When the code of such a DLL can't be read, every property of the models counts as used and the log has a warning.
- Warnings: on a site with models the tab and the dialog say that code which reads a whole page at once is not seen. It can't be found reliably: the code names no property, and often not the type either. The Delivery API can read a property without its alias, the tab says so when it is on.
- Removal: one save per owning type. Umbraco deletes the values of every version. Values inside blocks stay in the stored JSON, and Umbraco drops them when the item is saved.
- With `ContentTypeRebuildMode` `Immediate` (Umbraco's default) Umbraco re-indexes every item of the type inside the request, so the tab sends one type per request.
- Not seen: aliases built at runtime, aliases in content values, other apps and headless front ends, code that reads all properties.

## Unused data types

Code: `P/UnusedDataTypes/`, client `P/Client/src/unused-data-types/`.

- Unused: no `cmsPropertyType.dataTypeId` and no `cmsContentType.listView` points to it. Umbraco's `is-used` endpoint does not fit, it only looks at saved values.
- The references are checked again before each delete. Umbraco itself does not refuse to delete a data type in use: it removes its properties with all their values.
- Umbraco's default data types are never listed or deleted (`UmbracoDefaultDataTypes`: a negative id, or a key of the installers of 9 to 17). A project data type that took over the key of a default one counts as a default.
- "Last saved" and "Created" come from `umbracoLog`, because `umbracoDataType` has no dates. "Created" falls back to the node, whose date Umbraco writes in the time zone of the server. The query needs the entity type: ids of data types and dictionary items overlap in `umbracoLog.NodeId`.
- The list does not load the data types through `IDataTypeService`, which logs a warning for every legacy data type without an editor.

## Settings

Section `UmbracoCommunityCleanup` in `appsettings.json`. Each server reads its own file. `SkipTabs`, `SkipTypes`, `SkipProperties` follow a change of the file at once, the others need a restart.

| Setting | What it does |
|---|---|
| `UnusedMedia:ExtraSources` | columns of other tables that refer to media |
| `UnpublishedPages:ExtraSources` | the same for pages |
| `UnpublishedPages:SkipDocumentTypes` | types whose pages are never listed |
| `UnpublishedPages:KeepPagesWithValueIn` | a page with a value in one of these properties stays |
| `CodeScan:Assemblies` | the only DLLs to scan for dictionary keys and properties; empty: every DLL that references Umbraco, without Umbraco's own. DLLs that can read ModelsBuilder models are always scanned |
| `UnusedProperties:SkipTabs` | tabs and groups whose properties are never listed |
| `UnusedProperties:SkipTypes` | the same for the properties that a type owns |
| `UnusedProperties:SkipProperties` | `alias` or `typeAlias.alias` |

- `ExtraSources` entries: `Table`, `Column`, `Format`. `Id`: the column holds ids. `Text` or empty: it holds text with keys, UDIs or paths.
- An entry with a mistake is skipped and named once per app run in the log, and on the Overview.

## Tests

They cover the rules that decide if an item is in use, for all five lists, so that a change can't silently list something in use. Not covered: the client, sorting, filters, permissions.

- Run: `dotnet test` in the root of the repository, or the Test Explorer of Visual Studio. It takes about half a minute and needs no database server.
- With another Umbraco: `dotnet test -p:UmbracoVersion=17.9.0`. Without it the tests use the lowest version of the plugin.
- A change of a rule changes its test in the same commit. A new rule gets a test for a use and a test for something that only looks like one. Then break the rule in the code once: the test has to fail.
- `Site/SiteFolder.cs`: the folder of a made-up site. A test puts views, JSON files and DLLs into it, compiled from the text in the test. While it exists it is the base directory of the app.
- `Site/SiteModels.cs`: ModelsBuilder models of made-up types, written by the generator of Umbraco, so a change of its output shows up in the tests.
- `Site/UmbracoSite.cs`: a real Umbraco with the plugin on a new SQLite database, started once for all tests that need a database. A test makes its own items and looks only at them. The settings and the site's DLL are given at the start, views and files of the web root can be added later.
- The tests run one after another, because the base directory is one for the whole process.
- They run on SQLite only. After a change of a SQL query check it on SQL Server too.
- Only made-up names and data, the repository is public.

## After an Umbraco update

Run the tests with the new version first, see "Tests".

Relies on in the server code: core tables read with SQL (`umbracoPropertyData`, `umbracoContentVersion`, `umbracoDocumentVersion`, `umbracoRelation`, `cmsPropertyType`, `cmsLanguageText`, `umbracoUserStartNode`, `umbracoUserGroup`, `umbracoAccess` and others), the file size in `umbracoBytes`, the file type in `umbracoExtension`, the lock `Constants.Locks.KeyValues`, the format of links in saved texts (`umb://document/` UDIs, `{localLink:<guid>}`), the name of the service `IEnvironmentPermissions` and of its permissions. Check:
- every tab opens, "Run again" ends without an error;
- "Unused media" shows file types, file sizes and a total size, its "Folder" filter shows folders with numbers;
- a page linked only from a rich text is not in "Unpublished pages";
- on a site that denies `Umb.DataType.Delete` (`builder.EnvironmentPermissionsConfigurators()`) "Unused data types" shows the notice.

Relies on in the client: the markup inside `umb-table` (`P/Client/src/components/table.element.ts` names it), the `header` and `footer` slots of `umb-body-layout` and the padding of its scroll area (`--uui-size-layout-1`), `uui-popover-container`, the `menu` slot with `umb-menu` in the sidebar, `--uui-menu-item-flat-structure` and the `icon` slot of `uui-menu-item`, `UmbExtensionsManifestInitializer` with the `menuItem` manifests. Check:
- the header of a table has the font of the rows, the sort arrow stands right after the header text, also in "File size" and in a header of two lines ("Items below" of the dictionary items on a laptop), whose lines end at the same edge;
- with 50 rows the header stays at the top while the page scrolls, and no row shows above it;
- in windows of 1,920 and 1,536 px no table is cut at the right side, and in a window of 1,280 px with a resized side menu the status above the table is not cut;
- a selected row is tinted, the bar slides up at the bottom, after a delete the row fades out and the rows below move up;
- a filter chip opens its list below it;
- the Overview has a card for each tab of the menu, the title of a tab has its icon, the menu starts with "Overview" without a header above it, each of its items has its icon on a tile, and the tile of the open item is white.

## Test sites

- A new empty site with SQLite: `dotnet new umbraco --development-database-type SQLite` in a folder outside the repository, with a reference to the project of the plugin. Add the admin to the user group "Cleanup".
- A fresh install on a database that already has the plugin: stop the site, drop the `cleanup*` tables, delete the `umbracoKeyValue` rows with `Umbraco.Community.Cleanup` in the key, start it. The first analyses run by themselves.

## Screenshots

- They are in `docs/images/`, taken on a demo site with made-up content. Nothing of a real site may be on them, the repository is public.
- Do not rename, move or delete them: the readme of a published version on nuget.org can't be changed and loads them from the branch `main`, and so does `umbraco-marketplace.json`. A new picture under the same name also changes the pages of the old versions.
- Take new ones when the look of a tab changes: English backoffice, scale 2, a window of 1,280 to 1,536 px, the table cut after a whole row.

## Check that the listed items are really unused

A search that does not use the code of the plugin, for example before a cleanup of a database or after a change in how the plugin finds uses. It only reads, on a local copy of the production database.

1. Rebuild each list and compare the count with the total in the tab, once with the default filters and once without. A different count means a different list, so stop and find out why.
2. Media and pages, all items: read all property values in parallel by ranges of `umbracoPropertyData.id`, with the versions in memory (no joins in SQL). Take out every key in any notation, media folder name, file name and integer id, and look them up in the list. Do the same for the text, guid and integer columns of all other tables. Keep apart: current, published, old version, item in the recycle bin, the item itself.
3. Media and pages, random sample with a fixed seed: a plain text search of the folder name, both forms of the key and the file name. Add a sample of used media as a control: all of them must be found.
4. Search the files of the site's repository and the production settings for the same keys, paths and ids.
5. Dictionary, properties and data types, all items: whole word search, case ignored, in all tracked files of the site without its docs. Then list the calls that build a key or an alias at runtime, and search labels, data type settings and SQL code in the database.
6. Look for uses that the database cannot show: integrations that keep the ids. The production logs show which listed pages they touched.

Traps:
- Media folder names are unique, file names are not. A match of the file name alone is another file in most cases.
- Small numbers match page ids by chance (sizes, colours, times). Read the text around the match.
- The entry `key` of a media picker value is not the media, `mediaKey` is.
- A query that returns nothing at all is a reason to check the query with an item that is known to be used.
- `\d` also matches Arabic digits in .NET, use `[0-9]`.

Result, for each list: how many items were checked, which are used and where, and what could not be checked. No use in n random items means an error rate below about 3/n.

## NuGet package

- Pack: `dotnet pack src/Umbraco.Community.Cleanup -c Release`. The file is in `P/bin/Release/`. The metadata is in the csproj. The nuspec names the last commit, so commit first.
- Before a package is published:
  - unzip it and look at the nuspec and the list of files;
  - install it on a new empty site, open every tab and remove an item in each;
  - install the last published version on another site, fill the lists, then update: the lists, the state and the history of the analyses must stay.
- For these tests put the file into a folder that a `nuget.config` of the test site names as a package source. Afterwards delete `%USERPROFILE%\.nuget\packages\umbraco.community.cleanup\<version>`: NuGet takes that copy, also when nuget.org has another file with the same version.
- Nothing of a private site goes into the repository or the package: names, addresses, emails, data, local paths.
- `PathMap` in the csproj: without it the DLL holds the full path of the folder it was built in.
- Lowest version 17.4.0 (decided). On 17.3 nobody can sign in to the backoffice while the plugin is installed: there `configureClient` ends the session at once ("Your session has timed out"), fixed in 17.4.0. 17.0 to 17.2 also miss `configureClient` and `umbInfoModal` in the client, 17.0 and 17.1 `FilterAuthorizedAccessAsync` on the server.
- The plugin is built against the lowest version, so a newer API does not compile: the range in the csproj and `@umbraco-cms/backoffice` in `P/Client/package.json`, without `^`. Change both together, and `UmbracoVersion` in the csproj of the tests. A build does not show everything, the bug of 17.3 for one: sign in and open every tab on a running site with that version.
- On an older 17 NuGet gives no error: it raises the packages that the plugin names and leaves the others (`Umbraco.Cms`, the database packages) as they are. `Umbraco.Cms.StaticAssets` is named for that reason, without it the old client meets the new server and the lists stay empty. `Umbraco.Cms` is not named, it would bring every database package and ImageSharp to each site.
- Umbraco 18 has no `OperationIdHandler` (`P/Composers/UmbracoCommunityCleanupApiComposer.cs`), so it needs a build of its own.

## Publish a version

A version on nuget.org can't be replaced, only hidden, so the checks of "NuGet package" come first.

1. `<Version>` in the csproj and the section in `CHANGELOG.md` are right, everything is pushed to `main`.
2. Pack and upload the file on https://www.nuget.org/packages/manage/upload.
3. GitHub: a release with a new tag `v<version>` on the commit that was packed. The text is the section of `CHANGELOG.md`.
4. The Umbraco Marketplace needs no upload. It lists packages with the tag `umbraco-marketplace`: it looks for new ones once a day (04:00 UTC) and refreshes known ones every 2 hours. From NuGet it takes the description, the readme and the Umbraco versions (from the range of the dependencies), from the root of `main` the file `umbraco-marketplace.json`. So a push changes the page there without a new version. Check: https://marketplace.umbraco.com/validate.

## Known gaps

- Media: a move takes seconds per item and runs only while the browser tab is open. A list with hundreds of thousands of files needs a job on the server.
- Media: not seen is a use by the integer id in the code (`Umbraco.Media(1234)`), a path that the code builds without the folder of the file, and a file type that is not in `_fileExtensions`.
- Pages: code, views and settings are not read, except the 404 page of Umbraco. A path, key or id that is only there is not seen as a use.
- Umbraco Forms: its tables are not read (decided), the texts only warn. A form can use a dictionary item as `#Key` and take its options from a data type.
- The filter options send the users' emails to the browser. This is a decision: the plugin is made for admins.
- Pages: `SkipDocumentTypes` is checked only for the page itself. A page of a skipped type below another page moves with it. The Overview says so.
- Dictionary: a key that starts like the keys that the code builds counts as used, for example `SearchTitle` when the code reads `"Search" + name`.
- Properties: after a removal from several types the type editor of Umbraco can still show a removed property of the last type, until a type is saved or its cache expires. The database is right, and a save does not bring the property back. Two quick saves over Umbraco's own API do the same (17.9.0): something loads the types while the next save is running.
- SQLite: a move can fail when something else writes to the database during it. Umbraco takes the write lock late in the transaction (`ContentEditingServiceBase.HandleDeletionAsync`), SQLite then refuses it (error 517). Umbraco 17 and 18 try again for about 5 minutes, then the item gets "it failed" and the next one goes on.
- Speed of Unpublished pages: every page click, sort and filter reads the hidden pages again, and the filter options read them a second time.
