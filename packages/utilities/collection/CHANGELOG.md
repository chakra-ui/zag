# @zag-js/collection

## 2.0.0-next.10

### Minor Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `drop` to the tree collection, to move nodes with
  the details from the `dnd` machine's `onDrop`.

  - Make `getValuePath` on tree collections accept a value, not only an index path.

  - Fix disabled tree nodes being checked with their folder, and included when selecting a range or everything.

### Patch Changes

- Updated dependencies [[`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929),
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4)]:
  - @zag-js/utils@2.0.0-next.10

## 2.0.0-next.9

### Patch Changes

- Updated dependencies [[`0552537`](https://github.com/chakra-ui/zag/commit/0552537809cb2fcba8a880e02bb1c154df01c709),
  [`570be98`](https://github.com/chakra-ui/zag/commit/570be98ad8687dfbe2afb61e9e5885087b5db4cd)]:
  - @zag-js/utils@2.0.0-next.9

## 2.0.0-next.8

### Minor Changes

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`bf78741`](https://github.com/chakra-ui/zag/commit/bf787411fbbedd23790837b36bcdc6774c97ddde) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `getFirstEnabledValue` to `ListCollection`. It
  returns the first of the given values that isn't disabled.

  - Fix `createListNavigation` losing its place when the current item is disabled, and make it faster on large lists.

### Patch Changes

- Updated dependencies [[`32608c0`](https://github.com/chakra-ui/zag/commit/32608c023d368a44e910027a0f8f2c29b495d07e),
  [`9b38f34`](https://github.com/chakra-ui/zag/commit/9b38f341dbb0eebed3e140f1f6c2432a132dcb19)]:
  - @zag-js/utils@2.0.0-next.8

## 2.0.0-next.7

### Patch Changes

- Updated dependencies [[`abb83bf`](https://github.com/chakra-ui/zag/commit/abb83bfdc29472c9595b392d4700cb26301a7752)]:
  - @zag-js/utils@2.0.0-next.7

## 2.0.0-next.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@2.0.0-next.6

## 2.0.0-next.5

### Major Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Create collections with functions. The
  class names are now types only.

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

  - **Breaking:** Make `GridCollection.getNextRowValue` and `getPreviousRowValue` return `null` at the edge instead of
    the same value. With `loop`, they wrap to the other end in the same column.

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

### Patch Changes

- Updated dependencies [[`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6)]:
  - @zag-js/utils@2.0.0-next.5

## 2.0.0-next.4

### Minor Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`d6089c3`](https://github.com/chakra-ui/zag/commit/d6089c3f31a0952f7f35a0b8c08427770b43aac9) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `PageListCollection`, a list of one page of nested
  items with `setPage`, `back` and `up` navigation that restores each page's query and highlighted item.

  - Fix edits like `append` and `setItems` returning a plain collection, so a `GridCollection` keeps its `columnCount`.

## 1.49.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@2.0.0-next.4

## 2.0.0-next.3

- @zag-js/utils@1.49.1

## 1.49.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.49.0

## 1.48.0

### Patch Changes

