# Changelog

## 1.0.0

The first stable version. It finds what an Umbraco 17 site no longer uses and gives you five lists: unused media, unpublished pages, unused dictionary items, unused properties and unused data types. You decide what goes, and every item is checked again right before it is removed.

```shell
dotnet add package Umbraco.Community.Cleanup
```

New since 1.0.0-beta.1:

- It installs on Umbraco 17.4 and newer. The beta needed 17.8.2.
- It respects the Environment Permissions of Umbraco (since 17.9): dictionary items, data types and properties that a site protects can't be deleted.
- The dialog before a removal says more clearly where an item is used.
- Fixed: on SQLite the check of the media could wait up to an hour when something else wrote to the database at the same moment.

An update from the beta needs no extra steps. The results and the history of the checks stay.

## 1.0.0-beta.1

The first version, with the five lists.
