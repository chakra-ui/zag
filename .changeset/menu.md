---
"@zag-js/menu": major
---

- **Breaking:** Render the items inside `api.getListProps()`, which is what scrolls, so a filter input, header or footer
  stays in place. With one content per trigger, pass the same `value` to `getListProps` as to `getContentProps`.

  ```diff
    <div {...api.getContentProps()}>
  -   {items.map((item) => <div {...api.getItemProps(item)} />)}
  +   <div {...api.getListProps()}>
  +     {items.map((item) => <div {...api.getItemProps(item)} />)}
  +   </div>
    </div>
  ```

- **Breaking:** Replace `onEscapeKeyDown`, `onInteractOutside`, `onPointerDownOutside`, `onFocusOutside` and
  `onRequestDismiss` with `dismissable`: a boolean, or a function given the `reason` and `target`.

- Add `modal` to block outside pointers and lock scroll while a root menu is open. Tab still moves focus out and closes
  it.

- Add `parentId` to name the popup this one belongs to, or `null` to keep it top-level.

- Add `persistentElements`: elements that don't count as outside and stay usable while the page is blocked.

- Add `api.removeChild(child)` to unregister a submenu when it unmounts.

- Add Page Up and Page Down to move the highlight by `pageSize` items (default `10`).

- Add `data-align` next to `data-side`, and `align` to the part states that have `side`.

- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.

- Allow `false` for `initialFocusEl` and `finalFocusEl` to leave focus where it is.

- Open the menu with `ArrowRight` when its trigger is in a vertical toolbar.

- Keep a touch long-press on a context menu trigger going through small finger movement.

- Fix the release after a long-press selecting the item under the finger.

- Fix focus not returning to the parent menu when a non-portalled submenu closes.

- Fix the highlighted item not scrolling into view when navigating from a filter input.

- Fix the trigger showing a focus ring after an item click, an outside click, or opening and closing from the trigger.

- Fix a context menu opened with Shift+F10 or the context menu key appearing at the viewport corner. It opens at the
  trigger with the first item highlighted.

- Fix every trigger of a multi-trigger menu getting `data-state="open"`; only the one that opened it does.

- Fix a context menu near the screen edge, or reopening at a new point, showing in the wrong position for a frame.

- Fix Enter, Space and the arrow keys opening a disabled menu trigger.
