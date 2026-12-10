---
"@zag-js/select": major
---

- Add a select-all option for `multiple` with `getSelectAllProps` and `getSelectAllState`. It comes first in keyboard
  order and reads as checked, unchecked or mixed. It renders with the item part and `data-type="select-all"`; regular
  items get `data-type="item"`.

  ```tsx
  <ul {...api.getListProps()}>
    <li {...api.getSelectAllProps()}>Select all</li>
    {items.map((item) => (
      <li key={item.value} {...api.getItemProps({ item })}>
        {item.label}
      </li>
    ))}
  </ul>
  ```

- Add Page Up and Page Down to move the highlight by `pageSize` items (default `10`).

- Fix `selectAll()` and `Ctrl/Cmd+A` selecting disabled items.

- Scroll the items' own scrolling element when it sits inside the list, so a select-all option above it stays in view.

- Speed up rendering with many selected items: 10k selected items render in ~3ms instead of ~465ms.

- **Breaking:** Replace `onInteractOutside`, `onPointerDownOutside` and `onFocusOutside` with `dismissable`: a boolean,
  or a function asked on each attempt with its `reason` and `target`. Return `false` to keep it open.

- Fix `aria-labelledby` pointing to a missing element when the label part isn't rendered.

- Add `maxSelected` to cap how many items `multiple` can select. Once reached, the other items and select-all are
  disabled. Read it with `api.isMaxSelected`.

- Add a `reason` to `onHighlightChange` details: `pointer`, `keyboard`, `typeahead` or `script`.

- Add `select-all` and `form-reset` value change reasons. A form reset no longer reports the reason of the previous
  change.

- Add `data-align` to the trigger and content, and `align` to the content state.

- Fix the trigger showing a focus ring after the popup closes from an outside click.

- Add `finalFocusEl` to choose where focus goes when the select closes.
- Allow `false` for `initialFocusEl` to leave focus where it is.

- Add `field`: pass a surrounding field's api to take its label, descriptions, and disabled, invalid, required and
  read-only state.

  ```ts
  useMachine(select.machine, { id, field: fieldApi })
  ```

- Fix `alignItemWithTrigger` misplacing the selected item when the content has a `max-height`.
- Leave `ArrowUp`, `ArrowDown`, `Home` and `End` to a vertical toolbar while the select is closed, like the left and
  right arrows in a horizontal one.
- Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.

- Fix the list jumping to the top while its exit animation plays. It now resets when the list opens again.
