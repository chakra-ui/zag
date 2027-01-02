---
"@zag-js/dnd": major
---

- **Breaking:** Make `canDrop` and the `dragOver` and `drop` translations take one object. `canDrop` also gets `values`,
  every item being dragged.

  ```diff
  - canDrop: (source, target, placement) => source !== target
  + canDrop: ({ source, target, placement }) => source !== target

  - drop: (source, target, placement, tree) => `Dropped ${source}`
  + drop: ({ source, target, placement, tree }) => `Dropped ${source}`
  ```

- Add keyboard moves for trees: `Up` and `Down` step through the rows, `Left` and `Right` change the level.

- Add `getValuePath` and `indent` for trees, to choose the level of a drop by dragging sideways.

- Add the folder and level to the `dragOver` and `drop` translations in a tree, and a `dragOrigin` translation.

- Make keyboard drags faster in large trees.

- Fix `onDragOver` not firing while the pointer moves within the same target.

- Fix drops landing in the previous folder or column when dragging from its last item to the next one.

- Fix trees allowing drops that `dropPlacements` leaves out.

- Fix keyboard drags moving to rows that are scrolled out of view.

- Fix pending drag timers running after the component unmounts.

- Remove test files and a bundled copy of vitest from the published package.
