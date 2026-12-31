# Changelog

## 1.0.0

The first stable version. It finds what an Umbraco 17 site no longer uses and gives you five lists: unused media, unpublished pages, unused dictionary items, unused properties and unused data types. You decide what goes, and every item is checked again right before it is removed.

```shell
dotnet add package Umbraco.Community.Cleanup
```

New since 1.0.0-beta.1:

- It installs on Umbraco 17.4 and newer. The beta needed 17.8.2.
- It respects the Environment Permissions of Umbraco (since 17.9): dictionary items, data types and properties that a site protects can't be deleted.
- "Unused properties" works in every ModelsBuilder mode. A property that a view or the code reads from a model, for example as `Model.HeroTitle`, counts as used. With `InMemoryAuto` you can remove properties now, and with models in the code of the site their unused properties are listed too.
- "Unused media" also searches the code, the views, the CSS and the settings of the site. A file that only they name, for example a background in a CSS file, is not listed.
- The dialog before a removal says more clearly where an item is used, and it fits into a low window, for example on a laptop.
- The menu has the icons of the Overview and of the lists, larger names and more space between them.
- The Overview has a small link "Report a problem" at the bottom. It opens the page for a new issue on GitHub.
- Fixed: on SQLite the check of the media could wait up to an hour when something else wrote to the database at the same moment.
- Fixed: these were listed as unused although they are in use:
  - a dictionary item or a property that the code names only in an attribute, for example in a validation message;
  - a dictionary item in the mandatory or validation message of a property;
  - a property of the settings of a block that the label of the block shows;
  - a dictionary item or a property that only a view outside the folder `Views` names, for example in `App_Plugins` or `Areas`;
  - a file or an unpublished page that only a text of a dictionary item names;
  - a property whose alias is only the name of a key in a JSON file or in the settings, for example in a map of fields.
- Fixed: the last check before media goes to the recycle bin did not read the extra tables from the settings again.
- Fixed: a file that only refers to itself was listed, but could not be moved to the recycle bin.
- Fixed: with Hebrew or Arabic names the parts of a path stood in the wrong order, and in the list of the filter "Folder" some rows were on the right side.

An update from the beta needs no extra steps. The results and the history of the checks stay.

## 1.0.0-beta.1

The first version, with the five lists.
