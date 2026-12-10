---
"@zag-js/collection": major
---

- **Breaking:** Create collections with functions. The class names are now types only.

  ```diff
  - new ListCollection({ items })
  + createListCollection({ items })
  ```

  The same goes for `createGridCollection`, `createPageListCollection` and `createTreeCollection`.

- **Breaking:** Replace `search(key, { state, currentValue, timeout })` with `findByText(query, { activeValue })`, a
  plain lookup with no timer. Keep the typed keys with `createTypeahead` from `@zag-js/utils/search`.

  ```diff
  - collection.search(event.key, { state, currentValue: highlightedValue })
  + collection.findByText(typeahead.type(event.key), { activeValue: highlightedValue })
  ```

- **Breaking:** Replace `ListCollection.navigate({ before, after })` with
  `createListNavigation(collection, { before, after })`.

- **Breaking:** Make `GridCollection.getNextRowValue` and `getPreviousRowValue` return `null` at the edge instead of the
  same value. With `loop`, they wrap to the other end in the same column.

- **Breaking:** Make `GridCollection.columnCount` read-only; create a new collection to change it.

- **Breaking:** Treat the array from `getVisibleNodes()` as read-only. It is now shared between calls.

- Add `getSelectAllCoverage`, `selectAllValues`, `toggleSelectAll`, `getEnabledValues()` and `exceedsMaxSelected`.

- Add `findByPrefix(query, startsWith)` to find the first enabled item, in display order, starting with the query.

- Add `getTreeCheckedStates` and `toggleTreeChecked` to compute checked states in one pass.

- Speed up large collections: creating lists up to 100x, filtering, `remove`, `moveBefore`, `moveAfter` and
  `getValueRange` 3–70x, `filePathToTree` about 50x, and tree checked states from ~450ms to ~4ms on 10k nodes.

- Fix `moveBefore` and `moveAfter` corrupting the list when a moved value isn't in the collection.

- Fix `Selection.canSelect` allowing disabled items.

- Fix typeahead ignoring accents and jumping past the active item while typing more of its text.

- Fix `getEnabledValues` returning grouped items out of display order.

- Fix grouped `GridCollection` rows: each group starts a new row, so moving up and down stays in the right column.