- [#3585](https://github.com/chakra-ui/zag/pull/3585)
  [`3a7857a`](https://github.com/chakra-ui/zag/commit/3a7857a9581187f84708594ceb1d75769b2cc20e) Thanks
  [@asssslay](https://github.com/asssslay)! - - Fix mutation methods changing the wrong item when using `groupBy`.
  - Fix typeahead skipping items when using `groupBy`.
  - Fix `GridCollection` rows ignoring `groupBy` order.
  - Fix `GridCollection` mutation methods returning a `ListCollection`.
  - Improve lookup and keyboard navigation performance in large collections.
- Updated dependencies [[`10b5bad`](https://github.com/chakra-ui/zag/commit/10b5bad00ee09c1cdc93dd9c1a7633eb88082690)]:
  - @zag-js/utils@1.48.0

## 1.47.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.47.0

## 1.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@2.0.0-next.3

## 2.0.0-next.2

### Patch Changes

- Updated dependencies [[`734b5e8`](https://github.com/chakra-ui/zag/commit/734b5e8e43f03402f5c3d0c283a79d4615e4868b),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb)]:
  - @zag-js/utils@2.0.0-next.2

## 2.0.0-next.1

### Patch Changes

- [#3167](https://github.com/chakra-ui/zag/pull/3167)
  [`1b6233d`](https://github.com/chakra-ui/zag/commit/1b6233d09bd8f0076f2b282bd8f5a58d8c65260b) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Allow `nodeToChildren` to return `undefined`/`null` for
  leaf nodes. The runtime already treats a missing result as "no children", but the type required `any[]`, forcing a
  `?? []` workaround for trees with leaves (e.g. cascade-select).
- Updated dependencies []:
  - @zag-js/utils@2.0.0-next.1

## 2.0.0-next.0

- @zag-js/utils@1.46.0

## 1.45.0

### Patch Changes

- [`9a21994`](https://github.com/chakra-ui/zag/commit/9a21994abaa44bfec4e3afbe942da6bf6eddba68) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fixed issue where range selection anchored on the highlighted
  item, letting hover and arrow keys drag the anchor away from the item you actually clicked.

  - Shift+clicking with `highlightOnHover` now selects the full range, instead of just the clicked item
  - Successive shift+clicks extend from the originally clicked item, so a range can be shrunk as well as grown
  - Shift+arrow can now reverse direction without leaving items behind

- Updated dependencies [[`a125167`](https://github.com/chakra-ui/zag/commit/a1251671fcee3e2d3f61ec7cb661dff7cc8ba51c)]:
  - @zag-js/utils@1.45.0

## 1.44.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.44.0

## 1.43.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.43.3

## 1.43.2

### Patch Changes

- Updated dependencies [[`3d019ee`](https://github.com/chakra-ui/zag/commit/3d019eede4ddd578be08f4d097e063b50481224f)]:
  - @zag-js/utils@1.43.2

## 1.43.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.43.1

## 1.43.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.43.0

## 1.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.42.0

## 1.41.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.41.2

## 1.41.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.41.1

## 1.41.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.41.0

## 1.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.40.0

## 1.39.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.39.1

## 1.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.39.0

## 1.38.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.38.2

## 1.38.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.38.1

## 1.38.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.38.0

## 1.37.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.37.0

## 1.36.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.36.0

## 1.35.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.35.3

## 1.35.2

### Patch Changes

- Updated dependencies [[`01840ee`](https://github.com/chakra-ui/zag/commit/01840ee6f9672bedc784a2c434b84e8741e2dc25)]:
  - @zag-js/utils@1.35.2

## 1.35.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.35.1

## 1.35.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.35.0

## 1.34.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.34.1

## 1.34.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.34.0

## 1.33.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.33.1

## 1.33.0

### Patch Changes

- [`a908644`](https://github.com/chakra-ui/zag/commit/a9086445116a272c7ac7b761fec3873c43c41a96) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix initial focus issue when the first node or branch is disabled.
  Added `skip` option to `getFirstNode()` (matching `getLastNode()`) to respect collapsed branches. The initial focus
  now correctly targets the first visible non-disabled node.
- Updated dependencies []:
  - @zag-js/utils@1.33.0

## 1.32.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.32.0

## 1.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.31.1

## 1.31.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.31.0

## 1.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.30.0

## 1.29.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.29.1

## 1.29.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.29.0

## 1.28.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.28.0

## 1.27.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.27.1

## 1.27.0

### Patch Changes

- Updated dependencies [[`920e727`](https://github.com/chakra-ui/zag/commit/920e727f73940aed3c6d2b886c64200a4a5702d0)]:
  - @zag-js/utils@1.27.0

## 1.26.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.26.5

## 1.26.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.26.4

## 1.26.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.26.3

## 1.26.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.26.2

## 1.26.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.26.1

## 1.26.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.26.0

## 1.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.25.0

## 1.24.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.24.2

## 1.24.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.24.1

## 1.24.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.24.0

## 1.23.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.23.0

## 1.22.1

### Patch Changes

- [`4790d22`](https://github.com/chakra-ui/zag/commit/4790d22ee49c02daafad02aa4f5beb5fcdd507f7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where disabled items could be reached via typeahead

- Updated dependencies []:
  - @zag-js/utils@1.22.1

## 1.22.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.22.0

## 1.21.9

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.21.9

## 1.21.8

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.21.8

## 1.21.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.21.7

## 1.21.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.21.6

## 1.21.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.21.5

## 1.21.4

### Patch Changes

- [`d07647c`](https://github.com/chakra-ui/zag/commit/d07647cc53cec91d126653dec056c7dd7f9805a7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - **ListCollection**
  - Avoid recomputing groups on every call to `at()` and `indexOf()`
  - Fixed bug in `find()` method (was checking `!= null` instead of `!== -1`)
  - **GridCollection**
    - Avoid recomputing rows on every call to `getRows()`

- Updated dependencies []:
  - @zag-js/utils@1.21.4

## 1.21.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.21.3

## 1.21.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.21.2

## 1.21.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.21.1

## 1.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.21.0

## 1.20.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.20.1

## 1.20.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.20.0

## 1.19.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.19.0

## 1.18.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.18.5

## 1.18.4

### Patch Changes

- [`8d0179b`](https://github.com/chakra-ui/zag/commit/8d0179b282dc6bedbd7d782192c82df872bf5697) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - **TreeCollection**: Fix issue where the `filter` method completely
  deletes the children key from the node when there are no matching children
- Updated dependencies []:
  - @zag-js/utils@1.18.4

## 1.18.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.18.3

## 1.18.2

### Patch Changes

- [`3b583f8`](https://github.com/chakra-ui/zag/commit/3b583f8e71dcf625d09d895f90e26e454b725cc5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `upsert` to list collection. Useful for making creatable items
  in select or combobox

- Updated dependencies [[`11843e6`](https://github.com/chakra-ui/zag/commit/11843e6adf62b906006890c8003b38da2850c8ee)]:
  - @zag-js/utils@1.18.2

## 1.18.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.18.1

## 1.18.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.18.0

## 1.17.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.17.4

## 1.17.3

### Patch Changes

- [`bc70411`](https://github.com/chakra-ui/zag/commit/bc7041187e5b8dc950c7e6b57aadc1e50b8a3850) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix tree traversal for querying last node.

- Updated dependencies []:
  - @zag-js/utils@1.17.3

## 1.17.2

### Patch Changes

- [`2ce6e5c`](https://github.com/chakra-ui/zag/commit/2ce6e5c2296d07c16220eb85fbd720a5b33e1f48) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add support for `findNodes` to find multiple nodes by value in a
  single pass
  - Fix issue with `getLastNode` not returning the last node in the tree with only one branch
- Updated dependencies []:
  - @zag-js/utils@1.17.2

## 1.17.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.17.1

## 1.17.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.17.0

## 1.16.0

### Patch Changes

- [`f0545c6`](https://github.com/chakra-ui/zag/commit/f0545c61ef151e5e4480b0cc1d7401dda4653094) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for `getDescendantNodes` and `getDescendantValues`

- Updated dependencies []:
  - @zag-js/utils@1.16.0

## 1.15.7

### Patch Changes

- [`3de5dd0`](https://github.com/chakra-ui/zag/commit/3de5dd059f847bd68cafaae230e706783ff43dc6) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where tree collection filter method returns empty
  children for leaf item.

- Updated dependencies []:
  - @zag-js/utils@1.15.7

## 1.15.6

### Patch Changes

- [`bb9b1e1`](https://github.com/chakra-ui/zag/commit/bb9b1e128ee9ff6318bbbbb2505c192435f05d1e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve the APIs around `tree.flatten(...)` and `flattenedToTree`
  to ensure the original node properties are preserved.

  ```ts
  const tree = new TreeCollection({
    nodeToChildren: (node) => node.children ?? [],
    rootNode: {
      value: "ROOT",
      children: [{ value: "child1" }, { value: "child2" }],
    },
  })

  const flattened = tree.flatten()
  const reconstructed = flattenedToTree(flattened)

  console.log(reconstructed.rootNode)

  // {
  //   value: "ROOT",
  //   children: [{ value: "child1" }, { value: "child2" }],
  // }
  ```

- Updated dependencies []:
  - @zag-js/utils@1.15.6

## 1.15.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.15.5

## 1.15.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.15.4

## 1.15.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.15.3

## 1.15.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.15.2

## 1.15.1

### Patch Changes

- [`af01eeb`](https://github.com/chakra-ui/zag/commit/af01eebf013dd9c16821474a26d846f502530feb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Expose `copy` method
  - Allow `getParentNodes` to accept a value or index path
- Updated dependencies []:
  - @zag-js/utils@1.15.1

## 1.15.0

### Minor Changes

- [#2498](https://github.com/chakra-ui/zag/pull/2498)
  [`ce98b54`](https://github.com/chakra-ui/zag/commit/ce98b54a9cf6c241bc15ce5bbb017797438ecdc6) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support lazy loading node children

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.15.0

## 1.14.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.14.0

## 1.13.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.13.1

## 1.13.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.13.0

## 1.12.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.12.4

## 1.12.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.12.3

## 1.12.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.12.2

## 1.12.1

### Patch Changes

- [`eb31845`](https://github.com/chakra-ui/zag/commit/eb318457bea7f7a2dc3a219f463dcd74f8acd49e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `getNextValue` and `getPreviousValue` doesn't work
  as expected when `groupBy` is used.

- Updated dependencies []:
  - @zag-js/utils@1.12.1

## 1.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.12.0

## 1.11.0

### Minor Changes

- [`a2ee03f`](https://github.com/chakra-ui/zag/commit/a2ee03f8a6fd7bd7baf4143ecda2efe5cff5a860) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - **ListCollection**: Add support for grouping collection items

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.11.0

## 1.10.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.10.0

## 1.9.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.9.3

## 1.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.9.2

## 1.9.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.9.1

## 1.9.0

### Patch Changes

- [`490dd9f`](https://github.com/chakra-ui/zag/commit/490dd9fa6355eb25c6bbb77406cae24835453af5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add `filter` function to collection methods

- Updated dependencies []:
  - @zag-js/utils@1.9.0

## 1.8.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.8.2

## 1.8.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.8.1

## 1.8.0

### Minor Changes

- [#2396](https://github.com/chakra-ui/zag/pull/2396)
  [`0cb6c0e`](https://github.com/chakra-ui/zag/commit/0cb6c0e70193b8a30c17c96f2b739be215f266ed) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - **ListCollection**
  - Fix stale issues in mutation methods by returning a new `ListCollection` instead of mutating the internal `items`
    - Add new methods to the list collection: `update`, `upsert`, `remove`, `append`, `prepend`, `move`

  - **GridCollection**
    - Add new methods to the grid collection: `getCell`, `getValueCell`, `getFirstEnabledColumnIndex`,
      `getLastEnabledColumnIndex`, `getNextRowValue`, `getPreviousRowValue`

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.7.0

## 1.6.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.6.2

## 1.6.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.6.1

## 1.6.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.6.0

## 1.5.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.5.0

## 1.4.2

### Patch Changes

- [`469d927`](https://github.com/chakra-ui/zag/commit/469d927388e32ebafb8db22f6ad199b15b65b0bb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where select `valueAsString` loses reactivity

- Updated dependencies []:
  - @zag-js/utils@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.4.0

## 1.3.3

### Patch Changes

- Updated dependencies [[`66ba41b`](https://github.com/chakra-ui/zag/commit/66ba41bb10b232ff08e3cfbfc6cbf2a1c7449e21)]:
  - @zag-js/utils@1.3.3

## 1.3.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.3.1

## 1.3.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.3.0

## 1.2.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.2.1

## 1.2.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.1.0

## 1.0.2

### Patch Changes

- [`2fdf79c`](https://github.com/chakra-ui/zag/commit/2fdf79c82a5cbfa876adc858886ce22b8b52d8fb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Widen `items` type to allow `Iterable` instead of just `Array`
  since we internally convert iterables to an array.

- Updated dependencies []:
  - @zag-js/utils@1.0.2

## 1.0.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.0.1

## 1.0.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.0.0

## 0.82.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.82.2

## 0.82.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.82.1

## 0.82.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.82.0

## 0.81.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.81.2

## 0.81.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.81.1

## 0.81.0

### Patch Changes

- [`2e4ae72`](https://github.com/chakra-ui/zag/commit/2e4ae729818cd334d9cfe4ddb15c14dc2aabb6bb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - **TreeCollection**: Add support for new methods:
  - `getPreviousSibling`: Get the previous sibling node of the given node.
  - `getNextSibling`: Get the next sibling node of the given node.
  - `remove`: Remove the given node from the collection.

- Updated dependencies []:
  - @zag-js/utils@0.81.0

## 0.80.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.80.0

## 0.79.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.79.3

## 0.79.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.79.2

## 0.79.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.79.1

## 0.79.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.79.0

## 0.78.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.78.3

## 0.78.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.78.2

## 0.78.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.78.1

## 0.78.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.78.0

## 0.77.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.77.1

## 0.77.0

### Minor Changes

- [`a2af4ad`](https://github.com/chakra-ui/zag/commit/a2af4adc6a0d9438e025eadd12eb7eb513131a90) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor treeview to use the new tree collection for better
  rendering and logic management.

### Patch Changes

- Updated dependencies [[`a2af4ad`](https://github.com/chakra-ui/zag/commit/a2af4adc6a0d9438e025eadd12eb7eb513131a90)]:
  - @zag-js/utils@0.77.0

## 0.76.0

### Minor Changes

- [`70297fe`](https://github.com/chakra-ui/zag/commit/70297fe6abbbc164ab2d38079122e23f8382a23a) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for `TreeCollection` which will be used to traverse
  trees in the treeview and cascader components.

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.76.0

## 0.75.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.75.0

## 0.74.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.74.2

## 0.74.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.74.1

## 0.74.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.74.0

## 0.73.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.73.1

## 0.73.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.73.0

## 0.72.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.72.0

## 0.71.0

### Minor Changes

- [`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - We no longer ship `src` files in the packages.

### Patch Changes

- Updated dependencies [[`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9)]:
  - @zag-js/utils@0.71.0

## 0.70.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.70.0

## 0.69.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.69.0

## 0.68.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.68.1

## 0.68.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.68.0

## 0.67.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.67.0

## 0.66.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.66.1

## 0.66.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.66.0

## 0.65.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.65.1

## 0.65.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.65.0

## 0.64.0

### Minor Changes

- [`c1a9ea7`](https://github.com/chakra-ui/zag/commit/c1a9ea763a7d74d31d63b57c2e2f66bd8deaf42b) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - BREAKING: Rename `Collection` class to `ListCollection` to better
  reflect its intent.

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.64.0

## 0.63.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.63.0

## 0.62.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.62.1

## 0.62.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.62.0

## 0.61.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.61.1

## 0.61.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.61.0

## 0.60.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.60.0

## 0.59.0

### Patch Changes

- [#1625](https://github.com/chakra-ui/zag/pull/1625)
  [`1441d06`](https://github.com/chakra-ui/zag/commit/1441d06c03e0fc3958c8b25821b19db2398549dc) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve reliability of select and combobox by redesigning the
  collection interface

- Updated dependencies []:
  - @zag-js/utils@0.59.0

## 0.58.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.58.3

## 0.58.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.58.2

## 0.58.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.58.1

## 0.58.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.58.0

## 0.57.0

### Minor Changes

- [`761f185`](https://github.com/chakra-ui/zag/commit/761f185bc0e3fa337fcde6d3eeaae8e4a00ac00b) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for selecting all values using `api.selectAll()`

## 0.56.1

## 0.56.0

## 0.55.0

## 0.54.0

## 0.53.0

## 0.52.0

### Patch Changes

- [`390f2c0`](https://github.com/chakra-ui/zag/commit/390f2c0ae813c93ae8513c515295f8ca3be4c10b) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where changing the label of a collection item doesn't
  trigger a change in select and combobox components.

## 0.51.2

## 0.51.1

## 0.51.0

## 0.50.0

### Patch Changes

- [#1483](https://github.com/chakra-ui/zag/pull/1483)
  [`8f325a8`](https://github.com/chakra-ui/zag/commit/8f325a8a966256c45410ed3e953d7f041d40b658) Thanks
  [@maastrich](https://github.com/maastrich)! - Ensure collection are considered different when item's disabled property
  changes

## 0.49.0

## 0.48.0

### Patch Changes

- [#1434](https://github.com/chakra-ui/zag/pull/1434)
  [`ed0ee38`](https://github.com/chakra-ui/zag/commit/ed0ee38da9bea2ec7d7aa46ba5c1bc11d8dadb1d) Thanks
  [@erm1116](https://github.com/erm1116)! - Fix issue where value is unintentionally sorted when highlighting item in
  the combobox and the select machine

## 0.47.0

## 0.46.0

## 0.45.0

## 0.44.0

## 0.43.0

## 0.42.0

## 0.41.0

## 0.40.0

## 0.39.0

## 0.38.1

## 0.38.0

## 0.37.3

## 0.37.2

## 0.37.1

## 0.37.0

## 0.36.3

## 0.36.2

## 0.36.1

## 0.36.0

## 0.35.0

## 0.34.0

## 0.33.2

## 0.33.1

## 0.33.0

## 0.32.1

## 0.32.0

### Patch Changes

- [#1095](https://github.com/chakra-ui/zag/pull/1095)
  [`651346b`](https://github.com/chakra-ui/zag/commit/651346b1cd280b3882253425e9054caf985f83a7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add equality method to check if two collections are equal

## 0.31.1

## 0.31.0

## 0.30.0

## 0.29.0

## 0.28.1

## 0.28.0

## 0.27.1

## 0.27.0

## 0.26.0

## 0.25.0

## 0.24.0

## 0.23.0

## 0.22.0

## 0.21.0

### Patch Changes

- [`c2804903`](https://github.com/chakra-ui/zag/commit/c2804903811a29d4acfb697c8a098c74b2a5688b) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for readonly items in collection type

## 0.20.0

### Patch Changes

- [`942db6ca`](https://github.com/chakra-ui/zag/commit/942db6caf9f699d6af56929c835b10ae80cfbc85) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove toggle machine

## 0.19.1

### Patch Changes

- [`f5dff3f4`](https://github.com/chakra-ui/zag/commit/f5dff3f4e1a13d5315d3bcfcc1295952b46e4016) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where change callbacks could be executed excessively
  when no value changed.

## 0.19.0

### Patch Changes

- [`e4d78be4`](https://github.com/chakra-ui/zag/commit/e4d78be47b4b46e97be943b78561213b022c692c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Loosen the collection item types to allow string item
  - Add generic to select and combobox context and api

## 0.18.0
