---
"@zag-js/dnd": major
---

- Make `canDrop` take one object, like `onDrop`. It now also gets `values`, every item being dragged.

  ```diff
  - canDrop: (source, target, placement) => source !== target
  + canDrop: ({ source, target, placement }) => source !== target
  ```

- Make the `dragOver` and `drop` translations take one object.

  ```diff
  - drop: (source, target, placement, tree) => `Dropped ${source}`
  + drop: ({ source, target, placement, tree }) => `Dropped ${source}`
  ```
