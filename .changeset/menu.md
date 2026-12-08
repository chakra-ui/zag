---
"@zag-js/menu": major
---

- **Breaking:** Render the items inside `api.getListProps()`, like select and combobox. The list is what scrolls, so a
  filter input, header or footer stays in place outside it. With one content per trigger, pass the same `value` to
  `getListProps({ value })` as to `getContentProps({ value })`.

  ```diff
    <div {...api.getContentProps()}>
  -   {items.map((item) => <div {...api.getItemProps(item)} />)}
  +   <div {...api.getListProps()}>
  +     {items.map((item) => <div {...api.getItemProps(item)} />)}
  +   </div>
    </div>
  ```

- Add `api.removeChild(child)` to unregister a submenu when it unmounts.

- Add Page Up and Page Down to move the highlight by `pageSize` items (default `10`).

- Keep a touch long-press on a context menu trigger going through small finger movement.

- Fix the release after a long-press selecting the item under the finger.

- Fix focus not returning to the parent menu when a submenu that isn't portalled closes.

- Fix the highlighted item not scrolling into view when navigating from a filter input.

- Add `modal` to block outside pointers and lock scroll while a root menu is open. Tab still moves focus out and closes
  it. Changing it while open applies at once.

- Add `parentId` to name the popup this one belongs to, or `null` to keep it top-level. Without it, the owner is the
  popup holding the trigger that opened it, so a portalled child no longer depends on render order.

- Add `persistentElements`: elements that don't count as outside and stay usable while the page is blocked.

- **Breaking:** Replace `onEscapeKeyDown`, `onInteractOutside`, `onPointerDownOutside`, `onFocusOutside` and
  `onRequestDismiss` with `dismissable`: a boolean, or a function asked on each attempt with its `reason` and `target`.

- Add `data-align` next to `data-side`, and `align` to the part states that have `side`.

- Fix the trigger showing a focus ring after an item is clicked with a pointer.

- Fix the trigger showing a focus ring after the popup closes from an outside click.

- Allow `false` for `initialFocusEl` and `finalFocusEl` to leave focus where it is.

- Fix a context menu opened with Shift+F10 or the context menu key appearing at the corner of the viewport. It now opens
  at the trigger with the first item highlighted.

- Fix the trigger showing a focus ring after the menu is opened and closed by clicking the trigger.
- Fix every trigger of a multi-trigger menu getting `data-state="open"`. Only the trigger that opened the menu does now.

- Fix a context menu opened by long-press near the edge of the screen overflowing it for a frame, which shook the page
  on mobile.

- Fix a context menu reopening at a new point showing at its previous position for a frame.
- Open the menu with `ArrowRight` when its trigger is in a vertical toolbar, so `ArrowUp` and `ArrowDown` keep moving
  between toolbar items.
- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.
