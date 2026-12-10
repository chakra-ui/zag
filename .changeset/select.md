---
"@zag-js/select": major
---

- **Breaking:** Replace `onInteractOutside`, `onPointerDownOutside` and `onFocusOutside` with `dismissable`: a boolean,
  or a function given the `reason` and `target`. Return `false` to keep it open.

- Add a select-all option for `multiple` with `getSelectAllProps` and `getSelectAllState`. It comes first, reads as
  checked, unchecked or mixed, and renders with the item part and `data-type="select-all"`; items get
  `data-type="item"`.

- Add `maxSelected` to cap how many items `multiple` can select, disabling the rest once reached. Read it with
  `api.isMaxSelected`.

- Add Page Up and Page Down to move the highlight by `pageSize` items (default `10`).

- Add `reason` to `onHighlightChange` details: `pointer`, `keyboard`, `typeahead` or `script`.

- Add `select-all` and `form-reset` value change reasons.

- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.

- Add `data-align` to the trigger and content, and `align` to the content state.

- Add `finalFocusEl` to choose where focus goes on close, and allow `false` for `initialFocusEl`.

- Add `field` to take a surrounding field's label, descriptions and disabled, invalid, required and read-only state.

- Scroll the items' own scrolling element when it sits inside the list, so a select-all option above it stays in view.

- Leave `ArrowUp`, `ArrowDown`, `Home` and `End` to a vertical toolbar while the select is closed.

- Speed up rendering with many selected items: 10k render in ~3ms instead of ~465ms.

- Fix `selectAll()` and `Ctrl/Cmd+A` selecting disabled items.

- Fix `aria-labelledby` pointing to a missing element when the label part isn't rendered.

- Fix the trigger showing a focus ring after the popup closes from an outside click.

- Fix `alignItemWithTrigger` misplacing the selected item when the content has a `max-height`.

- Fix the list jumping to the top while its exit animation plays.

- Fix clicking the label opening the hidden native picker in Chrome.
