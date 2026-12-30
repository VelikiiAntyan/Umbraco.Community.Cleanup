
     U M B R A C O   C O M M U N I T Y

        ________                                    ·
       / ____/ /__  ____ _____  __  ______            ·         ·
      / /   / / _ \/ __ `/ __ \/ / / / __ \       •    ·      ·
     / /___/ /  __/ /_/ / / / / /_/ / /_/ /    •    •    ·        ·
     \____/_/\___/\__,_/_/ /_/\__,_/ .___/   •    •    ·      ·
                                  /_/         ·    ·

     Finds what your Umbraco 17 site no longer uses.
     You look through the lists and decide what goes.


  ── FIRST STEPS ──────────────────────────────────────────────────────────

     1   Add the group "Cleanup" to your user: Users > your user > Groups
     2   Reload the backoffice and open the new section "Cleanup"
     3   Take a database backup, then start with any list


  ── THE LISTS ────────────────────────────────────────────────────────────

     List                      Also needs      Removed items
     ·······················   ·············   ························
     Unused media              Media           go to the recycle bin
     Unpublished pages         Content         go to the recycle bin
     Unused dictionary items   Translation     are deleted for good *
     Unused properties         Settings        are deleted for good
     Unused data types         Settings        are deleted for good

     "Also needs" is the Umbraco section that a user needs to see the list.
     * "Download" saves a copy first, Translation > Import restores it.


  ── SETTINGS ─────────────────────────────────────────────────────────────

     It works without any. The Overview page shows every setting with its
     current value, and the JSON to copy into appsettings.json.


  ── GOOD TO KNOW ─────────────────────────────────────────────────────────

     •   The plugin can miss a use. Look through a list before you delete.
     •   Unused properties needs the ModelsBuilder mode "Nothing" for the
         full list. With "InMemoryAuto" nothing can be removed there.
     •   Since 17.9 Umbraco lets a site forbid schema changes
         (Environment Permissions). The plugin follows that setting:
         the lists still open, but what the site forbids can't be deleted.
     •   Questions and ideas:
         https://github.com/VelikiiAntyan/Umbraco.Community.Cleanup/issues
