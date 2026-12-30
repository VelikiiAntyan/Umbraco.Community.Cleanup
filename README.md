```text
     U M B R A C O   C O M M U N I T Y

        ________                                    ·
       / ____/ /__  ____ _____  __  ______            ·         ·
      / /   / / _ \/ __ `/ __ \/ / / / __ \       •    ·      ·
     / /___/ /  __/ /_/ / / / / /_/ / /_/ /    •    •    ·        ·
     \____/_/\___/\__,_/_/ /_/\__,_/ .___/   •    •    ·      ·
                                  /_/         ·    ·
```

[![License: MIT](https://img.shields.io/badge/license-MIT-f5c1bc?labelColor=1b264f)](https://github.com/VelikiiAntyan/Umbraco.Community.Cleanup/blob/main/LICENSE)
![Umbraco 17.4 or newer](https://img.shields.io/badge/Umbraco-17.4%2B-f5c1bc?labelColor=1b264f)
![.NET 10](https://img.shields.io/badge/.NET-10-f5c1bc?labelColor=1b264f)

**Finds what your Umbraco 17 site no longer uses. You look through the lists and decide what goes.**

A new backoffice section with five lists:

| List | Also needs the section | Removed items |
|---|---|---|
| Unused media | Media | go to the recycle bin |
| Unpublished pages | Content | go to the recycle bin |
| Unused dictionary items | Translation | are deleted for good, "Download" saves a copy first |
| Unused properties | Settings | are deleted for good, with their values |
| Unused data types | Settings | are deleted for good |

Every item is checked again right before it is removed. If a use is found, the item stays.

## Start

```shell
dotnet add package Umbraco.Community.Cleanup
```

1. Start the site. The first check of the content runs by itself.
2. Add the group **Cleanup** to your user: Users > your user > Groups.
3. Take a database backup, reload the backoffice and open the section **Cleanup**.

It works without any settings. The Overview page shows the optional ones, with the JSON for `appsettings.json`.

## Good to know

- The plugin can miss a use, for example in another app or in a key that the code builds from parts. Look through a list before you delete.
- With ModelsBuilder in the mode `InMemoryAuto` unused properties are listed, but can't be removed.
- A backoffice label such as `#my_key` also counts as a use of the dictionary item `my.key`.
- Since 17.9 Umbraco lets a site forbid schema changes (Environment Permissions). The plugin follows that setting: the lists still open, but what the site forbids can't be deleted.
- On an Umbraco older than 17.4 update Umbraco first. The install would raise only a part of its packages.
- Works on SQL Server and SQLite.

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

## Build from source

Open `Umbraco.Community.Cleanup.sln` in Visual Studio 2026. The built client is in the repository. To change it, use Node 24.13 or newer in `src/Umbraco.Community.Cleanup/Client`: `npm install`, then `npm run build`.

MIT © Anton Olefirenko
