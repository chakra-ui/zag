---
"@zag-js/collection": major
---

- **Breaking:** Create collections with functions. The class names are now types only.

  ```diff
  - new ListCollection({ items })
  + createListCollection({ items })
  ```

  The same goes for `createGridCollection`, `createPageListCollection` and `createTreeCollection`.

- **Breaking:** Treat the array from `getVisibleNodes()` as read-only. It is now shared between calls.

- Add `getSelectAllCoverage`, `selectAllValues`, `toggleSelectAll` and `getEnabledValues()`.

- Add `navigate({ before, after })` to walk extra values, like a select-all option, before and after the items.

- Add `findByPrefix(query, startsWith)` to find the first enabled item, in display order, whose text starts with the
  query.

- Add `getTreeCheckedStates` and `toggleTreeChecked` to compute checked states in one pass.

- Speed up large collections: creating a list is up to 100x faster, filtering, `remove`, `moveBefore`, `moveAfter` and
  `getValueRange` 3–70x faster, `filePathToTree` about 50x faster, and tree checked states drop from ~450ms to ~4ms on
  10k nodes.

- Fix `moveBefore` and `moveAfter` corrupting the list when a moved value isn't in the collection.

- Fix `Selection.canSelect` allowing disabled items.

- Fix typeahead ignoring accents and jumping past the active item while typing more of its text.

- **Breaking:** Replace `search(key, { state, currentValue, timeout })` with `findByText(query, { activeValue })`. It's
  a plain lookup with no timer; keep the typed keys with `createTypeahead` from `@zag-js/utils/search`.

  ```diff
  - collection.search(event.key, { state, currentValue: highlightedValue })
  + collection.findByText(typeahead.type(event.key), { activeValue: highlightedValue })
  ```

- **Breaking:** Replace `ListCollection.navigate({ before, after })` with
  `createListNavigation(collection, { before, after })`.

- Fix `getEnabledValues` returning grouped items out of display order.

- Fix grouped `GridCollection` rows: each group now starts a new row, as it renders, so moving up and down no longer
  lands in the wrong column across groups.

- **Breaking:** `GridCollection.getNextRowValue` and `getPreviousRowValue` return `null` at the edge instead of the same
  value, like `getNextValue`. With `loop`, they wrap to the other end in the same column.

- **Breaking:** `GridCollection.columnCount` is read-only; create a new collection to change it. A count below one lays
  out one column.

- Add `exceedsMaxSelected` to check whether a selection change adds past a maximum.
