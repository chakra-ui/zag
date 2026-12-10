---
"@zag-js/toggle-group": patch
---

- Fix extra tab stops inside a toolbar: the group gives up its tab stop when focus moves to another item of the toolbar.

- Fix the first Tab into the group to focus the pressed item, or the first item when none is pressed.

- Fix the root adding an extra tab stop when `rovingFocus` is `false`.

- Fix prop descriptions that described a single toggle instead of the group, and add descriptions for `getRootProps`,
  `getItemProps` and the item props.

- Add `data-value` to each item, so an item's value can be read without its id.
