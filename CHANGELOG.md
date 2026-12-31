# Changelog

## 1.0.1

- Fixed: these were listed as unused although a setting of Umbraco uses them:
  - an unpublished page or a file that is the start node of a user, a user group or a picker;
  - an unpublished page that is the login page or the error page of a protected page, or the 404 page in the settings (`Error404Collection`);
  - a file in the settings of a data type, for example the picture of a block, or in the description of a type or a property;
  - a dictionary item in the name of a data type or of a folder.
- "Unused media" leaves such files out after its next check. Click "Run again" after the update.
- Fixed: when a view could not be read for a moment, its dictionary items and properties could be listed as unused until a view changed or the site restarted.
- The Overview and the readme say that the plugin does not read Umbraco Forms. A dictionary item or a data type that only a form uses is listed as unused.
- Fixed: on a slow connection a tab could say "The list could not be loaded", and the numbers on the Overview stayed empty.
- Fixed: when the language of the user is not English, the time of the last check was in that language in the middle of an English text.
- The Umbraco log names the dictionary items, properties and data types that were deleted, because they have no recycle bin.
- The Umbraco log has a warning for each JSON file and folder that "Unused properties" can't read. A file that "Unused media" can't read is there once, not at every check.
- More error messages say that the Umbraco log has the details.
- The Umbraco log says "check" where it said "analysis", as the backoffice does.
- Clearer texts. The Overview and the readme say that moved media takes up space until you empty the recycle bin. "Clear filters" is now "Reset filters", because it brings back the filters of a new list.
- The menu on the left has a slightly smaller font and smaller items.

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
