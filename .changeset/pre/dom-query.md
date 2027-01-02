---
"@zag-js/dom-query": patch
---

- Add `getItemEls` to `trackFocusRecovery` to move focus to the nearest item when the focused one goes away.

- Add `getDismissablePositionerStyle`, and `blocking` to the layer snapshot, for a positioner that covers the page.

- Add `isSelectAllKey` to check for Cmd + A on macOS and Ctrl + A elsewhere.

- **Dialog, Drawer, Popover**: Fix `dismissable={isDismissedFromInside}` throwing when rendered from a React server
  component.

- **Dialog, Drawer, Popover**: Fix the missing focus ring on the trigger after closing with the keyboard.

- **Dialog, Drawer, Popover**: Fix focus going to the modal underneath, not the trigger, when a nested modal closes
  right after it opens.

- **Dialog, Drawer, Menu, Popover**: Fix focus being lost when a modal popup stays open after a press outside.

- **Dialog, Drawer, Menu, Popover**: Fix focus being lost on close when the trigger was hidden or disabled while open.
  It moves to the nearest control.

- **Dialog, Drawer, Popover, Tour**: Fix Tab not scrolling to an off-screen element when it wraps or leaves a portalled
  popup.

- **Date Picker**: Fix arrow keys doing nothing after switching between days, months and years.

- **Autocomplete**: Fix a form reset keeping the typed text instead of restoring the initial value.

- **Grid List, Tree View**: Fix an item being focused or selected when a button inside it is clicked and removes itself
  or the item.

- Fix `autoResizeInput` keeping its old width when the value is set from code, the form resets or a web font loads.

- Make `autoResizeInput` fit the placeholder while the input is empty, including its `::placeholder` font.

- Fix `autoResizeInput` cutting off text with `word-spacing` or `font-variation-settings`.

- Fix `autoResizeInput` copying a password into the page as hidden text. It now measures dots.

- Add `clearCustomValidity` to `@zag-js/dom-query/form`.
