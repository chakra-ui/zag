# @zag-js/select

## 2.0.0-next.10

### Patch Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`e40b871`](https://github.com/chakra-ui/zag/commit/e40b8711fd831be740c291b2895e3adebbd1b6e6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix focus, scrolling and keyboard navigation breaking
  when merged props replace an element's `id`.

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix popups rendered into another window not being
  placed, focused or dismissed while the main page is hidden.

  - Run their open and close delays on time in that window.

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix Enter and the arrow keys acting on the list while
  composing text in the filter input, such as Japanese or Chinese.

  - Fix the scrollbar and the selected item's position with `alignItemWithTrigger` when the content has a border,
    padding, margin or header, animates in, or nearly fills the viewport.

  - Fix the keyboard still changing an open select after its fieldset is disabled.

  - Fix the native select keeping an autofill that a controlled `value` refuses.

  - Fix a refused pick clearing the label of a selected item that isn't in the collection.

  - Fix focus moving to the wrong place after a click outside when something else happens before a controlled `open`
    changes.

- Updated dependencies [[`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4),
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4),
  [`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929),
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4)]:
  - @zag-js/collection@2.0.0-next.10
  - @zag-js/dom-query@2.0.0-next.10
  - @zag-js/popper@2.0.0-next.10
  - @zag-js/utils@2.0.0-next.10
  - @zag-js/core@2.0.0-next.10
  - @zag-js/types@2.0.0-next.10

## 2.0.0-next.9

### Patch Changes

- [#3892](https://github.com/chakra-ui/zag/pull/3892)
  [`c0a20d5`](https://github.com/chakra-ui/zag/commit/c0a20d5b7e140cc364f673b83d5c3428d4e41458) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix Space not selecting an item found by typeahead
  after the search ends.

  - Fix Space selecting an item in the middle of a typeahead search.

- Updated dependencies [[`0552537`](https://github.com/chakra-ui/zag/commit/0552537809cb2fcba8a880e02bb1c154df01c709),
  [`570be98`](https://github.com/chakra-ui/zag/commit/570be98ad8687dfbe2afb61e9e5885087b5db4cd)]:
  - @zag-js/utils@2.0.0-next.9
  - @zag-js/core@2.0.0-next.9
  - @zag-js/collection@2.0.0-next.9
  - @zag-js/dom-query@2.0.0-next.9
  - @zag-js/popper@2.0.0-next.9
  - @zag-js/types@2.0.0-next.9

## 2.0.0-next.8

### Minor Changes

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`368220d`](https://github.com/chakra-ui/zag/commit/368220d7ed1f42632e6f1e9496aa78b98681c4ac) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Keep the highlight on the selected item when the value
  or items change after opening, such as after a fetch.

  - Add `virtualFocus`, on by default. Set it to `false` to move real focus to the highlighted item. A filter input
    keeps focus.

  - Add `modal` to block outside clicks and lock page scroll while the list is open.

  - Close the list on Android's Back. Set `dismissable: false` to let Back navigate.

  - Fix focus falling to the page when the focused item is removed, hidden or made inert.

  - Fix the clear trigger erasing the value when `readOnly` is set.

  - Fix a late focus frame stealing focus from the field the user moved to.

  - Add `highlightOnHover`, on by default. Set it to `false` so `data-highlighted` follows only the keyboard, and style
    the pointer with `:hover`.

  - Export the `InitialHighlight` type.

  - Fix opening the list highlighting a selected item that is disabled.

  - Fix Enter choosing or removing a highlighted item that is disabled.

  - Fix the arrow keys jumping to the first or last item when the highlighted item becomes disabled.

### Patch Changes

- Updated dependencies [[`bf78741`](https://github.com/chakra-ui/zag/commit/bf787411fbbedd23790837b36bcdc6774c97ddde),
  [`1093dd2`](https://github.com/chakra-ui/zag/commit/1093dd2487d3708006c9d02a1317272e8577b7a4),
  [`9a7177c`](https://github.com/chakra-ui/zag/commit/9a7177cc8d647525ce75573e20be8eb65c9ac715),
  [`32608c0`](https://github.com/chakra-ui/zag/commit/32608c023d368a44e910027a0f8f2c29b495d07e),
  [`9b38f34`](https://github.com/chakra-ui/zag/commit/9b38f341dbb0eebed3e140f1f6c2432a132dcb19)]:
  - @zag-js/collection@2.0.0-next.8
  - @zag-js/dom-query@2.0.0-next.8
  - @zag-js/types@2.0.0-next.8
  - @zag-js/utils@2.0.0-next.8
  - @zag-js/core@2.0.0-next.8
  - @zag-js/popper@2.0.0-next.8

## 2.0.0-next.7

### Patch Changes

- Updated dependencies [[`738a63e`](https://github.com/chakra-ui/zag/commit/738a63ef18e3675ce0127d67b900e8722a73d184),
  [`abb83bf`](https://github.com/chakra-ui/zag/commit/abb83bfdc29472c9595b392d4700cb26301a7752)]:
  - @zag-js/dom-query@2.0.0-next.7
  - @zag-js/utils@2.0.0-next.7
  - @zag-js/core@2.0.0-next.7
  - @zag-js/popper@2.0.0-next.7
  - @zag-js/collection@2.0.0-next.7
  - @zag-js/anatomy@2.0.0-next.7
  - @zag-js/types@2.0.0-next.7

## 2.0.0-next.6

### Patch Changes

- [#3779](https://github.com/chakra-ui/zag/pull/3779)
  [`7cf8086`](https://github.com/chakra-ui/zag/commit/7cf8086c803deab024aca46b160dfb0bbb8bd815) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix keys pressed on the trigger while the select is
  open being dropped. Arrow keys, Home, End, typeahead and Enter now act on the list before it takes focus, and Enter
  reports the `item-select` reason.
- Updated dependencies [[`35088b6`](https://github.com/chakra-ui/zag/commit/35088b6c8f317d87d201bb4037972c0b51f830e6),
  [`1b22d1d`](https://github.com/chakra-ui/zag/commit/1b22d1d59260481f7475bc54a8528f3ab02e28ca)]:
  - @zag-js/dom-query@2.0.0-next.6
  - @zag-js/core@2.0.0-next.6
  - @zag-js/popper@2.0.0-next.6
  - @zag-js/anatomy@2.0.0-next.6
  - @zag-js/types@2.0.0-next.6
  - @zag-js/collection@2.0.0-next.6
  - @zag-js/utils@2.0.0-next.6

## 2.0.0-next.5

### Major Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Replace `onInteractOutside`,
  `onPointerDownOutside` and `onFocusOutside` with `dismissable`: a boolean, or a function given the `reason` and
  `target`. Return `false` to keep it open.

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

### Patch Changes

- Updated dependencies [[`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`d2eea73`](https://github.com/chakra-ui/zag/commit/d2eea73a92378e76e6202d1464610dc47e3419e5),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`257839c`](https://github.com/chakra-ui/zag/commit/257839ccc00d23af27a429392f5957da105d599e),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6)]:
  - @zag-js/collection@2.0.0-next.5
  - @zag-js/core@2.0.0-next.5
  - @zag-js/dom-query@2.0.0-next.5
  - @zag-js/popper@2.0.0-next.5
  - @zag-js/types@2.0.0-next.5
  - @zag-js/utils@2.0.0-next.5
  - @zag-js/anatomy@2.0.0-next.5

## 2.0.0-next.4

### Major Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`08ea850`](https://github.com/chakra-ui/zag/commit/08ea8502ec357db6f528c71e9f2124dcdb96ca06) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Zag no longer sets a `z-index` on overlays. Set it in
  CSS, using `--layer-index` for the overlay's place in the stack.

  - Fix a `z-index` set on the positioner in CSS being overridden.

  - Fix overlays dropping behind other layers while they animate out. `--layer-index` stays set after close.

  **Breaking:** Move the `z-index` to the positioner (or the backdrop) and add `--layer-index`.

  ```diff
  - [data-popover-content] {
  + [data-popover-positioner] {
  -   z-index: 1400;
  +   z-index: calc(1400 + var(--layer-index));
    }
  ```

  - Popover, menu, select, combobox, hover card, tooltip, date picker, color picker and cascade select no longer copy
    the content's `z-index` onto the positioner or set `--z-index`.

  - Dialog and drawer no longer set `--z-index`. Use `--layer-index` on the backdrop and positioner.

  - The floating panel no longer sets a `z-index`. Style the positioner as above to bring the focused panel to the
    front.

  - The tour no longer copies the content's `z-index` onto dialog steps. Style the positioner with `--tour-layer`.

  - The toast group no longer sets an inline `z-index`. Set it on `[data-toast-group]` in CSS.

  - Remove the `zIndex` and `zIndexFallback` options from `getDismissableLayerStyle`.

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`12f18ab`](https://github.com/chakra-ui/zag/commit/12f18abeafe47ce181e45ea81552b8400681b1f8) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add a filter input and an empty state to menu and
  select with `popupType: "dialog"`. You filter the items; the input keeps focus while the arrow keys move the
  highlight.

  ```tsx
  <div {...api.getContentProps()}>
    <input {...api.getInputProps()} />
    <div {...api.getEmptyProps()}>{items.length === 0 && "No results"}</div>
    <div {...api.getListProps()}>{/* items */}</div>
  </div>
  ```

  - Add `getEmptyProps()` to combobox and listbox. It's a polite live region, so keep it rendered and toggle its text.

  - Fix a lazily mounted popup inside nested dialogs rendering behind the dialog.

  **Breaking:** Set the highlight with `setHighlightedValue` in every list component, and pass `null` to clear it.

  ```diff
  - api.setHighlightValue("react") // select, combobox, cascade select
  - api.highlightValue("react") // listbox
  + api.setHighlightedValue("react")

  - api.clearHighlightValue()
  + api.setHighlightedValue(null)
  ```

  **Breaking (menu):** Replace `composite` with `popupType`, matching select and combobox.

  ```diff
  - menu.machine({ composite: false })
  + menu.machine({ popupType: "dialog" })
  ```

  - **Menu:** Add `autoHighlight` to highlight the first item as the query changes. A submenu can have its own input;
    `Escape`, `Shift+Tab` or `ArrowLeft` on an empty input returns to the parent's. `onHighlightChange` reports a
    `reason`.

  - **Select:** `Home` and `End` jump to the first or last item when the input is empty, and `alignItemWithTrigger`
    keeps the selected item of a long list next to the trigger.

### Minor Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`4f28f36`](https://github.com/chakra-ui/zag/commit/4f28f36c533f12c4a9b5ec0eaad7a77dc8c5faf2) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `reason` to `onOpenChange` details, such as
  `trigger-click`, `escape-key`, `interact-outside`, `item-select` or `script`. Each component exports its
  `OpenChangeReason` type.

  - Add an optional `reason` to `api.setOpen(open, reason)`, defaulting to `script`.

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`d6089c3`](https://github.com/chakra-ui/zag/commit/d6089c3f31a0952f7f35a0b8c08427770b43aac9) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add press, drag and release: pressing the trigger opens
  the list, and releasing over an item selects it. A quick click still only opens the list.

  - Fix Tab being trapped in the open list. Tab and Shift+Tab close it and move focus past the trigger.

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`4f28f36`](https://github.com/chakra-ui/zag/commit/4f28f36c533f12c4a9b5ec0eaad7a77dc8c5faf2) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `reason` to `onValueChange` details, such as
  `trigger-click`, `keyboard`, `drag`, `item-select` or `script`. Each component exports its `ValueChangeReason` type.
  Slider also adds it to `onValueChangeEnd`.

### Patch Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`730ea29`](https://github.com/chakra-ui/zag/commit/730ea29dd3fff5005687020bc73d9f75962e2b5c) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix focus, scroll and sync work scheduled for the next
  frame running after the component unmounts.
- Updated dependencies [[`d6089c3`](https://github.com/chakra-ui/zag/commit/d6089c3f31a0952f7f35a0b8c08427770b43aac9),
  [`a87b07c`](https://github.com/chakra-ui/zag/commit/a87b07cd7b52ffd9083cd61ea1f135b927e98109),
  [`cb8e73d`](https://github.com/chakra-ui/zag/commit/cb8e73dce228eb9eafb768e3e744fe35e9dac7f9),
  [`a80b307`](https://github.com/chakra-ui/zag/commit/a80b307d3d81c1b1ee22cd1049343dbc2f877633),
  [`4f28f36`](https://github.com/chakra-ui/zag/commit/4f28f36c533f12c4a9b5ec0eaad7a77dc8c5faf2),
  [`08ea850`](https://github.com/chakra-ui/zag/commit/08ea8502ec357db6f528c71e9f2124dcdb96ca06)]:
  - @zag-js/collection@2.0.0-next.4
  - @zag-js/dismissable@2.0.0-next.4
  - @zag-js/dom-query@2.0.0-next.4
  - @zag-js/popper@2.0.0-next.4
  - @zag-js/core@2.0.0-next.4
  - @zag-js/focus-visible@2.0.0-next.4
  - @zag-js/anatomy@2.0.0-next.4
  - @zag-js/types@2.0.0-next.4
  - @zag-js/utils@2.0.0-next.4
  - @zag-js/live-region@2.0.0-next.4

## 2.0.0-next.3

### Patch Changes

- [#3308](https://github.com/chakra-ui/zag/pull/3308)
  [`869293e`](https://github.com/chakra-ui/zag/commit/869293ec6e4994c8c9445743fdea337e44a9b8b0) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Fixed issue where `translations` was typed as
  always-defined on the machine service. `prop("translations")` now reflects that it may be `undefined`.

- [#3308](https://github.com/chakra-ui/zag/pull/3308)
  [`76af82f`](https://github.com/chakra-ui/zag/commit/76af82f18e4897c7efd20ed298e0203b36b09932) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Fixed issues with screen reader announcements.

  - Fixed issue where the region was rebuilt on every `announce()`, so screen readers missed it — VoiceOver in
    particular.
  - Fixed issue where announcements were never cleared and stayed in the accessibility tree. Added a `timeout` option
    and a `clear()` method.
  - Fixed issue where combobox and select left a stale announcement in place when nothing was highlighted.
  - Added `aria-atomic="true"` and a separate region per level, so a polite announcer cannot inherit an assertive one.

- [#3308](https://github.com/chakra-ui/zag/pull/3308)
  [`5a6c68f`](https://github.com/chakra-ui/zag/commit/5a6c68f390c2535b9da0423597e32e1a5a9eb1de) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Fixed issues with `alignItemWithTrigger` positioning.

  - Fixed issue where the popup was positioned far from its trigger on Solid, Vue and Svelte, because the re-render
    after alignment reapplied the popper's own coordinates.
  - Fixed issue where the popup grew to fill the space beneath the trigger rather than to its content, leaving an empty
    tail.
  - Fixed issue where a `max-height` on the content was ignored while the popup grew, letting it expand to the viewport.
  - Fixed issue where the popup scrolled past the end of the scroller.
  - Added `--reference-width` while aligned, so content can size itself to the trigger.

- [#3308](https://github.com/chakra-ui/zag/pull/3308)
  [`c108f47`](https://github.com/chakra-ui/zag/commit/c108f4793ae8149c8340305239289cb7c14865b9) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Don't throw in `announceHighlightedItem` when
  `translations` is omitted, so highlighting an item no longer unmounts the select.
- Updated dependencies [[`f832098`](https://github.com/chakra-ui/zag/commit/f8320988711fd54b13aef8f28c0d7038e92d3a11),
  [`76af82f`](https://github.com/chakra-ui/zag/commit/76af82f18e4897c7efd20ed298e0203b36b09932),
  [`f2f2900`](https://github.com/chakra-ui/zag/commit/f2f290078da5058947f020f17311a475abf6cbd5),
  [`5a6c68f`](https://github.com/chakra-ui/zag/commit/5a6c68f390c2535b9da0423597e32e1a5a9eb1de)]:
  - @zag-js/focus-visible@2.0.0-next.3
  - @zag-js/live-region@2.0.0-next.3
  - @zag-js/dismissable@2.0.0-next.3
  - @zag-js/popper@2.0.0-next.3
  - @zag-js/anatomy@2.0.0-next.3
  - @zag-js/core@2.0.0-next.3
  - @zag-js/types@2.0.0-next.3
  - @zag-js/collection@2.0.0-next.3
  - @zag-js/utils@2.0.0-next.3
  - @zag-js/dom-query@2.0.0-next.3

## 2.0.0-next.2

### Patch Changes

- [#3252](https://github.com/chakra-ui/zag/pull/3252)
  [`06ddeb3`](https://github.com/chakra-ui/zag/commit/06ddeb3a01fb418cdfcb583b5e7e2308cc378b05) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fixed issue where `initialFocusEl` rejected `null`,
  despite it being handled at runtime. On `dialog` and `drawer` it was listed as a prop with a default, which stripped
  `null | undefined` from its public type.
  - Fixed issue where `Portal`'s `container` rejected the `RefObject<T | null>` that React 19's `useRef<T>(null)`
    returns.
- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`06ddeb3`](https://github.com/chakra-ui/zag/commit/06ddeb3a01fb418cdfcb583b5e7e2308cc378b05),
  [`021c599`](https://github.com/chakra-ui/zag/commit/021c599ef5011efc97f2e4bacc55c0a05791d5bf),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`82692cd`](https://github.com/chakra-ui/zag/commit/82692cd7307923c9648ece5ff4532b31108cf9f8),
  [`afdeee4`](https://github.com/chakra-ui/zag/commit/afdeee4f44e8ffc8e05cb4a4e76a770e303086f7),
  [`6d57458`](https://github.com/chakra-ui/zag/commit/6d57458038a2e05a93a162948c0260d423560f17),
  [`734b5e8`](https://github.com/chakra-ui/zag/commit/734b5e8e43f03402f5c3d0c283a79d4615e4868b),
  [`e8b99d2`](https://github.com/chakra-ui/zag/commit/e8b99d2af940821a1ff34d086d5f0910c187ec4f),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb)]:
  - @zag-js/dom-query@2.0.0-next.2
  - @zag-js/dismissable@2.0.0-next.2
  - @zag-js/focus-visible@2.0.0-next.2
  - @zag-js/popper@2.0.0-next.2
  - @zag-js/core@2.0.0-next.2
  - @zag-js/types@2.0.0-next.2
  - @zag-js/utils@2.0.0-next.2
  - @zag-js/collection@2.0.0-next.2
  - @zag-js/anatomy@2.0.0-next.2
  - @zag-js/live-region@2.0.0-next.2

## 2.0.0-next.1

### Minor Changes

- [#3167](https://github.com/chakra-ui/zag/pull/3167)
  [`d2b9972`](https://github.com/chakra-ui/zag/commit/d2b9972052c5f131aacb1a8e5e4fd3f31ce15e07) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Add `get<Part>State()` getters (e.g. `getTriggerState`,
  `getContentState`, `getRootState`), extending the existing `getItemState` convention to every part with derived state.

  ```ts
  const triggerState = dialog.getTriggerState({ value: "confirm" })
  // { value: "confirm", current: true, open: true }
  ```

### Patch Changes

- [#3167](https://github.com/chakra-ui/zag/pull/3167)
  [`037af89`](https://github.com/chakra-ui/zag/commit/037af89695fa2459fe496c419cbf56ed56510d78) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Move layer stack styles and attributes into machine
  connect props so framework renders cannot overwrite them.

  **Breaking:** `trackDismissableElement` now requires `onLayerChange`. Apply the emitted snapshot's layer index,
  nesting metadata, and pointer blocking state to the registered element through your framework's render output.

- [#3167](https://github.com/chakra-ui/zag/pull/3167)
  [`8148d4d`](https://github.com/chakra-ui/zag/commit/8148d4dc44c1d3638869c2fdcf4d9e5fba14decd) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Fix positioner appearing in the top-left corner on first
  open (most visible in the Svelte adapter). The positioner now stays hidden off-screen via a CSS variable fallback in
  `transform` instead of a `positioned`-gated `opacity`. This keeps the framework-managed style static, so reactive
  re-renders no longer clobber the `--x`/`--y` variables popper sets.

  As a result, the internal `positioned` context flag is removed from positioned machines (popover, menu, select, etc.).

  Also fixes `cascade-select` positioning: it now sets the initial placement before measuring and defers the first
  placement computation (matching the other components), so it positions correctly on open — including `defaultOpen`.

- [`ffbd5b5`](https://github.com/chakra-ui/zag/commit/ffbd5b57073da108b8e49921de1ba947b5ef4a99) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fixed issue where the selected item was not scrolled into view
  when the content falls back to standard positioning (`alignItemWithTrigger` enabled but not enough space to align).

  - The list only becomes scrollable once the positioner applies its `max-height`, which lands a frame or two after the
    content mounts. The initial scroll ran before that and was silently dropped, leaving the list at the top with the
    selected item out of view.

- Updated dependencies [[`1b6233d`](https://github.com/chakra-ui/zag/commit/1b6233d09bd8f0076f2b282bd8f5a58d8c65260b),
  [`037af89`](https://github.com/chakra-ui/zag/commit/037af89695fa2459fe496c419cbf56ed56510d78),
  [`8148d4d`](https://github.com/chakra-ui/zag/commit/8148d4dc44c1d3638869c2fdcf4d9e5fba14decd)]:
  - @zag-js/collection@2.0.0-next.1
  - @zag-js/dismissable@2.0.0-next.1
  - @zag-js/popper@2.0.0-next.1
  - @zag-js/anatomy@2.0.0-next.1
  - @zag-js/core@2.0.0-next.1
  - @zag-js/types@2.0.0-next.1
  - @zag-js/utils@2.0.0-next.1
  - @zag-js/dom-query@2.0.0-next.1
  - @zag-js/focus-visible@2.0.0-next.1
  - @zag-js/live-region@2.0.0-next.1

## 2.0.0-next.0

### Major Changes

- [#3061](https://github.com/chakra-ui/zag/pull/3061)
  [`45f7c63`](https://github.com/chakra-ui/zag/commit/45f7c634575daac85662799286777419a80ced1e) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Move `role="listbox"` and related ARIA semantics from the
  `content` part to the `list` part. The `content` part now acts as a presentational wrapper (or `role="dialog"` when
  `popupType="dialog"`), allowing consumers to render headers, footers, search inputs, tabs, and other widgets inside
  the popup without polluting the listbox's accessibility tree.

  **Breaking change** — markup must wrap items in `<div {...api.getListProps()}>` inside
  `<div {...api.getContentProps()}>`:

  ```tsx
  // Before
  <div {...api.getPositionerProps()}>
    <ul {...api.getContentProps()}>
      {items.map(item => <li {...api.getItemProps({ item })}>...</li>)}
    </ul>
  </div>

  // After
  <div {...api.getPositionerProps()}>
    <div {...api.getContentProps()}>
      <div {...api.getListProps()}>
        {items.map(item => <div {...api.getItemProps({ item })}>...</div>)}
      </div>
    </div>
  </div>
  ```

  Other changes:
  - `aria-controls` on the trigger now points to the list id, not the content id.
  - The list element is the keyboard focus target. `scrollIntoView`, scroll arrows, `scrollToIndexFn`, and the
    activedescendant observer all anchor on the list.
  - New `initialFocusEl: () => HTMLElement | null` prop redirects initial focus on open (e.g., to a search input
    rendered inside content).
  - Content's keymap now skips `Home`, `End`, and `Space` when the event target is an editable element, so a search
    input inside content can type freely while arrow keys still navigate the listbox.
  - Stale `highlightedValue` is reconciled in `syncCollection` when the value is no longer in the collection (e.g.,
    after filtering).
  - Live region announcements (mirrors combobox) — assertive announcement of the highlighted option label, gated on
    Apple platforms when the list is focused and always when focus is elsewhere (search input, composed widgets).
  - Scroll arrows now render inside content (siblings of list) instead of the positioner.
  - Replaced `composite` with `popupType: "listbox" | "dialog"` (default `"listbox"`). `popupType="dialog"` makes
    `content` carry `role="dialog"` and `aria-haspopup="dialog"` on the trigger; the `list` always carries
    `role="listbox"` regardless. Migrate `composite: false` → `popupType: "dialog"`.

## 1.49.1

### Patch Changes

- [`e789ae7`](https://github.com/chakra-ui/zag/commit/e789ae70709e2bda004d3eafa4cadb0707e287a9) Thanks
  [@yucheng-du](https://github.com/yucheng-du)! - - Fix clicking the label opening the hidden native picker in Chrome.
- Updated dependencies [[`76a6c81`](https://github.com/chakra-ui/zag/commit/76a6c8142cfc85c26b4cd0d5c32df35f419b8ae6)]:
  - @zag-js/dismissable@1.49.1
  - @zag-js/anatomy@1.49.1
  - @zag-js/core@1.49.1
  - @zag-js/types@1.49.1
  - @zag-js/collection@1.49.1
  - @zag-js/utils@1.49.1
  - @zag-js/dom-query@1.49.1
  - @zag-js/focus-visible@1.49.1
  - @zag-js/popper@1.49.1

## 1.49.0

### Patch Changes

- [`4983a05`](https://github.com/chakra-ui/zag/commit/4983a05cc745e31ce6687d75338809d690b7987a) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix `aria-labelledby` pointing to a missing element when the
  label part isn't rendered.
- Updated dependencies [[`23e2c35`](https://github.com/chakra-ui/zag/commit/23e2c35b773702c0209e09f14db1280286c97826),
  [`e9254a1`](https://github.com/chakra-ui/zag/commit/e9254a1b7d0f86b95b33c25c1488abd5f36b477c)]:
  - @zag-js/dom-query@1.49.0
  - @zag-js/types@1.49.0
  - @zag-js/core@1.49.0
  - @zag-js/dismissable@1.49.0
  - @zag-js/focus-visible@1.49.0
  - @zag-js/popper@1.49.0
  - @zag-js/anatomy@1.49.0
  - @zag-js/collection@1.49.0
  - @zag-js/utils@1.49.0

## 1.48.0

### Patch Changes

- [#3574](https://github.com/chakra-ui/zag/pull/3574)
  [`05ec7e2`](https://github.com/chakra-ui/zag/commit/05ec7e2329ccfcf4583c96e6daec05e79b37371b) Thanks
  [@lord-0011](https://github.com/lord-0011)! - - Fix the page scrolling when the highlighted item is scrolled into
  view.
- Updated dependencies [[`fbd42d3`](https://github.com/chakra-ui/zag/commit/fbd42d37fd2d0b6f8fe5031451e1dc02615b93eb),
  [`fbd42d3`](https://github.com/chakra-ui/zag/commit/fbd42d37fd2d0b6f8fe5031451e1dc02615b93eb),
  [`3a7857a`](https://github.com/chakra-ui/zag/commit/3a7857a9581187f84708594ceb1d75769b2cc20e),
  [`10b5bad`](https://github.com/chakra-ui/zag/commit/10b5bad00ee09c1cdc93dd9c1a7633eb88082690)]:
  - @zag-js/dismissable@1.48.0
  - @zag-js/dom-query@1.48.0
  - @zag-js/collection@1.48.0
  - @zag-js/utils@1.48.0
  - @zag-js/core@1.48.0
  - @zag-js/focus-visible@1.48.0
  - @zag-js/popper@1.48.0
  - @zag-js/anatomy@1.48.0
  - @zag-js/types@1.48.0

## 1.47.0

### Patch Changes

- [#3531](https://github.com/chakra-ui/zag/pull/3531)
  [`cfdcfb7`](https://github.com/chakra-ui/zag/commit/cfdcfb7a1fc03b7de458f2282532948903455f35) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix a pending scroll to the highlighted item running after the
  select closes.
  - Fix the trigger missing its focus ring in Firefox after closing with Escape.
  - Fix Escape not closing the content right after it opens.
- Updated dependencies [[`d597306`](https://github.com/chakra-ui/zag/commit/d5973062d830ea2128c27f5eb1807f5807e076e8),
  [`94fbd51`](https://github.com/chakra-ui/zag/commit/94fbd51c20586f78c5df2db4811bb252ba099bf1),
  [`81992a5`](https://github.com/chakra-ui/zag/commit/81992a56b8600c0b2403e486059a41d66bad4ea4),
  [`b8c35b6`](https://github.com/chakra-ui/zag/commit/b8c35b69b03bf094fe99fe2df67abbaa72dabcbb)]:
  - @zag-js/dismissable@1.47.0
  - @zag-js/dom-query@1.47.0
  - @zag-js/focus-visible@1.47.0
  - @zag-js/popper@1.47.0
  - @zag-js/core@1.47.0
  - @zag-js/anatomy@1.47.0
  - @zag-js/types@1.47.0
  - @zag-js/collection@1.47.0
  - @zag-js/utils@1.47.0

## 1.46.0

### Patch Changes

- [#3426](https://github.com/chakra-ui/zag/pull/3426)
  [`656f677`](https://github.com/chakra-ui/zag/commit/656f6770c719f447427f583ca924f954a6e47d93) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix nested popups rendering behind their parent layer when using
  `--layer-index` with `lazyMount` or `unmountOnExit`. Keep the positioner's z-index synchronized with its dismissable
  layer and preserve it during exit animations.
- Updated dependencies [[`0afddfa`](https://github.com/chakra-ui/zag/commit/0afddfae6e4f9fea790d4321bf2d0bb37160f4a1),
  [`656f677`](https://github.com/chakra-ui/zag/commit/656f6770c719f447427f583ca924f954a6e47d93)]:
  - @zag-js/focus-visible@1.46.0
  - @zag-js/dismissable@1.46.0
  - @zag-js/anatomy@1.46.0
  - @zag-js/core@1.46.0
  - @zag-js/types@1.46.0
  - @zag-js/collection@1.46.0
  - @zag-js/utils@1.46.0
  - @zag-js/dom-query@1.46.0
  - @zag-js/popper@1.46.0

## 1.45.0

### Patch Changes

- [`cfb5874`](https://github.com/chakra-ui/zag/commit/cfb5874ed6b1b3128f308ba47aa445d13fe5c631) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fixed issue where there was no way to open a dialog without moving
  focus.

  - `initialFocusEl` can now return `false` to skip moving focus. Returning `null` uses the default.
  - Fixed issue where the popover's `autoFocus={false}` was ignored for modal popovers.

  ```jsx
  const service = useMachine(dialog.machine, {
    initialFocusEl: () => false,
  })
  ```

- Updated dependencies [[`8a204a3`](https://github.com/chakra-ui/zag/commit/8a204a33f1e7074ea5aab394bd4682745e7125ed),
  [`cfb5874`](https://github.com/chakra-ui/zag/commit/cfb5874ed6b1b3128f308ba47aa445d13fe5c631),
  [`a125167`](https://github.com/chakra-ui/zag/commit/a1251671fcee3e2d3f61ec7cb661dff7cc8ba51c),
  [`9a21994`](https://github.com/chakra-ui/zag/commit/9a21994abaa44bfec4e3afbe942da6bf6eddba68),
  [`647e225`](https://github.com/chakra-ui/zag/commit/647e225e087f3646a1dffdb02594ca6a11548641),
  [`6688282`](https://github.com/chakra-ui/zag/commit/668828229eb47730be2a9da78956ff3fd01317fb)]:
  - @zag-js/focus-visible@1.45.0
  - @zag-js/dom-query@1.45.0
  - @zag-js/utils@1.45.0
  - @zag-js/collection@1.45.0
  - @zag-js/core@1.45.0
  - @zag-js/popper@1.45.0
  - @zag-js/dismissable@1.45.0
  - @zag-js/anatomy@1.45.0
  - @zag-js/types@1.45.0

## 1.44.0

### Patch Changes

- [`06be915`](https://github.com/chakra-ui/zag/commit/06be9152837570cfed4037985fb285e30ffef2c5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `api.setOpen` ignoring a second call made in the same tick.
  `setOpen(true)` immediately followed by `setOpen(false)` left the component open instead of closed, and only worked if
  you awaited a microtask between the two calls.

  The last call in a tick now wins, and calling `setOpen` repeatedly with the same value still invokes `onOpenChange`
  once. Drawer's `api.setSnapPoint` had the same problem and behaves the same way now.

- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`de9aeaa`](https://github.com/chakra-ui/zag/commit/de9aeaaf89ab8a6cc8e693fb068870a6f3d55205),
  [`82692cd`](https://github.com/chakra-ui/zag/commit/82692cd7307923c9648ece5ff4532b31108cf9f8),
  [`06be915`](https://github.com/chakra-ui/zag/commit/06be9152837570cfed4037985fb285e30ffef2c5)]:
  - @zag-js/dom-query@1.44.0
  - @zag-js/dismissable@1.44.0
  - @zag-js/focus-visible@1.44.0
  - @zag-js/core@1.44.0
  - @zag-js/popper@1.44.0
  - @zag-js/anatomy@1.44.0
  - @zag-js/types@1.44.0
  - @zag-js/collection@1.44.0
  - @zag-js/utils@1.44.0

## 1.43.3

### Patch Changes

- [`49ef963`](https://github.com/chakra-ui/zag/commit/49ef96354bb412690feacdb7ce7ba0a001b15c13) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Write optional properties as explicit `?: T | undefined` instead
  of wrapping them in `Partial` from `@zag-js/types`.

  That export shadowed the built-in `Partial`, which changed what `Partial<T>` meant in every file importing it and
  broke `@vue/compiler-sfc` on `interface X extends Partial<Y>`. Types like `IntlTranslations` and `ElementIds` are now
  plain interfaces. Passing a single translation key still works.

- Updated dependencies [[`49ef963`](https://github.com/chakra-ui/zag/commit/49ef96354bb412690feacdb7ce7ba0a001b15c13)]:
  - @zag-js/types@1.43.3
  - @zag-js/dom-query@1.43.3
  - @zag-js/core@1.43.3
  - @zag-js/dismissable@1.43.3
  - @zag-js/focus-visible@1.43.3
  - @zag-js/popper@1.43.3
  - @zag-js/anatomy@1.43.3
  - @zag-js/collection@1.43.3
  - @zag-js/utils@1.43.3

## 1.43.2

### Patch Changes

- Updated dependencies [[`3d019ee`](https://github.com/chakra-ui/zag/commit/3d019eede4ddd578be08f4d097e063b50481224f)]:
  - @zag-js/types@1.43.2
  - @zag-js/utils@1.43.2
  - @zag-js/dom-query@1.43.2
  - @zag-js/core@1.43.2
  - @zag-js/collection@1.43.2
  - @zag-js/dismissable@1.43.2
  - @zag-js/popper@1.43.2
  - @zag-js/focus-visible@1.43.2
  - @zag-js/anatomy@1.43.2

## 1.43.1

### Patch Changes

- [`96f21cd`](https://github.com/chakra-ui/zag/commit/96f21cd0d1fe556ff3b8e3f2b7d4a564054162eb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix keyboard navigation clearing or moving the highlighted item
  while the mouse rests over scrollable content. Scrolling the item into view moved the content under the cursor, and
  the resulting `pointerleave` (or `pointermove` in Safari) was treated as a real hover.

  Fix the interaction modality being reported as `pointer` when content scrolls under a resting cursor. Safari emits
  move events at an unchanged position in that case.

- Updated dependencies [[`c42b1d9`](https://github.com/chakra-ui/zag/commit/c42b1d99f22207f9d1958b58a073e79025a0ca21),
  [`9a9381d`](https://github.com/chakra-ui/zag/commit/9a9381d2dff80116623cb408a45f6622d04766b6),
  [`96f21cd`](https://github.com/chakra-ui/zag/commit/96f21cd0d1fe556ff3b8e3f2b7d4a564054162eb),
  [`11926f0`](https://github.com/chakra-ui/zag/commit/11926f0724f1be2ff26df18c1d498fd8742f3b00)]:
  - @zag-js/core@1.43.1
  - @zag-js/dom-query@1.43.1
  - @zag-js/dismissable@1.43.1
  - @zag-js/focus-visible@1.43.1
  - @zag-js/popper@1.43.1
  - @zag-js/anatomy@1.43.1
  - @zag-js/types@1.43.1
  - @zag-js/collection@1.43.1
  - @zag-js/utils@1.43.1

## 1.43.0

### Patch Changes

- Updated dependencies [[`0d23ef3`](https://github.com/chakra-ui/zag/commit/0d23ef3b607dc0954de9158db30d18ad236c80d2),
  [`5b2117e`](https://github.com/chakra-ui/zag/commit/5b2117e2cc10555768e668cf614b7e3599c87901),
  [`4e06700`](https://github.com/chakra-ui/zag/commit/4e067000907a18d0c77295bf29acf59ff424ca71),
  [`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04)]:
  - @zag-js/dom-query@1.43.0
  - @zag-js/popper@1.43.0
  - @zag-js/core@1.43.0
  - @zag-js/dismissable@1.43.0
  - @zag-js/focus-visible@1.43.0
  - @zag-js/anatomy@1.43.0
  - @zag-js/types@1.43.0
  - @zag-js/collection@1.43.0
  - @zag-js/utils@1.43.0

## 1.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.42.0
  - @zag-js/core@1.42.0
  - @zag-js/types@1.42.0
  - @zag-js/collection@1.42.0
  - @zag-js/utils@1.42.0
  - @zag-js/dismissable@1.42.0
  - @zag-js/dom-query@1.42.0
  - @zag-js/focus-visible@1.42.0
  - @zag-js/popper@1.42.0

## 1.41.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.41.2
  - @zag-js/core@1.41.2
  - @zag-js/types@1.41.2
  - @zag-js/collection@1.41.2
  - @zag-js/utils@1.41.2
  - @zag-js/dismissable@1.41.2
  - @zag-js/dom-query@1.41.2
  - @zag-js/focus-visible@1.41.2
  - @zag-js/popper@1.41.2

## 1.41.1

### Patch Changes

- Updated dependencies [[`b39524c`](https://github.com/chakra-ui/zag/commit/b39524c181ca435e304a02f146a121d0184baf1f)]:
  - @zag-js/dismissable@1.41.1
  - @zag-js/anatomy@1.41.1
  - @zag-js/core@1.41.1
  - @zag-js/types@1.41.1
  - @zag-js/collection@1.41.1
  - @zag-js/utils@1.41.1
  - @zag-js/dom-query@1.41.1
  - @zag-js/focus-visible@1.41.1
  - @zag-js/popper@1.41.1

## 1.41.0

### Patch Changes

- [#3130](https://github.com/chakra-ui/zag/pull/3130)
  [`005e8fa`](https://github.com/chakra-ui/zag/commit/005e8fafdcb1226fd2a3a07617a47cc76c2d823f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `data-side` to placement-aware parts based on the current
  placement.

- Updated dependencies [[`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`027d513`](https://github.com/chakra-ui/zag/commit/027d5139da08fe0bf628c40e31dd488f1dde17d1),
  [`352f21e`](https://github.com/chakra-ui/zag/commit/352f21e170334a3fb50c2d9252ed45d1540ddd71),
  [`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`0973473`](https://github.com/chakra-ui/zag/commit/09734734e78624f13b1a2d0fcf56c94a3b3ed6a7),
  [`020d79d`](https://github.com/chakra-ui/zag/commit/020d79d057438ba841c9fe1a88504938c23efe73),
  [`84b9e2b`](https://github.com/chakra-ui/zag/commit/84b9e2bdcbdc4e9404da94f13a663e5ff492be28)]:
  - @zag-js/core@1.41.0
  - @zag-js/dismissable@1.41.0
  - @zag-js/dom-query@1.41.0
  - @zag-js/popper@1.41.0
  - @zag-js/focus-visible@1.41.0
  - @zag-js/anatomy@1.41.0
  - @zag-js/types@1.41.0
  - @zag-js/collection@1.41.0
  - @zag-js/utils@1.41.0

## 1.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.40.0
  - @zag-js/core@1.40.0
  - @zag-js/types@1.40.0
  - @zag-js/collection@1.40.0
  - @zag-js/utils@1.40.0
  - @zag-js/dismissable@1.40.0
  - @zag-js/dom-query@1.40.0
  - @zag-js/focus-visible@1.40.0
  - @zag-js/popper@1.40.0

## 1.39.1

### Patch Changes

- Updated dependencies [[`44367ff`](https://github.com/chakra-ui/zag/commit/44367ffcf11d76953cae1eb4be5ebbaaf9439b82)]:
  - @zag-js/popper@1.39.1
  - @zag-js/anatomy@1.39.1
  - @zag-js/core@1.39.1
  - @zag-js/types@1.39.1
  - @zag-js/collection@1.39.1
  - @zag-js/utils@1.39.1
  - @zag-js/dismissable@1.39.1
  - @zag-js/dom-query@1.39.1
  - @zag-js/focus-visible@1.39.1

## 1.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.39.0
  - @zag-js/core@1.39.0
  - @zag-js/types@1.39.0
  - @zag-js/collection@1.39.0
  - @zag-js/utils@1.39.0
  - @zag-js/dismissable@1.39.0
  - @zag-js/dom-query@1.39.0
  - @zag-js/focus-visible@1.39.0
  - @zag-js/popper@1.39.0

## 1.38.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.38.2
  - @zag-js/core@1.38.2
  - @zag-js/types@1.38.2
  - @zag-js/collection@1.38.2
  - @zag-js/utils@1.38.2
  - @zag-js/dismissable@1.38.2
  - @zag-js/dom-query@1.38.2
  - @zag-js/focus-visible@1.38.2
  - @zag-js/popper@1.38.2

## 1.38.1

### Patch Changes

- Updated dependencies [[`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6),
  [`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6)]:
  - @zag-js/core@1.38.1
  - @zag-js/popper@1.38.1
  - @zag-js/anatomy@1.38.1
  - @zag-js/types@1.38.1
  - @zag-js/collection@1.38.1
  - @zag-js/utils@1.38.1
  - @zag-js/dismissable@1.38.1
  - @zag-js/dom-query@1.38.1
  - @zag-js/focus-visible@1.38.1

## 1.38.0

### Patch Changes

- Updated dependencies [[`4a395ad`](https://github.com/chakra-ui/zag/commit/4a395adb51b4ef1516acc7d5b03f78fa5130267c)]:
  - @zag-js/dom-query@1.38.0
  - @zag-js/core@1.38.0
  - @zag-js/dismissable@1.38.0
  - @zag-js/focus-visible@1.38.0
  - @zag-js/popper@1.38.0
  - @zag-js/anatomy@1.38.0
  - @zag-js/types@1.38.0
  - @zag-js/collection@1.38.0
  - @zag-js/utils@1.38.0

## 1.37.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.37.0
  - @zag-js/core@1.37.0
  - @zag-js/types@1.37.0
  - @zag-js/collection@1.37.0
  - @zag-js/utils@1.37.0
  - @zag-js/dismissable@1.37.0
  - @zag-js/dom-query@1.37.0
  - @zag-js/focus-visible@1.37.0
  - @zag-js/popper@1.37.0

## 1.36.0

### Patch Changes

- [`e167d02`](https://github.com/chakra-ui/zag/commit/e167d026029d4b5ab9524bf889c9fd94d7f47d27) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `translations` prop for localization of hardcoded
  accessibility labels in clipboard, navigation-menu, popover, select, timer, toast, and tree-view machines (fixes
  #3004)
- Updated dependencies [[`7edfd5e`](https://github.com/chakra-ui/zag/commit/7edfd5e6ffa0bddde524c9bd43aa157f3fb76b72)]:
  - @zag-js/dom-query@1.36.0
  - @zag-js/core@1.36.0
  - @zag-js/dismissable@1.36.0
  - @zag-js/focus-visible@1.36.0
  - @zag-js/popper@1.36.0
  - @zag-js/anatomy@1.36.0
  - @zag-js/types@1.36.0
  - @zag-js/collection@1.36.0
  - @zag-js/utils@1.36.0

## 1.35.3

### Patch Changes

- [`a3932f8`](https://github.com/chakra-ui/zag/commit/a3932f8232dd2634a1707d3cbc47199880690d1c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve controlled-mode synchronization and keep callback/item
  resolution behavior consistent across filtered collections.
- Updated dependencies []:
  - @zag-js/anatomy@1.35.3
  - @zag-js/core@1.35.3
  - @zag-js/types@1.35.3
  - @zag-js/collection@1.35.3
  - @zag-js/utils@1.35.3
  - @zag-js/dismissable@1.35.3
  - @zag-js/dom-query@1.35.3
  - @zag-js/focus-visible@1.35.3
  - @zag-js/popper@1.35.3

## 1.35.2

### Patch Changes

- Updated dependencies [[`01840ee`](https://github.com/chakra-ui/zag/commit/01840ee6f9672bedc784a2c434b84e8741e2dc25)]:
  - @zag-js/utils@1.35.2
  - @zag-js/core@1.35.2
  - @zag-js/collection@1.35.2
  - @zag-js/dismissable@1.35.2
  - @zag-js/popper@1.35.2
  - @zag-js/anatomy@1.35.2
  - @zag-js/types@1.35.2
  - @zag-js/dom-query@1.35.2
  - @zag-js/focus-visible@1.35.2

## 1.35.1

### Patch Changes

- Updated dependencies [[`2ab725f`](https://github.com/chakra-ui/zag/commit/2ab725f6cb4631dc8d790a3da53f8fb7713e7ec1)]:
  - @zag-js/core@1.35.1
  - @zag-js/anatomy@1.35.1
  - @zag-js/types@1.35.1
  - @zag-js/collection@1.35.1
  - @zag-js/utils@1.35.1
  - @zag-js/dismissable@1.35.1
  - @zag-js/dom-query@1.35.1
  - @zag-js/focus-visible@1.35.1
  - @zag-js/popper@1.35.1

## 1.35.0

### Patch Changes

- Updated dependencies [[`b0149ce`](https://github.com/chakra-ui/zag/commit/b0149cea73d2d975d0920d1a69561b6a85c9baa0)]:
  - @zag-js/core@1.35.0
  - @zag-js/anatomy@1.35.0
  - @zag-js/types@1.35.0
  - @zag-js/collection@1.35.0
  - @zag-js/utils@1.35.0
  - @zag-js/dismissable@1.35.0
  - @zag-js/dom-query@1.35.0
  - @zag-js/focus-visible@1.35.0
  - @zag-js/popper@1.35.0

## 1.34.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.34.1
  - @zag-js/core@1.34.1
  - @zag-js/types@1.34.1
  - @zag-js/collection@1.34.1
  - @zag-js/utils@1.34.1
  - @zag-js/dismissable@1.34.1
  - @zag-js/dom-query@1.34.1
  - @zag-js/focus-visible@1.34.1
  - @zag-js/popper@1.34.1

## 1.34.0

### Patch Changes

- [`11c3a5c`](https://github.com/chakra-ui/zag/commit/11c3a5c6786ba5bc1766b7e4c82fe3eb71165f5d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Added `autoComplete` prop for browser autofill hints (e.g.
  "address-level1" for state fields)
  - Fix issue where autofill does not update value when the hidden select value changes
- Updated dependencies [[`a20094f`](https://github.com/chakra-ui/zag/commit/a20094f6816a8a7899c82f7c866c632bb922b53c)]:
  - @zag-js/popper@1.34.0
  - @zag-js/anatomy@1.34.0
  - @zag-js/core@1.34.0
  - @zag-js/types@1.34.0
  - @zag-js/collection@1.34.0
  - @zag-js/utils@1.34.0
  - @zag-js/dismissable@1.34.0
  - @zag-js/dom-query@1.34.0
  - @zag-js/focus-visible@1.34.0

## 1.33.1

### Patch Changes

- Updated dependencies [[`9817e4c`](https://github.com/chakra-ui/zag/commit/9817e4cb3b18d93408b95e7c827d35801b01a267)]:
  - @zag-js/dismissable@1.33.1
  - @zag-js/anatomy@1.33.1
  - @zag-js/core@1.33.1
  - @zag-js/types@1.33.1
  - @zag-js/collection@1.33.1
  - @zag-js/utils@1.33.1
  - @zag-js/dom-query@1.33.1
  - @zag-js/popper@1.33.1

## 1.33.0

### Patch Changes

- Updated dependencies [[`a908644`](https://github.com/chakra-ui/zag/commit/a9086445116a272c7ac7b761fec3873c43c41a96)]:
  - @zag-js/collection@1.33.0
  - @zag-js/anatomy@1.33.0
  - @zag-js/core@1.33.0
  - @zag-js/types@1.33.0
  - @zag-js/utils@1.33.0
  - @zag-js/dismissable@1.33.0
  - @zag-js/dom-query@1.33.0
  - @zag-js/popper@1.33.0

## 1.32.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.32.0
  - @zag-js/core@1.32.0
  - @zag-js/types@1.32.0
  - @zag-js/collection@1.32.0
  - @zag-js/utils@1.32.0
  - @zag-js/dismissable@1.32.0
  - @zag-js/dom-query@1.32.0
  - @zag-js/popper@1.32.0

## 1.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.31.1
  - @zag-js/core@1.31.1
  - @zag-js/types@1.31.1
  - @zag-js/collection@1.31.1
  - @zag-js/utils@1.31.1
  - @zag-js/dismissable@1.31.1
  - @zag-js/dom-query@1.31.1
  - @zag-js/popper@1.31.1

## 1.31.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.31.0
  - @zag-js/core@1.31.0
  - @zag-js/types@1.31.0
  - @zag-js/collection@1.31.0
  - @zag-js/utils@1.31.0
  - @zag-js/dismissable@1.31.0
  - @zag-js/dom-query@1.31.0
  - @zag-js/popper@1.31.0

## 1.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.30.0
  - @zag-js/core@1.30.0
  - @zag-js/types@1.30.0
  - @zag-js/collection@1.30.0
  - @zag-js/utils@1.30.0
  - @zag-js/dismissable@1.30.0
  - @zag-js/dom-query@1.30.0
  - @zag-js/popper@1.30.0

## 1.29.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.29.1
  - @zag-js/core@1.29.1
  - @zag-js/types@1.29.1
  - @zag-js/collection@1.29.1
  - @zag-js/utils@1.29.1
  - @zag-js/dismissable@1.29.1
  - @zag-js/dom-query@1.29.1
  - @zag-js/popper@1.29.1

## 1.29.0

### Patch Changes

- [`2190620`](https://github.com/chakra-ui/zag/commit/2190620fa1ae9da11256ed5145a4f15979a947e6) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `value` to `OpenChangeDetails` for combobox, select,
  color-picker, and date-picker components.

- Updated dependencies []:
  - @zag-js/anatomy@1.29.0
  - @zag-js/core@1.29.0
  - @zag-js/types@1.29.0
  - @zag-js/collection@1.29.0
  - @zag-js/utils@1.29.0
  - @zag-js/dismissable@1.29.0
  - @zag-js/dom-query@1.29.0
  - @zag-js/popper@1.29.0

## 1.28.0

### Patch Changes

- Updated dependencies [[`c59e4f5`](https://github.com/chakra-ui/zag/commit/c59e4f5b9bc43de85649d4de95e8bf270c16acab),
  [`c656df8`](https://github.com/chakra-ui/zag/commit/c656df8846733f7b6241d152d76b515a95d6841a)]:
  - @zag-js/dom-query@1.28.0
  - @zag-js/core@1.28.0
  - @zag-js/dismissable@1.28.0
  - @zag-js/popper@1.28.0
  - @zag-js/anatomy@1.28.0
  - @zag-js/types@1.28.0
  - @zag-js/collection@1.28.0
  - @zag-js/utils@1.28.0

## 1.27.1

### Patch Changes

- [#2822](https://github.com/chakra-ui/zag/pull/2822)
  [`a372b95`](https://github.com/chakra-ui/zag/commit/a372b955911f78632665c7df86365414f64ac1f0) Thanks
  [@nelsonlaidev](https://github.com/nelsonlaidev)! - Export missing types

- Updated dependencies []:
  - @zag-js/anatomy@1.27.1
  - @zag-js/core@1.27.1
  - @zag-js/types@1.27.1
  - @zag-js/collection@1.27.1
  - @zag-js/utils@1.27.1
  - @zag-js/dismissable@1.27.1
  - @zag-js/dom-query@1.27.1
  - @zag-js/popper@1.27.1

## 1.27.0

### Patch Changes

- Updated dependencies [[`cf6fb09`](https://github.com/chakra-ui/zag/commit/cf6fb0956aeacc236531ee90de9169a39cdde3a5),
  [`920e727`](https://github.com/chakra-ui/zag/commit/920e727f73940aed3c6d2b886c64200a4a5702d0)]:
  - @zag-js/dom-query@1.27.0
  - @zag-js/utils@1.27.0
  - @zag-js/core@1.27.0
  - @zag-js/dismissable@1.27.0
  - @zag-js/popper@1.27.0
  - @zag-js/collection@1.27.0
  - @zag-js/anatomy@1.27.0
  - @zag-js/types@1.27.0

## 1.26.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.5
  - @zag-js/core@1.26.5
  - @zag-js/types@1.26.5
  - @zag-js/collection@1.26.5
  - @zag-js/utils@1.26.5
  - @zag-js/dismissable@1.26.5
  - @zag-js/dom-query@1.26.5
  - @zag-js/popper@1.26.5

## 1.26.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.4
  - @zag-js/core@1.26.4
  - @zag-js/types@1.26.4
  - @zag-js/collection@1.26.4
  - @zag-js/utils@1.26.4
  - @zag-js/dismissable@1.26.4
  - @zag-js/dom-query@1.26.4
  - @zag-js/popper@1.26.4

## 1.26.3

### Patch Changes

- [#2787](https://github.com/chakra-ui/zag/pull/2787)
  [`a52c5a1`](https://github.com/chakra-ui/zag/commit/a52c5a132794958c1c62fe459c5942b30b131191) Thanks
  [@Hagendorn](https://github.com/Hagendorn)! - Fix accessibility violation where the required state was not set
  correctly to on the trigger.

- Updated dependencies []:
  - @zag-js/anatomy@1.26.3
  - @zag-js/core@1.26.3
  - @zag-js/types@1.26.3
  - @zag-js/collection@1.26.3
  - @zag-js/utils@1.26.3
  - @zag-js/dismissable@1.26.3
  - @zag-js/dom-query@1.26.3
  - @zag-js/popper@1.26.3

## 1.26.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.2
  - @zag-js/core@1.26.2
  - @zag-js/types@1.26.2
  - @zag-js/collection@1.26.2
  - @zag-js/utils@1.26.2
  - @zag-js/dismissable@1.26.2
  - @zag-js/dom-query@1.26.2
  - @zag-js/popper@1.26.2

## 1.26.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.1
  - @zag-js/core@1.26.1
  - @zag-js/types@1.26.1
  - @zag-js/collection@1.26.1
  - @zag-js/utils@1.26.1
  - @zag-js/dismissable@1.26.1
  - @zag-js/dom-query@1.26.1
  - @zag-js/popper@1.26.1

## 1.26.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.0
  - @zag-js/core@1.26.0
  - @zag-js/types@1.26.0
  - @zag-js/collection@1.26.0
  - @zag-js/utils@1.26.0
  - @zag-js/dismissable@1.26.0
  - @zag-js/dom-query@1.26.0
  - @zag-js/popper@1.26.0

## 1.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.25.0
  - @zag-js/core@1.25.0
  - @zag-js/types@1.25.0
  - @zag-js/collection@1.25.0
  - @zag-js/utils@1.25.0
  - @zag-js/dismissable@1.25.0
  - @zag-js/dom-query@1.25.0
  - @zag-js/popper@1.25.0

## 1.24.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.24.2
  - @zag-js/core@1.24.2
  - @zag-js/types@1.24.2
  - @zag-js/collection@1.24.2
  - @zag-js/utils@1.24.2
  - @zag-js/dismissable@1.24.2
  - @zag-js/dom-query@1.24.2
  - @zag-js/popper@1.24.2

## 1.24.1

### Patch Changes

- Updated dependencies [[`ab0d4f7`](https://github.com/chakra-ui/zag/commit/ab0d4f73d6ca0571cb09ebad5bf724fe81e94ef8)]:
  - @zag-js/core@1.24.1
  - @zag-js/anatomy@1.24.1
  - @zag-js/types@1.24.1
  - @zag-js/collection@1.24.1
  - @zag-js/utils@1.24.1
  - @zag-js/dismissable@1.24.1
  - @zag-js/dom-query@1.24.1
  - @zag-js/popper@1.24.1

## 1.24.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.24.0
  - @zag-js/core@1.24.0
  - @zag-js/types@1.24.0
  - @zag-js/collection@1.24.0
  - @zag-js/utils@1.24.0
  - @zag-js/dismissable@1.24.0
  - @zag-js/dom-query@1.24.0
  - @zag-js/popper@1.24.0

## 1.23.0

### Minor Changes

- [`352c638`](https://github.com/chakra-ui/zag/commit/352c638b9d2bc9f603f3323a4bb18a87ae3fd9ab) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for layer types in dismissable layer stack. Layers can
  now be categorized as `dialog`, `popover`, `menu`, or `listbox`. This enables:
  - `data-nested` attribute on nested layers of the same type
  - `data-has-nested` attribute on parent layers with nested children of the same type
  - `--nested-layer-count` CSS variable indicating the number of nested layers of the same type

### Patch Changes

- [#2673](https://github.com/chakra-ui/zag/pull/2673)
  [`a493193`](https://github.com/chakra-ui/zag/commit/a493193dd55524e14800bfc449ca137be7f633aa) Thanks
  [@julienbenac](https://github.com/julienbenac)! - Add `data-required` to label parts

- Updated dependencies [[`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a),
  [`352c638`](https://github.com/chakra-ui/zag/commit/352c638b9d2bc9f603f3323a4bb18a87ae3fd9ab),
  [`47011ad`](https://github.com/chakra-ui/zag/commit/47011add7c99572aaa162846cf01781ea42d35ac),
  [`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a),
  [`50391e1`](https://github.com/chakra-ui/zag/commit/50391e11eb7f9af1f23f44661a8bc522c591175c)]:
  - @zag-js/dom-query@1.23.0
  - @zag-js/dismissable@1.23.0
  - @zag-js/core@1.23.0
  - @zag-js/popper@1.23.0
  - @zag-js/anatomy@1.23.0
  - @zag-js/types@1.23.0
  - @zag-js/collection@1.23.0
  - @zag-js/utils@1.23.0

## 1.22.1

### Patch Changes

- Updated dependencies [[`4790d22`](https://github.com/chakra-ui/zag/commit/4790d22ee49c02daafad02aa4f5beb5fcdd507f7)]:
  - @zag-js/collection@1.22.1
  - @zag-js/anatomy@1.22.1
  - @zag-js/core@1.22.1
  - @zag-js/types@1.22.1
  - @zag-js/utils@1.22.1
  - @zag-js/dismissable@1.22.1
  - @zag-js/dom-query@1.22.1
  - @zag-js/popper@1.22.1

## 1.22.0

### Patch Changes

- Updated dependencies [[`c1f9b45`](https://github.com/chakra-ui/zag/commit/c1f9b45cf71308b1376fc70d0c5b785fd0a8e275)]:
  - @zag-js/dismissable@1.22.0
  - @zag-js/anatomy@1.22.0
  - @zag-js/core@1.22.0
  - @zag-js/types@1.22.0
  - @zag-js/collection@1.22.0
  - @zag-js/utils@1.22.0
  - @zag-js/dom-query@1.22.0
  - @zag-js/popper@1.22.0

## 1.21.9

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.9
  - @zag-js/core@1.21.9
  - @zag-js/types@1.21.9
  - @zag-js/collection@1.21.9
  - @zag-js/utils@1.21.9
  - @zag-js/dismissable@1.21.9
  - @zag-js/dom-query@1.21.9
  - @zag-js/popper@1.21.9

## 1.21.8

### Patch Changes

- [`d4d276e`](https://github.com/chakra-ui/zag/commit/d4d276eb2a4f8fd662abd8d1791a05c4307810e8) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - **Listbox, Select, Combobox:** Add required `getElement` to
  `scrollToIndexFn` details and pass the element getter when scrolling to the highlighted index and on initial
  scroll-to-top.
  - **Listbox:** Track collection changes and clear `highlightedValue` if the item is no longer in the collection.

- Updated dependencies [[`dd1519a`](https://github.com/chakra-ui/zag/commit/dd1519a668f315e2feab7aed51007f3380880229)]:
  - @zag-js/dom-query@1.21.8
  - @zag-js/core@1.21.8
  - @zag-js/dismissable@1.21.8
  - @zag-js/popper@1.21.8
  - @zag-js/anatomy@1.21.8
  - @zag-js/types@1.21.8
  - @zag-js/collection@1.21.8
  - @zag-js/utils@1.21.8

## 1.21.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.7
  - @zag-js/core@1.21.7
  - @zag-js/types@1.21.7
  - @zag-js/collection@1.21.7
  - @zag-js/utils@1.21.7
  - @zag-js/dismissable@1.21.7
  - @zag-js/dom-query@1.21.7
  - @zag-js/popper@1.21.7

## 1.21.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.6
  - @zag-js/core@1.21.6
  - @zag-js/types@1.21.6
  - @zag-js/collection@1.21.6
  - @zag-js/utils@1.21.6
  - @zag-js/dismissable@1.21.6
  - @zag-js/dom-query@1.21.6
  - @zag-js/popper@1.21.6

## 1.21.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.5
  - @zag-js/core@1.21.5
  - @zag-js/types@1.21.5
  - @zag-js/collection@1.21.5
  - @zag-js/utils@1.21.5
  - @zag-js/dismissable@1.21.5
  - @zag-js/dom-query@1.21.5
  - @zag-js/popper@1.21.5

## 1.21.4

### Patch Changes

- Updated dependencies [[`d07647c`](https://github.com/chakra-ui/zag/commit/d07647cc53cec91d126653dec056c7dd7f9805a7)]:
  - @zag-js/collection@1.21.4
  - @zag-js/anatomy@1.21.4
  - @zag-js/core@1.21.4
  - @zag-js/types@1.21.4
  - @zag-js/utils@1.21.4
  - @zag-js/dismissable@1.21.4
  - @zag-js/dom-query@1.21.4
  - @zag-js/popper@1.21.4

## 1.21.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.3
  - @zag-js/core@1.21.3
  - @zag-js/types@1.21.3
  - @zag-js/collection@1.21.3
  - @zag-js/utils@1.21.3
  - @zag-js/dismissable@1.21.3
  - @zag-js/dom-query@1.21.3
  - @zag-js/popper@1.21.3

## 1.21.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.2
  - @zag-js/core@1.21.2
  - @zag-js/types@1.21.2
  - @zag-js/collection@1.21.2
  - @zag-js/utils@1.21.2
  - @zag-js/dismissable@1.21.2
  - @zag-js/dom-query@1.21.2
  - @zag-js/popper@1.21.2

## 1.21.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.1
  - @zag-js/core@1.21.1
  - @zag-js/types@1.21.1
  - @zag-js/collection@1.21.1
  - @zag-js/utils@1.21.1
  - @zag-js/dismissable@1.21.1
  - @zag-js/dom-query@1.21.1
  - @zag-js/popper@1.21.1

## 1.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.0
  - @zag-js/core@1.21.0
  - @zag-js/types@1.21.0
  - @zag-js/collection@1.21.0
  - @zag-js/utils@1.21.0
  - @zag-js/dismissable@1.21.0
  - @zag-js/dom-query@1.21.0
  - @zag-js/popper@1.21.0

## 1.20.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.20.1
  - @zag-js/core@1.20.1
  - @zag-js/types@1.20.1
  - @zag-js/collection@1.20.1
  - @zag-js/utils@1.20.1
  - @zag-js/dismissable@1.20.1
  - @zag-js/dom-query@1.20.1
  - @zag-js/popper@1.20.1

## 1.20.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.20.0
  - @zag-js/core@1.20.0
  - @zag-js/types@1.20.0
  - @zag-js/collection@1.20.0
  - @zag-js/utils@1.20.0
  - @zag-js/dismissable@1.20.0
  - @zag-js/dom-query@1.20.0
  - @zag-js/popper@1.20.0

## 1.19.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.19.0
  - @zag-js/core@1.19.0
  - @zag-js/types@1.19.0
  - @zag-js/collection@1.19.0
  - @zag-js/utils@1.19.0
  - @zag-js/dismissable@1.19.0
  - @zag-js/dom-query@1.19.0
  - @zag-js/popper@1.19.0

## 1.18.5

### Patch Changes

- [`59a7bfb`](https://github.com/chakra-ui/zag/commit/59a7bfb7215b4c9d13d11487f50ad852cd8347a9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue destructuring returned api could throw an ESLint
  `unbound-method` warning

- Updated dependencies [[`218ab81`](https://github.com/chakra-ui/zag/commit/218ab81e6453356a3bbd5e5eb612d9b671f84323)]:
  - @zag-js/popper@1.18.5
  - @zag-js/anatomy@1.18.5
  - @zag-js/core@1.18.5
  - @zag-js/types@1.18.5
  - @zag-js/collection@1.18.5
  - @zag-js/utils@1.18.5
  - @zag-js/dismissable@1.18.5
  - @zag-js/dom-query@1.18.5

## 1.18.4

### Patch Changes

- Updated dependencies [[`8d0179b`](https://github.com/chakra-ui/zag/commit/8d0179b282dc6bedbd7d782192c82df872bf5697)]:
  - @zag-js/collection@1.18.4
  - @zag-js/anatomy@1.18.4
  - @zag-js/core@1.18.4
  - @zag-js/types@1.18.4
  - @zag-js/utils@1.18.4
  - @zag-js/dismissable@1.18.4
  - @zag-js/dom-query@1.18.4
  - @zag-js/popper@1.18.4

## 1.18.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.3
  - @zag-js/core@1.18.3
  - @zag-js/types@1.18.3
  - @zag-js/collection@1.18.3
  - @zag-js/utils@1.18.3
  - @zag-js/dismissable@1.18.3
  - @zag-js/dom-query@1.18.3
  - @zag-js/popper@1.18.3

## 1.18.2

### Patch Changes

- Updated dependencies [[`3b583f8`](https://github.com/chakra-ui/zag/commit/3b583f8e71dcf625d09d895f90e26e454b725cc5),
  [`11843e6`](https://github.com/chakra-ui/zag/commit/11843e6adf62b906006890c8003b38da2850c8ee)]:
  - @zag-js/collection@1.18.2
  - @zag-js/utils@1.18.2
  - @zag-js/core@1.18.2
  - @zag-js/dismissable@1.18.2
  - @zag-js/popper@1.18.2
  - @zag-js/anatomy@1.18.2
  - @zag-js/types@1.18.2
  - @zag-js/dom-query@1.18.2

## 1.18.1

### Patch Changes

- [`9296233`](https://github.com/chakra-ui/zag/commit/9296233b201f4e634843e5c327d75fdd0bf63d3b) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose function to clear highlighted value

- [`7ffe018`](https://github.com/chakra-ui/zag/commit/7ffe018bd12a02c032a72a4d65e5ecbf66a80ba1) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Select highlighted item only if it exists in the collection

- Updated dependencies []:
  - @zag-js/anatomy@1.18.1
  - @zag-js/core@1.18.1
  - @zag-js/types@1.18.1
  - @zag-js/collection@1.18.1
  - @zag-js/utils@1.18.1
  - @zag-js/dismissable@1.18.1
  - @zag-js/dom-query@1.18.1
  - @zag-js/popper@1.18.1

## 1.18.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.0
  - @zag-js/core@1.18.0
  - @zag-js/types@1.18.0
  - @zag-js/collection@1.18.0
  - @zag-js/utils@1.18.0
  - @zag-js/dismissable@1.18.0
  - @zag-js/dom-query@1.18.0
  - @zag-js/popper@1.18.0

## 1.17.4

### Patch Changes

- [`b709e44`](https://github.com/chakra-ui/zag/commit/b709e44ae7442f40ff2ad671b6a08604f26c6fae) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where rehydrating `defaultValue` or `value` after
  fetching items doesn't update the `valueAsString`

- Updated dependencies []:
  - @zag-js/anatomy@1.17.4
  - @zag-js/core@1.17.4
  - @zag-js/types@1.17.4
  - @zag-js/collection@1.17.4
  - @zag-js/utils@1.17.4
  - @zag-js/dismissable@1.17.4
  - @zag-js/dom-query@1.17.4
  - @zag-js/popper@1.17.4

## 1.17.3

### Patch Changes

- Updated dependencies [[`bc70411`](https://github.com/chakra-ui/zag/commit/bc7041187e5b8dc950c7e6b57aadc1e50b8a3850)]:
  - @zag-js/collection@1.17.3
  - @zag-js/anatomy@1.17.3
  - @zag-js/core@1.17.3
  - @zag-js/types@1.17.3
  - @zag-js/utils@1.17.3
  - @zag-js/dismissable@1.17.3
  - @zag-js/dom-query@1.17.3
  - @zag-js/popper@1.17.3

## 1.17.2

### Patch Changes

- Updated dependencies [[`2ce6e5c`](https://github.com/chakra-ui/zag/commit/2ce6e5c2296d07c16220eb85fbd720a5b33e1f48)]:
  - @zag-js/collection@1.17.2
  - @zag-js/anatomy@1.17.2
  - @zag-js/core@1.17.2
  - @zag-js/types@1.17.2
  - @zag-js/utils@1.17.2
  - @zag-js/dismissable@1.17.2
  - @zag-js/dom-query@1.17.2
  - @zag-js/popper@1.17.2

## 1.17.1

### Patch Changes

- Updated dependencies [[`4b6302f`](https://github.com/chakra-ui/zag/commit/4b6302fc9104f1ae8cd89a0f0157884fb775a65a)]:
  - @zag-js/anatomy@1.17.1
  - @zag-js/core@1.17.1
  - @zag-js/types@1.17.1
  - @zag-js/collection@1.17.1
  - @zag-js/utils@1.17.1
  - @zag-js/dismissable@1.17.1
  - @zag-js/dom-query@1.17.1
  - @zag-js/popper@1.17.1

## 1.17.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.0
  - @zag-js/core@1.17.0
  - @zag-js/types@1.17.0
  - @zag-js/collection@1.17.0
  - @zag-js/utils@1.17.0
  - @zag-js/dismissable@1.17.0
  - @zag-js/dom-query@1.17.0
  - @zag-js/popper@1.17.0

## 1.16.0

### Patch Changes

- Updated dependencies [[`f0545c6`](https://github.com/chakra-ui/zag/commit/f0545c61ef151e5e4480b0cc1d7401dda4653094),
  [`6f6c8f3`](https://github.com/chakra-ui/zag/commit/6f6c8f329d9eb9d9889eff4317c84a4f41d4bfb2)]:
  - @zag-js/collection@1.16.0
  - @zag-js/types@1.16.0
  - @zag-js/dom-query@1.16.0
  - @zag-js/core@1.16.0
  - @zag-js/dismissable@1.16.0
  - @zag-js/popper@1.16.0
  - @zag-js/anatomy@1.16.0
  - @zag-js/utils@1.16.0

## 1.15.7

### Patch Changes

- Updated dependencies [[`3de5dd0`](https://github.com/chakra-ui/zag/commit/3de5dd059f847bd68cafaae230e706783ff43dc6)]:
  - @zag-js/collection@1.15.7
  - @zag-js/anatomy@1.15.7
  - @zag-js/core@1.15.7
  - @zag-js/types@1.15.7
  - @zag-js/utils@1.15.7
  - @zag-js/dismissable@1.15.7
  - @zag-js/dom-query@1.15.7
  - @zag-js/popper@1.15.7

## 1.15.6

### Patch Changes

- Updated dependencies [[`bb9b1e1`](https://github.com/chakra-ui/zag/commit/bb9b1e128ee9ff6318bbbbb2505c192435f05d1e)]:
  - @zag-js/collection@1.15.6
  - @zag-js/anatomy@1.15.6
  - @zag-js/core@1.15.6
  - @zag-js/types@1.15.6
  - @zag-js/utils@1.15.6
  - @zag-js/dismissable@1.15.6
  - @zag-js/dom-query@1.15.6
  - @zag-js/popper@1.15.6

## 1.15.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.5
  - @zag-js/core@1.15.5
  - @zag-js/types@1.15.5
  - @zag-js/collection@1.15.5
  - @zag-js/utils@1.15.5
  - @zag-js/dismissable@1.15.5
  - @zag-js/dom-query@1.15.5
  - @zag-js/popper@1.15.5

## 1.15.4

### Patch Changes

- Updated dependencies [[`e5f698d`](https://github.com/chakra-ui/zag/commit/e5f698d082ea8ae7f9f45958c4e319de7c7b6107)]:
  - @zag-js/dom-query@1.15.4
  - @zag-js/core@1.15.4
  - @zag-js/dismissable@1.15.4
  - @zag-js/popper@1.15.4
  - @zag-js/anatomy@1.15.4
  - @zag-js/types@1.15.4
  - @zag-js/collection@1.15.4
  - @zag-js/utils@1.15.4

## 1.15.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.3
  - @zag-js/core@1.15.3
  - @zag-js/types@1.15.3
  - @zag-js/collection@1.15.3
  - @zag-js/utils@1.15.3
  - @zag-js/dismissable@1.15.3
  - @zag-js/dom-query@1.15.3
  - @zag-js/popper@1.15.3

## 1.15.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.2
  - @zag-js/core@1.15.2
  - @zag-js/types@1.15.2
  - @zag-js/collection@1.15.2
  - @zag-js/utils@1.15.2
  - @zag-js/dismissable@1.15.2
  - @zag-js/dom-query@1.15.2
  - @zag-js/popper@1.15.2

## 1.15.1

### Patch Changes

- [`aaf33ad`](https://github.com/chakra-ui/zag/commit/aaf33ad95098e40c1b8d1f715a40b0eb213641f9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where highlighted item could be cleared when navigating
  up/down the list with keyboard.

- Updated dependencies [[`af01eeb`](https://github.com/chakra-ui/zag/commit/af01eebf013dd9c16821474a26d846f502530feb)]:
  - @zag-js/collection@1.15.1
  - @zag-js/anatomy@1.15.1
  - @zag-js/core@1.15.1
  - @zag-js/types@1.15.1
  - @zag-js/utils@1.15.1
  - @zag-js/dismissable@1.15.1
  - @zag-js/dom-query@1.15.1
  - @zag-js/popper@1.15.1

## 1.15.0

### Patch Changes

- Updated dependencies [[`ce98b54`](https://github.com/chakra-ui/zag/commit/ce98b54a9cf6c241bc15ce5bbb017797438ecdc6)]:
  - @zag-js/collection@1.15.0
  - @zag-js/anatomy@1.15.0
  - @zag-js/core@1.15.0
  - @zag-js/types@1.15.0
  - @zag-js/utils@1.15.0
  - @zag-js/dismissable@1.15.0
  - @zag-js/dom-query@1.15.0
  - @zag-js/popper@1.15.0

## 1.14.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.14.0
  - @zag-js/core@1.14.0
  - @zag-js/types@1.14.0
  - @zag-js/collection@1.14.0
  - @zag-js/utils@1.14.0
  - @zag-js/dismissable@1.14.0
  - @zag-js/dom-query@1.14.0
  - @zag-js/popper@1.14.0

## 1.13.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.13.1
  - @zag-js/core@1.13.1
  - @zag-js/types@1.13.1
  - @zag-js/collection@1.13.1
  - @zag-js/utils@1.13.1
  - @zag-js/dismissable@1.13.1
  - @zag-js/dom-query@1.13.1
  - @zag-js/popper@1.13.1

## 1.13.0

### Minor Changes

- [`7366236`](https://github.com/chakra-ui/zag/commit/7366236f35058c8b2ffe52a6939a770158bda62f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `onSelect` callback that gets fired when an item is selected
  via keyboard/mouse

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.13.0
  - @zag-js/core@1.13.0
  - @zag-js/types@1.13.0
  - @zag-js/collection@1.13.0
  - @zag-js/utils@1.13.0
  - @zag-js/dismissable@1.13.0
  - @zag-js/dom-query@1.13.0
  - @zag-js/popper@1.13.0

## 1.12.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.4
  - @zag-js/core@1.12.4
  - @zag-js/types@1.12.4
  - @zag-js/collection@1.12.4
  - @zag-js/utils@1.12.4
  - @zag-js/dismissable@1.12.4
  - @zag-js/dom-query@1.12.4
  - @zag-js/popper@1.12.4

## 1.12.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.3
  - @zag-js/core@1.12.3
  - @zag-js/types@1.12.3
  - @zag-js/collection@1.12.3
  - @zag-js/utils@1.12.3
  - @zag-js/dismissable@1.12.3
  - @zag-js/dom-query@1.12.3
  - @zag-js/popper@1.12.3

## 1.12.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.2
  - @zag-js/core@1.12.2
  - @zag-js/types@1.12.2
  - @zag-js/collection@1.12.2
  - @zag-js/utils@1.12.2
  - @zag-js/dismissable@1.12.2
  - @zag-js/dom-query@1.12.2
  - @zag-js/popper@1.12.2

## 1.12.1

### Patch Changes

- Updated dependencies [[`eb31845`](https://github.com/chakra-ui/zag/commit/eb318457bea7f7a2dc3a219f463dcd74f8acd49e)]:
  - @zag-js/collection@1.12.1
  - @zag-js/anatomy@1.12.1
  - @zag-js/core@1.12.1
  - @zag-js/types@1.12.1
  - @zag-js/utils@1.12.1
  - @zag-js/dismissable@1.12.1
  - @zag-js/dom-query@1.12.1
  - @zag-js/popper@1.12.1

## 1.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.0
  - @zag-js/core@1.12.0
  - @zag-js/types@1.12.0
  - @zag-js/collection@1.12.0
  - @zag-js/utils@1.12.0
  - @zag-js/dismissable@1.12.0
  - @zag-js/dom-query@1.12.0
  - @zag-js/popper@1.12.0

## 1.11.0

### Patch Changes

- Updated dependencies [[`a2ee03f`](https://github.com/chakra-ui/zag/commit/a2ee03f8a6fd7bd7baf4143ecda2efe5cff5a860)]:
  - @zag-js/collection@1.11.0
  - @zag-js/anatomy@1.11.0
  - @zag-js/core@1.11.0
  - @zag-js/types@1.11.0
  - @zag-js/utils@1.11.0
  - @zag-js/dismissable@1.11.0
  - @zag-js/dom-query@1.11.0
  - @zag-js/popper@1.11.0

## 1.10.0

### Patch Changes

- [`d6c55d8`](https://github.com/chakra-ui/zag/commit/d6c55d8362214986adec8832744804541810fcfc) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue where machine doesn't leave focus state with
  interacting outside with another editable element. This leads to the `data-focus` attribute not being removed from the
  trigger element.
- Updated dependencies []:
  - @zag-js/anatomy@1.10.0
  - @zag-js/core@1.10.0
  - @zag-js/types@1.10.0
  - @zag-js/collection@1.10.0
  - @zag-js/utils@1.10.0
  - @zag-js/dismissable@1.10.0
  - @zag-js/dom-query@1.10.0
  - @zag-js/popper@1.10.0

## 1.9.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.3
  - @zag-js/core@1.9.3
  - @zag-js/types@1.9.3
  - @zag-js/collection@1.9.3
  - @zag-js/utils@1.9.3
  - @zag-js/dismissable@1.9.3
  - @zag-js/dom-query@1.9.3
  - @zag-js/popper@1.9.3

## 1.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.2
  - @zag-js/core@1.9.2
  - @zag-js/types@1.9.2
  - @zag-js/collection@1.9.2
  - @zag-js/utils@1.9.2
  - @zag-js/dismissable@1.9.2
  - @zag-js/dom-query@1.9.2
  - @zag-js/popper@1.9.2

## 1.9.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.1
  - @zag-js/core@1.9.1
  - @zag-js/types@1.9.1
  - @zag-js/collection@1.9.1
  - @zag-js/utils@1.9.1
  - @zag-js/dismissable@1.9.1
  - @zag-js/dom-query@1.9.1
  - @zag-js/popper@1.9.1

## 1.9.0

### Patch Changes

- Updated dependencies [[`490dd9f`](https://github.com/chakra-ui/zag/commit/490dd9fa6355eb25c6bbb77406cae24835453af5)]:
  - @zag-js/collection@1.9.0
  - @zag-js/anatomy@1.9.0
  - @zag-js/core@1.9.0
  - @zag-js/types@1.9.0
  - @zag-js/utils@1.9.0
  - @zag-js/dismissable@1.9.0
  - @zag-js/dom-query@1.9.0
  - @zag-js/popper@1.9.0

## 1.8.2

### Patch Changes

- Updated dependencies [[`25d93b8`](https://github.com/chakra-ui/zag/commit/25d93b8be12e8df26ed04c5d298c66f54910fe85)]:
  - @zag-js/dom-query@1.8.2
  - @zag-js/core@1.8.2
  - @zag-js/dismissable@1.8.2
  - @zag-js/popper@1.8.2
  - @zag-js/anatomy@1.8.2
  - @zag-js/types@1.8.2
  - @zag-js/collection@1.8.2
  - @zag-js/utils@1.8.2

## 1.8.1

### Patch Changes

- Updated dependencies [[`c3c1642`](https://github.com/chakra-ui/zag/commit/c3c164296cd643f2fb7c12c0d1fe9c406eba352f)]:
  - @zag-js/dom-query@1.8.1
  - @zag-js/core@1.8.1
  - @zag-js/dismissable@1.8.1
  - @zag-js/popper@1.8.1
  - @zag-js/anatomy@1.8.1
  - @zag-js/types@1.8.1
  - @zag-js/collection@1.8.1
  - @zag-js/utils@1.8.1

## 1.8.0

### Patch Changes

- Updated dependencies [[`0cb6c0e`](https://github.com/chakra-ui/zag/commit/0cb6c0e70193b8a30c17c96f2b739be215f266ed),
  [`66f7828`](https://github.com/chakra-ui/zag/commit/66f7828541102fcf4f0fba05bb241e20a5ed45cb)]:
  - @zag-js/collection@1.8.0
  - @zag-js/core@1.8.0
  - @zag-js/dismissable@1.8.0
  - @zag-js/anatomy@1.8.0
  - @zag-js/types@1.8.0
  - @zag-js/utils@1.8.0
  - @zag-js/dom-query@1.8.0
  - @zag-js/popper@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.7.0
  - @zag-js/core@1.7.0
  - @zag-js/types@1.7.0
  - @zag-js/collection@1.7.0
  - @zag-js/utils@1.7.0
  - @zag-js/dismissable@1.7.0
  - @zag-js/dom-query@1.7.0
  - @zag-js/popper@1.7.0

## 1.6.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.2
  - @zag-js/core@1.6.2
  - @zag-js/types@1.6.2
  - @zag-js/collection@1.6.2
  - @zag-js/utils@1.6.2
  - @zag-js/dismissable@1.6.2
  - @zag-js/dom-query@1.6.2
  - @zag-js/popper@1.6.2

## 1.6.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.1
  - @zag-js/core@1.6.1
  - @zag-js/types@1.6.1
  - @zag-js/collection@1.6.1
  - @zag-js/utils@1.6.1
  - @zag-js/dismissable@1.6.1
  - @zag-js/dom-query@1.6.1
  - @zag-js/popper@1.6.1

## 1.6.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.0
  - @zag-js/core@1.6.0
  - @zag-js/types@1.6.0
  - @zag-js/collection@1.6.0
  - @zag-js/utils@1.6.0
  - @zag-js/dismissable@1.6.0
  - @zag-js/dom-query@1.6.0
  - @zag-js/popper@1.6.0

## 1.5.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.5.0
  - @zag-js/core@1.5.0
  - @zag-js/types@1.5.0
  - @zag-js/collection@1.5.0
  - @zag-js/utils@1.5.0
  - @zag-js/dismissable@1.5.0
  - @zag-js/dom-query@1.5.0
  - @zag-js/popper@1.5.0

## 1.4.2

### Patch Changes

- [`469d927`](https://github.com/chakra-ui/zag/commit/469d927388e32ebafb8db22f6ad199b15b65b0bb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where select `valueAsString` loses reactivity

- Updated dependencies [[`469d927`](https://github.com/chakra-ui/zag/commit/469d927388e32ebafb8db22f6ad199b15b65b0bb)]:
  - @zag-js/collection@1.4.2
  - @zag-js/anatomy@1.4.2
  - @zag-js/core@1.4.2
  - @zag-js/types@1.4.2
  - @zag-js/utils@1.4.2
  - @zag-js/dismissable@1.4.2
  - @zag-js/dom-query@1.4.2
  - @zag-js/popper@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.1
  - @zag-js/core@1.4.1
  - @zag-js/types@1.4.1
  - @zag-js/collection@1.4.1
  - @zag-js/utils@1.4.1
  - @zag-js/dismissable@1.4.1
  - @zag-js/dom-query@1.4.1
  - @zag-js/popper@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.0
  - @zag-js/core@1.4.0
  - @zag-js/types@1.4.0
  - @zag-js/collection@1.4.0
  - @zag-js/utils@1.4.0
  - @zag-js/dismissable@1.4.0
  - @zag-js/dom-query@1.4.0
  - @zag-js/popper@1.4.0

## 1.3.3

### Patch Changes

- Updated dependencies [[`66ba41b`](https://github.com/chakra-ui/zag/commit/66ba41bb10b232ff08e3cfbfc6cbf2a1c7449e21)]:
  - @zag-js/utils@1.3.3
  - @zag-js/core@1.3.3
  - @zag-js/collection@1.3.3
  - @zag-js/dismissable@1.3.3
  - @zag-js/popper@1.3.3
  - @zag-js/anatomy@1.3.3
  - @zag-js/types@1.3.3
  - @zag-js/dom-query@1.3.3

## 1.3.2

### Patch Changes

- [`db63d0b`](https://github.com/chakra-ui/zag/commit/db63d0b6e8eb030f60b2578e88cfcd226bfa2ccc) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Prevent stale closure in `api.setOpen(...)` methods

- Updated dependencies []:
  - @zag-js/anatomy@1.3.2
  - @zag-js/core@1.3.2
  - @zag-js/types@1.3.2
  - @zag-js/collection@1.3.2
  - @zag-js/utils@1.3.2
  - @zag-js/dismissable@1.3.2
  - @zag-js/dom-query@1.3.2
  - @zag-js/popper@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.3.1
  - @zag-js/core@1.3.1
  - @zag-js/types@1.3.1
  - @zag-js/collection@1.3.1
  - @zag-js/utils@1.3.1
  - @zag-js/dismissable@1.3.1
  - @zag-js/dom-query@1.3.1
  - @zag-js/popper@1.3.1

## 1.3.0

### Patch Changes

- [`01566a1`](https://github.com/chakra-ui/zag/commit/01566a171ef426410b29b881fe1014bd26c2f86f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where machines that hold complex objects

- Updated dependencies []:
  - @zag-js/anatomy@1.3.0
  - @zag-js/core@1.3.0
  - @zag-js/types@1.3.0
  - @zag-js/collection@1.3.0
  - @zag-js/utils@1.3.0
  - @zag-js/dismissable@1.3.0
  - @zag-js/dom-query@1.3.0
  - @zag-js/popper@1.3.0

## 1.2.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.2.1
  - @zag-js/core@1.2.1
  - @zag-js/types@1.2.1
  - @zag-js/collection@1.2.1
  - @zag-js/utils@1.2.1
  - @zag-js/dismissable@1.2.1
  - @zag-js/dom-query@1.2.1
  - @zag-js/popper@1.2.1

## 1.2.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.2.0
  - @zag-js/core@1.2.0
  - @zag-js/types@1.2.0
  - @zag-js/collection@1.2.0
  - @zag-js/utils@1.2.0
  - @zag-js/dismissable@1.2.0
  - @zag-js/dom-query@1.2.0
  - @zag-js/popper@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.1.0
  - @zag-js/core@1.1.0
  - @zag-js/types@1.1.0
  - @zag-js/collection@1.1.0
  - @zag-js/utils@1.1.0
  - @zag-js/dismissable@1.1.0
  - @zag-js/dom-query@1.1.0
  - @zag-js/popper@1.1.0

## 1.0.2

### Patch Changes

- Updated dependencies [[`2fdf79c`](https://github.com/chakra-ui/zag/commit/2fdf79c82a5cbfa876adc858886ce22b8b52d8fb)]:
  - @zag-js/collection@1.0.2
  - @zag-js/anatomy@1.0.2
  - @zag-js/core@1.0.2
  - @zag-js/types@1.0.2
  - @zag-js/utils@1.0.2
  - @zag-js/dismissable@1.0.2
  - @zag-js/dom-query@1.0.2
  - @zag-js/popper@1.0.2

## 1.0.1

### Patch Changes

- [`0eeec8c`](https://github.com/chakra-ui/zag/commit/0eeec8cee82a5eaae790b6aacac2ec727a960650) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix regression where `multiple: true` doesn't work

- [`9883753`](https://github.com/chakra-ui/zag/commit/98837532c3b9c3f3698eee4e158e4318194361f6) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose `<component>.Machine` type to help when typecasting generic
  components like combobox and select.

  Here's an example of the combobox component:

  ```ts
  interface Item {
    code: string
    label: string
  }

  const service = useMachine(combobox.machine as combobox.Machine<Item>, {
    id: useId(),
    collection,
  })
  ```

- Updated dependencies []:
  - @zag-js/anatomy@1.0.1
  - @zag-js/core@1.0.1
  - @zag-js/types@1.0.1
  - @zag-js/collection@1.0.1
  - @zag-js/utils@1.0.1
  - @zag-js/dismissable@1.0.1
  - @zag-js/dom-query@1.0.1
  - @zag-js/popper@1.0.1

## 1.0.0

### Patch Changes

- Updated dependencies [[`b1caa44`](https://github.com/chakra-ui/zag/commit/b1caa44085e7f1da0ad24fc7b25178081811646c)]:
  - @zag-js/core@1.0.0
  - @zag-js/anatomy@1.0.0
  - @zag-js/types@1.0.0
  - @zag-js/collection@1.0.0
  - @zag-js/utils@1.0.0
  - @zag-js/dismissable@1.0.0
  - @zag-js/dom-query@1.0.0
  - @zag-js/popper@1.0.0

## 0.82.2

### Patch Changes

- Updated dependencies [[`7519355`](https://github.com/chakra-ui/zag/commit/7519355cca15c10c90f47c30aaa3e8041b7089e8)]:
  - @zag-js/dismissable@0.82.2
  - @zag-js/anatomy@0.82.2
  - @zag-js/core@0.82.2
  - @zag-js/types@0.82.2
  - @zag-js/collection@0.82.2
  - @zag-js/utils@0.82.2
  - @zag-js/dom-query@0.82.2
  - @zag-js/popper@0.82.2

## 0.82.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.82.1
  - @zag-js/core@0.82.1
  - @zag-js/types@0.82.1
  - @zag-js/collection@0.82.1
  - @zag-js/utils@0.82.1
  - @zag-js/dismissable@0.82.1
  - @zag-js/dom-query@0.82.1
  - @zag-js/popper@0.82.1

## 0.82.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.82.0
  - @zag-js/core@0.82.0
  - @zag-js/types@0.82.0
  - @zag-js/collection@0.82.0
  - @zag-js/utils@0.82.0
  - @zag-js/dismissable@0.82.0
  - @zag-js/dom-query@0.82.0
  - @zag-js/popper@0.82.0

## 0.81.2

### Patch Changes

- Updated dependencies [[`e9313a3`](https://github.com/chakra-ui/zag/commit/e9313a3663285a05c9ac9ac92f1c09fcb27ac818)]:
  - @zag-js/dom-query@0.81.2
  - @zag-js/dismissable@0.81.2
  - @zag-js/popper@0.81.2
  - @zag-js/anatomy@0.81.2
  - @zag-js/core@0.81.2
  - @zag-js/types@0.81.2
  - @zag-js/collection@0.81.2
  - @zag-js/utils@0.81.2

## 0.81.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.81.1
  - @zag-js/core@0.81.1
  - @zag-js/types@0.81.1
  - @zag-js/collection@0.81.1
  - @zag-js/utils@0.81.1
  - @zag-js/dismissable@0.81.1
  - @zag-js/dom-query@0.81.1
  - @zag-js/form-utils@0.81.1
  - @zag-js/popper@0.81.1

## 0.81.0

### Patch Changes

- [`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor and streamline packages

- Updated dependencies [[`2e4ae72`](https://github.com/chakra-ui/zag/commit/2e4ae729818cd334d9cfe4ddb15c14dc2aabb6bb),
  [`792939f`](https://github.com/chakra-ui/zag/commit/792939f9d9eac5a97cc46f1b0ab286666ba1edd8),
  [`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68)]:
  - @zag-js/collection@0.81.0
  - @zag-js/dom-query@0.81.0
  - @zag-js/dismissable@0.81.0
  - @zag-js/types@0.81.0
  - @zag-js/popper@0.81.0
  - @zag-js/anatomy@0.81.0
  - @zag-js/core@0.81.0
  - @zag-js/utils@0.81.0
  - @zag-js/form-utils@0.81.0

## 0.80.0

### Patch Changes

- Updated dependencies [[`d7617d1`](https://github.com/chakra-ui/zag/commit/d7617d1d95f93b3557eb88ba879737894da42d51)]:
  - @zag-js/dom-query@0.80.0
  - @zag-js/dismissable@0.80.0
  - @zag-js/dom-event@0.80.0
  - @zag-js/popper@0.80.0
  - @zag-js/anatomy@0.80.0
  - @zag-js/core@0.80.0
  - @zag-js/types@0.80.0
  - @zag-js/collection@0.80.0
  - @zag-js/utils@0.80.0
  - @zag-js/form-utils@0.80.0

## 0.79.3

### Patch Changes

- Updated dependencies [[`5fa08c5`](https://github.com/chakra-ui/zag/commit/5fa08c5f8894d6b23570fcd9e2c7bc1ca3d50f01)]:
  - @zag-js/popper@0.79.3
  - @zag-js/dismissable@0.79.3
  - @zag-js/anatomy@0.79.3
  - @zag-js/core@0.79.3
  - @zag-js/types@0.79.3
  - @zag-js/collection@0.79.3
  - @zag-js/utils@0.79.3
  - @zag-js/dom-event@0.79.3
  - @zag-js/dom-query@0.79.3
  - @zag-js/form-utils@0.79.3

## 0.79.2

### Patch Changes

- Updated dependencies [[`525e645`](https://github.com/chakra-ui/zag/commit/525e645404f56c10919cc9d36279044dff253a08)]:
  - @zag-js/dom-query@0.79.2
  - @zag-js/dismissable@0.79.2
  - @zag-js/dom-event@0.79.2
  - @zag-js/popper@0.79.2
  - @zag-js/anatomy@0.79.2
  - @zag-js/core@0.79.2
  - @zag-js/types@0.79.2
  - @zag-js/collection@0.79.2
  - @zag-js/utils@0.79.2
  - @zag-js/form-utils@0.79.2

## 0.79.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.79.1
  - @zag-js/core@0.79.1
  - @zag-js/types@0.79.1
  - @zag-js/collection@0.79.1
  - @zag-js/utils@0.79.1
  - @zag-js/dismissable@0.79.1
  - @zag-js/dom-event@0.79.1
  - @zag-js/dom-query@0.79.1
  - @zag-js/form-utils@0.79.1
  - @zag-js/popper@0.79.1

## 0.79.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.79.0
  - @zag-js/core@0.79.0
  - @zag-js/types@0.79.0
  - @zag-js/collection@0.79.0
  - @zag-js/utils@0.79.0
  - @zag-js/dismissable@0.79.0
  - @zag-js/dom-event@0.79.0
  - @zag-js/dom-query@0.79.0
  - @zag-js/form-utils@0.79.0
  - @zag-js/popper@0.79.0

## 0.78.3

### Patch Changes

- Updated dependencies [[`5584a83`](https://github.com/chakra-ui/zag/commit/5584a833151ee9f2c2ef9c07b6d699addfbca18e)]:
  - @zag-js/core@0.78.3
  - @zag-js/anatomy@0.78.3
  - @zag-js/types@0.78.3
  - @zag-js/collection@0.78.3
  - @zag-js/utils@0.78.3
  - @zag-js/dismissable@0.78.3
  - @zag-js/dom-event@0.78.3
  - @zag-js/dom-query@0.78.3
  - @zag-js/form-utils@0.78.3
  - @zag-js/popper@0.78.3

## 0.78.2

### Patch Changes

- Updated dependencies [[`ce85272`](https://github.com/chakra-ui/zag/commit/ce85272c3d64dd4c7bae911ec4e4b813234850c2)]:
  - @zag-js/dom-query@0.78.2
  - @zag-js/dismissable@0.78.2
  - @zag-js/dom-event@0.78.2
  - @zag-js/popper@0.78.2
  - @zag-js/anatomy@0.78.2
  - @zag-js/core@0.78.2
  - @zag-js/types@0.78.2
  - @zag-js/collection@0.78.2
  - @zag-js/utils@0.78.2
  - @zag-js/form-utils@0.78.2

## 0.78.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.78.1
  - @zag-js/core@0.78.1
  - @zag-js/types@0.78.1
  - @zag-js/collection@0.78.1
  - @zag-js/utils@0.78.1
  - @zag-js/dismissable@0.78.1
  - @zag-js/dom-event@0.78.1
  - @zag-js/dom-query@0.78.1
  - @zag-js/form-utils@0.78.1
  - @zag-js/popper@0.78.1

## 0.78.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.78.0
  - @zag-js/core@0.78.0
  - @zag-js/types@0.78.0
  - @zag-js/collection@0.78.0
  - @zag-js/utils@0.78.0
  - @zag-js/dismissable@0.78.0
  - @zag-js/dom-event@0.78.0
  - @zag-js/dom-query@0.78.0
  - @zag-js/form-utils@0.78.0
  - @zag-js/popper@0.78.0

## 0.77.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.77.1
  - @zag-js/core@0.77.1
  - @zag-js/types@0.77.1
  - @zag-js/collection@0.77.1
  - @zag-js/utils@0.77.1
  - @zag-js/dismissable@0.77.1
  - @zag-js/dom-event@0.77.1
  - @zag-js/dom-query@0.77.1
  - @zag-js/form-utils@0.77.1
  - @zag-js/popper@0.77.1

## 0.77.0

### Patch Changes

- Updated dependencies [[`a2af4ad`](https://github.com/chakra-ui/zag/commit/a2af4adc6a0d9438e025eadd12eb7eb513131a90)]:
  - @zag-js/collection@0.77.0
  - @zag-js/dom-query@0.77.0
  - @zag-js/utils@0.77.0
  - @zag-js/dismissable@0.77.0
  - @zag-js/dom-event@0.77.0
  - @zag-js/popper@0.77.0
  - @zag-js/core@0.77.0
  - @zag-js/anatomy@0.77.0
  - @zag-js/types@0.77.0
  - @zag-js/form-utils@0.77.0

## 0.76.0

### Patch Changes

- Updated dependencies [[`70297fe`](https://github.com/chakra-ui/zag/commit/70297fe6abbbc164ab2d38079122e23f8382a23a)]:
  - @zag-js/collection@0.76.0
  - @zag-js/anatomy@0.76.0
  - @zag-js/core@0.76.0
  - @zag-js/types@0.76.0
  - @zag-js/utils@0.76.0
  - @zag-js/dismissable@0.76.0
  - @zag-js/dom-event@0.76.0
  - @zag-js/dom-query@0.76.0
  - @zag-js/form-utils@0.76.0
  - @zag-js/popper@0.76.0

## 0.75.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.75.0
  - @zag-js/core@0.75.0
  - @zag-js/types@0.75.0
  - @zag-js/collection@0.75.0
  - @zag-js/utils@0.75.0
  - @zag-js/dismissable@0.75.0
  - @zag-js/dom-event@0.75.0
  - @zag-js/dom-query@0.75.0
  - @zag-js/form-utils@0.75.0
  - @zag-js/popper@0.75.0

## 0.74.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.2
  - @zag-js/core@0.74.2
  - @zag-js/types@0.74.2
  - @zag-js/collection@0.74.2
  - @zag-js/utils@0.74.2
  - @zag-js/dismissable@0.74.2
  - @zag-js/dom-event@0.74.2
  - @zag-js/dom-query@0.74.2
  - @zag-js/form-utils@0.74.2
  - @zag-js/popper@0.74.2

## 0.74.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.1
  - @zag-js/core@0.74.1
  - @zag-js/types@0.74.1
  - @zag-js/collection@0.74.1
  - @zag-js/utils@0.74.1
  - @zag-js/dismissable@0.74.1
  - @zag-js/dom-event@0.74.1
  - @zag-js/dom-query@0.74.1
  - @zag-js/form-utils@0.74.1
  - @zag-js/popper@0.74.1

## 0.74.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.0
  - @zag-js/core@0.74.0
  - @zag-js/types@0.74.0
  - @zag-js/collection@0.74.0
  - @zag-js/utils@0.74.0
  - @zag-js/dismissable@0.74.0
  - @zag-js/dom-event@0.74.0
  - @zag-js/dom-query@0.74.0
  - @zag-js/form-utils@0.74.0
  - @zag-js/popper@0.74.0

## 0.73.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.73.1
  - @zag-js/core@0.73.1
  - @zag-js/types@0.73.1
  - @zag-js/collection@0.73.1
  - @zag-js/utils@0.73.1
  - @zag-js/dismissable@0.73.1
  - @zag-js/dom-event@0.73.1
  - @zag-js/dom-query@0.73.1
  - @zag-js/form-utils@0.73.1
  - @zag-js/popper@0.73.1

## 0.73.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dismissable@0.73.0
  - @zag-js/anatomy@0.73.0
  - @zag-js/core@0.73.0
  - @zag-js/types@0.73.0
  - @zag-js/collection@0.73.0
  - @zag-js/utils@0.73.0
  - @zag-js/dom-event@0.73.0
  - @zag-js/dom-query@0.73.0
  - @zag-js/form-utils@0.73.0
  - @zag-js/popper@0.73.0

## 0.72.0

### Minor Changes

- [`831e941`](https://github.com/chakra-ui/zag/commit/831e941241d48f9345c4da0172e72956beed8b25) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose `multiple` and `disabled` in api to allow for designing
  custom UIs.

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.72.0
  - @zag-js/core@0.72.0
  - @zag-js/types@0.72.0
  - @zag-js/collection@0.72.0
  - @zag-js/utils@0.72.0
  - @zag-js/dismissable@0.72.0
  - @zag-js/dom-event@0.72.0
  - @zag-js/dom-query@0.72.0
  - @zag-js/form-utils@0.72.0
  - @zag-js/popper@0.72.0

## 0.71.0

### Minor Changes

- [`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - We no longer ship `src` files in the packages.

### Patch Changes

- Updated dependencies [[`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9)]:
  - @zag-js/core@0.71.0
  - @zag-js/anatomy@0.71.0
  - @zag-js/types@0.71.0
  - @zag-js/collection@0.71.0
  - @zag-js/utils@0.71.0
  - @zag-js/dismissable@0.71.0
  - @zag-js/dom-event@0.71.0
  - @zag-js/dom-query@0.71.0
  - @zag-js/form-utils@0.71.0
  - @zag-js/popper@0.71.0

## 0.70.0

### Minor Changes

- [`7a8b3ff`](https://github.com/chakra-ui/zag/commit/7a8b3ff2071eb1e92c4fedfd6e71269a3c56e22b) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for `deselectable` prop to allow deselecting the
  current value by clicking on the item.

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.70.0
  - @zag-js/core@0.70.0
  - @zag-js/types@0.70.0
  - @zag-js/collection@0.70.0
  - @zag-js/utils@0.70.0
  - @zag-js/dismissable@0.70.0
  - @zag-js/dom-event@0.70.0
  - @zag-js/dom-query@0.70.0
  - @zag-js/form-utils@0.70.0
  - @zag-js/popper@0.70.0

## 0.69.0

### Patch Changes

- Updated dependencies [[`bf57d7b`](https://github.com/chakra-ui/zag/commit/bf57d7b3933daf9974eaefc443da6f3c37706bb4)]:
  - @zag-js/dom-event@0.69.0
  - @zag-js/dom-query@0.69.0
  - @zag-js/dismissable@0.69.0
  - @zag-js/popper@0.69.0
  - @zag-js/anatomy@0.69.0
  - @zag-js/core@0.69.0
  - @zag-js/types@0.69.0
  - @zag-js/collection@0.69.0
  - @zag-js/utils@0.69.0
  - @zag-js/form-utils@0.69.0

## 0.68.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.68.1
  - @zag-js/core@0.68.1
  - @zag-js/types@0.68.1
  - @zag-js/collection@0.68.1
  - @zag-js/utils@0.68.1
  - @zag-js/dismissable@0.68.1
  - @zag-js/dom-event@0.68.1
  - @zag-js/dom-query@0.68.1
  - @zag-js/form-utils@0.68.1
  - @zag-js/popper@0.68.1

## 0.68.0

### Patch Changes

- Updated dependencies [[`74d1848`](https://github.com/chakra-ui/zag/commit/74d18489fb64d53539fc62e5cfce7c5906720254)]:
  - @zag-js/popper@0.68.0
  - @zag-js/anatomy@0.68.0
  - @zag-js/core@0.68.0
  - @zag-js/types@0.68.0
  - @zag-js/collection@0.68.0
  - @zag-js/utils@0.68.0
  - @zag-js/dismissable@0.68.0
  - @zag-js/dom-event@0.68.0
  - @zag-js/dom-query@0.68.0
  - @zag-js/form-utils@0.68.0

## 0.67.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.67.0
  - @zag-js/core@0.67.0
  - @zag-js/types@0.67.0
  - @zag-js/collection@0.67.0
  - @zag-js/utils@0.67.0
  - @zag-js/dismissable@0.67.0
  - @zag-js/dom-event@0.67.0
  - @zag-js/dom-query@0.67.0
  - @zag-js/form-utils@0.67.0
  - @zag-js/popper@0.67.0

## 0.66.1

### Patch Changes

- [`664fd91`](https://github.com/chakra-ui/zag/commit/664fd91ebd289ea7d698952b8d3176328e4d6e95) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix regression where select doesn't restore focus to trigger on
  keyboard selection

- Updated dependencies []:
  - @zag-js/anatomy@0.66.1
  - @zag-js/core@0.66.1
  - @zag-js/types@0.66.1
  - @zag-js/collection@0.66.1
  - @zag-js/utils@0.66.1
  - @zag-js/dismissable@0.66.1
  - @zag-js/dom-event@0.66.1
  - @zag-js/dom-query@0.66.1
  - @zag-js/form-utils@0.66.1
  - @zag-js/popper@0.66.1

## 0.66.0

### Patch Changes

- [`44628a1`](https://github.com/chakra-ui/zag/commit/44628a119e957e07d0bdd96f3ad84a3b4d1bbac7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor opening and selection to be based on click events rather
  than pointerdown/up cycles.

  This improves the usability and accessibility of the select component. It also fixes an issue where controlled
  multiple selects open state behaved unexpectedly.

- Updated dependencies [[`54094ab`](https://github.com/chakra-ui/zag/commit/54094ab5005301b1f00ce062a7298b2399fa2b31)]:
  - @zag-js/popper@0.66.0
  - @zag-js/dismissable@0.66.0
  - @zag-js/anatomy@0.66.0
  - @zag-js/core@0.66.0
  - @zag-js/types@0.66.0
  - @zag-js/collection@0.66.0
  - @zag-js/utils@0.66.0
  - @zag-js/dom-event@0.66.0
  - @zag-js/dom-query@0.66.0
  - @zag-js/form-utils@0.66.0

## 0.65.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.65.1
  - @zag-js/core@0.65.1
  - @zag-js/types@0.65.1
  - @zag-js/collection@0.65.1
  - @zag-js/utils@0.65.1
  - @zag-js/dismissable@0.65.1
  - @zag-js/dom-event@0.65.1
  - @zag-js/dom-query@0.65.1
  - @zag-js/form-utils@0.65.1
  - @zag-js/popper@0.65.1

## 0.65.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.65.0
  - @zag-js/core@0.65.0
  - @zag-js/types@0.65.0
  - @zag-js/collection@0.65.0
  - @zag-js/utils@0.65.0
  - @zag-js/dismissable@0.65.0
  - @zag-js/dom-event@0.65.0
  - @zag-js/dom-query@0.65.0
  - @zag-js/form-utils@0.65.0
  - @zag-js/popper@0.65.0

## 0.64.0

### Minor Changes

- [`c1a9ea7`](https://github.com/chakra-ui/zag/commit/c1a9ea763a7d74d31d63b57c2e2f66bd8deaf42b) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - BREAKING: Rename `Collection` class to `ListCollection` to better
  reflect its intent.

### Patch Changes

- Updated dependencies [[`c1a9ea7`](https://github.com/chakra-ui/zag/commit/c1a9ea763a7d74d31d63b57c2e2f66bd8deaf42b)]:
  - @zag-js/collection@0.64.0
  - @zag-js/anatomy@0.64.0
  - @zag-js/core@0.64.0
  - @zag-js/types@0.64.0
  - @zag-js/utils@0.64.0
  - @zag-js/dismissable@0.64.0
  - @zag-js/dom-event@0.64.0
  - @zag-js/dom-query@0.64.0
  - @zag-js/form-utils@0.64.0
  - @zag-js/popper@0.64.0

## 0.63.0

### Patch Changes

- Updated dependencies [[`ca437b9`](https://github.com/chakra-ui/zag/commit/ca437b94b49760742bad69aa57a3d6527219782a)]:
  - @zag-js/dom-query@0.63.0
  - @zag-js/dismissable@0.63.0
  - @zag-js/dom-event@0.63.0
  - @zag-js/popper@0.63.0
  - @zag-js/anatomy@0.63.0
  - @zag-js/core@0.63.0
  - @zag-js/types@0.63.0
  - @zag-js/collection@0.63.0
  - @zag-js/utils@0.63.0
  - @zag-js/form-utils@0.63.0

## 0.62.1

### Patch Changes

- Updated dependencies [[`5644790`](https://github.com/chakra-ui/zag/commit/564479081d37cd06bc38043fccf9c229379a1531)]:
  - @zag-js/core@0.62.1
  - @zag-js/anatomy@0.62.1
  - @zag-js/types@0.62.1
  - @zag-js/collection@0.62.1
  - @zag-js/utils@0.62.1
  - @zag-js/dismissable@0.62.1
  - @zag-js/dom-event@0.62.1
  - @zag-js/dom-query@0.62.1
  - @zag-js/form-utils@0.62.1
  - @zag-js/popper@0.62.1

## 0.62.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.62.0
  - @zag-js/core@0.62.0
  - @zag-js/types@0.62.0
  - @zag-js/collection@0.62.0
  - @zag-js/utils@0.62.0
  - @zag-js/dismissable@0.62.0
  - @zag-js/dom-event@0.62.0
  - @zag-js/dom-query@0.62.0
  - @zag-js/form-utils@0.62.0
  - @zag-js/popper@0.62.0

## 0.61.1

### Patch Changes

- [`338859e`](https://github.com/chakra-ui/zag/commit/338859e34ed669d33a55fa818ec234a35dc8cb5e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `closeOnSelect` could not be customized when
  `multiple` is set to `true`

- Updated dependencies []:
  - @zag-js/anatomy@0.61.1
  - @zag-js/core@0.61.1
  - @zag-js/types@0.61.1
  - @zag-js/collection@0.61.1
  - @zag-js/utils@0.61.1
  - @zag-js/dismissable@0.61.1
  - @zag-js/dom-event@0.61.1
  - @zag-js/dom-query@0.61.1
  - @zag-js/form-utils@0.61.1
  - @zag-js/popper@0.61.1

## 0.61.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.61.0
  - @zag-js/core@0.61.0
  - @zag-js/types@0.61.0
  - @zag-js/collection@0.61.0
  - @zag-js/utils@0.61.0
  - @zag-js/dismissable@0.61.0
  - @zag-js/dom-event@0.61.0
  - @zag-js/dom-query@0.61.0
  - @zag-js/form-utils@0.61.0
  - @zag-js/popper@0.61.0

## 0.60.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.60.0
  - @zag-js/anatomy@0.60.0
  - @zag-js/types@0.60.0
  - @zag-js/collection@0.60.0
  - @zag-js/utils@0.60.0
  - @zag-js/dismissable@0.60.0
  - @zag-js/dom-event@0.60.0
  - @zag-js/dom-query@0.60.0
  - @zag-js/form-utils@0.60.0
  - @zag-js/popper@0.60.0

## 0.59.0

### Minor Changes

- [`8fa3e08`](https://github.com/chakra-ui/zag/commit/8fa3e0800721ba5f84ca839386b96c1958158290) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for valueText part for rendering internal state value

### Patch Changes

- [#1625](https://github.com/chakra-ui/zag/pull/1625)
  [`1441d06`](https://github.com/chakra-ui/zag/commit/1441d06c03e0fc3958c8b25821b19db2398549dc) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve reliability of select and combobox by redesigning the
  collection interface

- Updated dependencies [[`1441d06`](https://github.com/chakra-ui/zag/commit/1441d06c03e0fc3958c8b25821b19db2398549dc)]:
  - @zag-js/collection@0.59.0
  - @zag-js/anatomy@0.59.0
  - @zag-js/core@0.59.0
  - @zag-js/types@0.59.0
  - @zag-js/utils@0.59.0
  - @zag-js/dismissable@0.59.0
  - @zag-js/dom-event@0.59.0
  - @zag-js/dom-query@0.59.0
  - @zag-js/form-utils@0.59.0
  - @zag-js/popper@0.59.0

## 0.58.3

### Patch Changes

- [#1622](https://github.com/chakra-ui/zag/pull/1622)
  [`f57eb81`](https://github.com/chakra-ui/zag/commit/f57eb81a06248449bf303bbdb7af83a0383d4f84) Thanks
  [@Jonas-C](https://github.com/Jonas-C)! - Expose `data-invalid` on Combobox and Select triggers

- [#1621](https://github.com/chakra-ui/zag/pull/1621)
  [`1f7ea87`](https://github.com/chakra-ui/zag/commit/1f7ea87a34e19f9bd2119a13a7d8b7a7498609e4) Thanks
  [@Jonas-C](https://github.com/Jonas-C)! - Expose `data-state` on `ItemText` for Combobox and Select

- Updated dependencies []:
  - @zag-js/anatomy@0.58.3
  - @zag-js/core@0.58.3
  - @zag-js/types@0.58.3
  - @zag-js/collection@0.58.3
  - @zag-js/utils@0.58.3
  - @zag-js/dismissable@0.58.3
  - @zag-js/dom-event@0.58.3
  - @zag-js/dom-query@0.58.3
  - @zag-js/form-utils@0.58.3
  - @zag-js/popper@0.58.3

## 0.58.2

### Patch Changes

- [`685e7a1`](https://github.com/chakra-ui/zag/commit/685e7a13db15fed3f388f176c87c12fdad267590) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Ensure form related components have the `required` property

- Updated dependencies []:
  - @zag-js/anatomy@0.58.2
  - @zag-js/core@0.58.2
  - @zag-js/types@0.58.2
  - @zag-js/collection@0.58.2
  - @zag-js/utils@0.58.2
  - @zag-js/dismissable@0.58.2
  - @zag-js/dom-event@0.58.2
  - @zag-js/dom-query@0.58.2
  - @zag-js/form-utils@0.58.2
  - @zag-js/popper@0.58.2

## 0.58.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.1
  - @zag-js/core@0.58.1
  - @zag-js/types@0.58.1
  - @zag-js/collection@0.58.1
  - @zag-js/utils@0.58.1
  - @zag-js/dismissable@0.58.1
  - @zag-js/dom-event@0.58.1
  - @zag-js/dom-query@0.58.1
  - @zag-js/form-utils@0.58.1
  - @zag-js/popper@0.58.1

## 0.58.0

### Minor Changes

- [`9216a62`](https://github.com/chakra-ui/zag/commit/9216a625e1be9f7dd169501515297a8214f12b93) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Ensure consistent application of form related properties like
  `invalid`, `required`, and `readOnly`
  - Export `Service` from all machines for use in Lit based components.

### Patch Changes

- Updated dependencies [[`9216a62`](https://github.com/chakra-ui/zag/commit/9216a625e1be9f7dd169501515297a8214f12b93)]:
  - @zag-js/dom-query@0.58.0
  - @zag-js/dismissable@0.58.0
  - @zag-js/dom-event@0.58.0
  - @zag-js/popper@0.58.0
  - @zag-js/anatomy@0.58.0
  - @zag-js/core@0.58.0
  - @zag-js/types@0.58.0
  - @zag-js/collection@0.58.0
  - @zag-js/utils@0.58.0
  - @zag-js/form-utils@0.58.0

## 0.57.0

### Minor Changes

- [`761f185`](https://github.com/chakra-ui/zag/commit/761f185bc0e3fa337fcde6d3eeaae8e4a00ac00b) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for selecting all values using `api.selectAll()`

### Patch Changes

- Updated dependencies [[`761f185`](https://github.com/chakra-ui/zag/commit/761f185bc0e3fa337fcde6d3eeaae8e4a00ac00b)]:
  - @zag-js/collection@0.57.0
  - @zag-js/dismissable@0.57.0
  - @zag-js/anatomy@0.57.0
  - @zag-js/core@0.57.0
  - @zag-js/types@0.57.0
  - @zag-js/utils@0.57.0
  - @zag-js/dom-event@0.57.0
  - @zag-js/dom-query@0.57.0
  - @zag-js/form-utils@0.57.0
  - @zag-js/popper@0.57.0

## 0.56.1

### Patch Changes

- [`09189fb`](https://github.com/chakra-ui/zag/commit/09189fbdc9a885ec4dfab46be1ce7263c74c5e29) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Ensure consistent handling of `readOnly` and `disabled` context
  properties

- Updated dependencies []:
  - @zag-js/anatomy@0.56.1
  - @zag-js/core@0.56.1
  - @zag-js/types@0.56.1
  - @zag-js/collection@0.56.1
  - @zag-js/utils@0.56.1
  - @zag-js/dismissable@0.56.1
  - @zag-js/dom-event@0.56.1
  - @zag-js/dom-query@0.56.1
  - @zag-js/form-utils@0.56.1
  - @zag-js/popper@0.56.1

## 0.56.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.56.0
  - @zag-js/core@0.56.0
  - @zag-js/types@0.56.0
  - @zag-js/collection@0.56.0
  - @zag-js/utils@0.56.0
  - @zag-js/dismissable@0.56.0
  - @zag-js/dom-event@0.56.0
  - @zag-js/dom-query@0.56.0
  - @zag-js/form-utils@0.56.0
  - @zag-js/popper@0.56.0

## 0.55.0

### Patch Changes

- [`5dca143`](https://github.com/chakra-ui/zag/commit/5dca1437d68878379210511304a2b29ff7b50165) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Add missing list part

- Updated dependencies []:
  - @zag-js/anatomy@0.55.0
  - @zag-js/core@0.55.0
  - @zag-js/types@0.55.0
  - @zag-js/collection@0.55.0
  - @zag-js/utils@0.55.0
  - @zag-js/dismissable@0.55.0
  - @zag-js/dom-event@0.55.0
  - @zag-js/dom-query@0.55.0
  - @zag-js/form-utils@0.55.0
  - @zag-js/popper@0.55.0

## 0.54.0

### Patch Changes

- Updated dependencies [[`590c177`](https://github.com/chakra-ui/zag/commit/590c1779f5208fb99114c872175e779508f2f96d)]:
  - @zag-js/core@0.54.0
  - @zag-js/anatomy@0.54.0
  - @zag-js/types@0.54.0
  - @zag-js/collection@0.54.0
  - @zag-js/utils@0.54.0
  - @zag-js/dismissable@0.54.0
  - @zag-js/dom-event@0.54.0
  - @zag-js/dom-query@0.54.0
  - @zag-js/form-utils@0.54.0
  - @zag-js/popper@0.54.0

## 0.53.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.53.0
  - @zag-js/core@0.53.0
  - @zag-js/types@0.53.0
  - @zag-js/collection@0.53.0
  - @zag-js/utils@0.53.0
  - @zag-js/dismissable@0.53.0
  - @zag-js/dom-event@0.53.0
  - @zag-js/dom-query@0.53.0
  - @zag-js/form-utils@0.53.0
  - @zag-js/popper@0.53.0

## 0.52.0

### Patch Changes

- Updated dependencies [[`390f2c0`](https://github.com/chakra-ui/zag/commit/390f2c0ae813c93ae8513c515295f8ca3be4c10b)]:
  - @zag-js/collection@0.52.0
  - @zag-js/anatomy@0.52.0
  - @zag-js/core@0.52.0
  - @zag-js/types@0.52.0
  - @zag-js/utils@0.52.0
  - @zag-js/dismissable@0.52.0
  - @zag-js/dom-event@0.52.0
  - @zag-js/dom-query@0.52.0
  - @zag-js/form-utils@0.52.0
  - @zag-js/popper@0.52.0

## 0.51.2

### Patch Changes

- [`70c2108`](https://github.com/chakra-ui/zag/commit/70c2108928746583687ac50ec51bc701c217ffdc) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where keydown event might not fire in React due to
  `nativeEvent` currentTarget not been set sometimes.

- Updated dependencies [[`62eb21b`](https://github.com/chakra-ui/zag/commit/62eb21b60355dd0645936baf4692315134e7488c),
  [`70c2108`](https://github.com/chakra-ui/zag/commit/70c2108928746583687ac50ec51bc701c217ffdc)]:
  - @zag-js/core@0.51.2
  - @zag-js/dom-event@0.51.2
  - @zag-js/dom-query@0.51.2
  - @zag-js/dismissable@0.51.2
  - @zag-js/popper@0.51.2
  - @zag-js/anatomy@0.51.2
  - @zag-js/types@0.51.2
  - @zag-js/collection@0.51.2
  - @zag-js/utils@0.51.2
  - @zag-js/form-utils@0.51.2

## 0.51.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.51.1
  - @zag-js/core@0.51.1
  - @zag-js/types@0.51.1
  - @zag-js/collection@0.51.1
  - @zag-js/utils@0.51.1
  - @zag-js/dismissable@0.51.1
  - @zag-js/dom-event@0.51.1
  - @zag-js/dom-query@0.51.1
  - @zag-js/form-utils@0.51.1
  - @zag-js/popper@0.51.1

## 0.51.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.51.0
  - @zag-js/core@0.51.0
  - @zag-js/types@0.51.0
  - @zag-js/collection@0.51.0
  - @zag-js/utils@0.51.0
  - @zag-js/dismissable@0.51.0
  - @zag-js/dom-event@0.51.0
  - @zag-js/dom-query@0.51.0
  - @zag-js/form-utils@0.51.0
  - @zag-js/popper@0.51.0

## 0.50.0

### Patch Changes

- Updated dependencies [[`8f325a8`](https://github.com/chakra-ui/zag/commit/8f325a8a966256c45410ed3e953d7f041d40b658),
  [`6784564`](https://github.com/chakra-ui/zag/commit/678456443f1ae958bb93bee8448e04a4ff2ce238)]:
  - @zag-js/collection@0.50.0
  - @zag-js/popper@0.50.0
  - @zag-js/anatomy@0.50.0
  - @zag-js/core@0.50.0
  - @zag-js/types@0.50.0
  - @zag-js/utils@0.50.0
  - @zag-js/dismissable@0.50.0
  - @zag-js/dom-event@0.50.0
  - @zag-js/dom-query@0.50.0
  - @zag-js/form-utils@0.50.0

## 0.49.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.49.0
  - @zag-js/anatomy@0.49.0
  - @zag-js/types@0.49.0
  - @zag-js/collection@0.49.0
  - @zag-js/utils@0.49.0
  - @zag-js/dismissable@0.49.0
  - @zag-js/dom-event@0.49.0
  - @zag-js/dom-query@0.49.0
  - @zag-js/form-utils@0.49.0
  - @zag-js/popper@0.49.0

## 0.48.0

### Minor Changes

- [#1431](https://github.com/chakra-ui/zag/pull/1431)
  [`80b97a9`](https://github.com/chakra-ui/zag/commit/80b97a907382f0cece781abeae2a462f9bfba686) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rename `loop` to `loopFocus` to better reflect its purpose

- [#1431](https://github.com/chakra-ui/zag/pull/1431)
  [`80b97a9`](https://github.com/chakra-ui/zag/commit/80b97a907382f0cece781abeae2a462f9bfba686) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove `selectOnBlur` to prevent accidental selection of options.
  Prefer explicit selection by user via click or enter key.

### Patch Changes

- Updated dependencies [[`ed0ee38`](https://github.com/chakra-ui/zag/commit/ed0ee38da9bea2ec7d7aa46ba5c1bc11d8dadb1d)]:
  - @zag-js/collection@0.48.0
  - @zag-js/anatomy@0.48.0
  - @zag-js/core@0.48.0
  - @zag-js/types@0.48.0
  - @zag-js/utils@0.48.0
  - @zag-js/dismissable@0.48.0
  - @zag-js/dom-event@0.48.0
  - @zag-js/dom-query@0.48.0
  - @zag-js/form-utils@0.48.0
  - @zag-js/popper@0.48.0

## 0.47.0

### Patch Changes

- [`30528d0`](https://github.com/chakra-ui/zag/commit/30528d04563aa428d044867ce40c3ccab7cf8b7b) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Prevent tab key interaction when the select is open. This keeps
  focus within the select and ensures keyboard interactions work consistently

- Updated dependencies []:
  - @zag-js/anatomy@0.47.0
  - @zag-js/core@0.47.0
  - @zag-js/types@0.47.0
  - @zag-js/collection@0.47.0
  - @zag-js/utils@0.47.0
  - @zag-js/dismissable@0.47.0
  - @zag-js/dom-event@0.47.0
  - @zag-js/dom-query@0.47.0
  - @zag-js/form-utils@0.47.0
  - @zag-js/mutation-observer@0.47.0
  - @zag-js/popper@0.47.0
  - @zag-js/visually-hidden@0.47.0

## 0.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.46.0
  - @zag-js/core@0.46.0
  - @zag-js/types@0.46.0
  - @zag-js/collection@0.46.0
  - @zag-js/utils@0.46.0
  - @zag-js/dismissable@0.46.0
  - @zag-js/dom-event@0.46.0
  - @zag-js/dom-query@0.46.0
  - @zag-js/form-utils@0.46.0
  - @zag-js/mutation-observer@0.46.0
  - @zag-js/popper@0.46.0
  - @zag-js/tabbable@0.46.0
  - @zag-js/visually-hidden@0.46.0

## 0.45.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.45.0
  - @zag-js/core@0.45.0
  - @zag-js/types@0.45.0
  - @zag-js/collection@0.45.0
  - @zag-js/utils@0.45.0
  - @zag-js/dismissable@0.45.0
  - @zag-js/dom-event@0.45.0
  - @zag-js/dom-query@0.45.0
  - @zag-js/form-utils@0.45.0
  - @zag-js/mutation-observer@0.45.0
  - @zag-js/popper@0.45.0
  - @zag-js/tabbable@0.45.0
  - @zag-js/visually-hidden@0.45.0

## 0.44.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.44.0
  - @zag-js/core@0.44.0
  - @zag-js/types@0.44.0
  - @zag-js/collection@0.44.0
  - @zag-js/utils@0.44.0
  - @zag-js/dismissable@0.44.0
  - @zag-js/dom-event@0.44.0
  - @zag-js/dom-query@0.44.0
  - @zag-js/form-utils@0.44.0
  - @zag-js/mutation-observer@0.44.0
  - @zag-js/popper@0.44.0
  - @zag-js/tabbable@0.44.0
  - @zag-js/visually-hidden@0.44.0

## 0.43.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.43.0
  - @zag-js/core@0.43.0
  - @zag-js/types@0.43.0
  - @zag-js/collection@0.43.0
  - @zag-js/utils@0.43.0
  - @zag-js/dismissable@0.43.0
  - @zag-js/dom-event@0.43.0
  - @zag-js/dom-query@0.43.0
  - @zag-js/form-utils@0.43.0
  - @zag-js/mutation-observer@0.43.0
  - @zag-js/popper@0.43.0
  - @zag-js/tabbable@0.43.0
  - @zag-js/visually-hidden@0.43.0

## 0.42.0

### Patch Changes

- Updated dependencies [[`6122eee`](https://github.com/chakra-ui/zag/commit/6122eee55632899cbaa3cb5505625a25df57f7ce),
  [`c55ff29`](https://github.com/chakra-ui/zag/commit/c55ff297a408779232146953daa0b5aba6e14d9e)]:
  - @zag-js/dom-event@0.42.0
  - @zag-js/tabbable@0.42.0
  - @zag-js/dismissable@0.42.0
  - @zag-js/anatomy@0.42.0
  - @zag-js/core@0.42.0
  - @zag-js/types@0.42.0
  - @zag-js/collection@0.42.0
  - @zag-js/utils@0.42.0
  - @zag-js/dom-query@0.42.0
  - @zag-js/form-utils@0.42.0
  - @zag-js/mutation-observer@0.42.0
  - @zag-js/popper@0.42.0
  - @zag-js/visually-hidden@0.42.0

## 0.41.0

### Patch Changes

- [`b55cf5a`](https://github.com/chakra-ui/zag/commit/b55cf5ac663dc3f37610150a7399f02dccf4d518) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue where select doesn't work in forms when
  `readOnly: true` is set
  - Fix issue where initial value was not synced with hidden select element
- Updated dependencies [[`e47d60d`](https://github.com/chakra-ui/zag/commit/e47d60d2d9357eb24331d12f330d46e2f545f45d)]:
  - @zag-js/dismissable@0.41.0
  - @zag-js/anatomy@0.41.0
  - @zag-js/core@0.41.0
  - @zag-js/types@0.41.0
  - @zag-js/collection@0.41.0
  - @zag-js/utils@0.41.0
  - @zag-js/dom-event@0.41.0
  - @zag-js/dom-query@0.41.0
  - @zag-js/form-utils@0.41.0
  - @zag-js/mutation-observer@0.41.0
  - @zag-js/popper@0.41.0
  - @zag-js/tabbable@0.41.0
  - @zag-js/visually-hidden@0.41.0

## 0.40.0

### Minor Changes

- [`04a3b36`](https://github.com/chakra-ui/zag/commit/04a3b369bcfe644b3e408d490fd9b82ead66bee2) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `data-placement` to the select content to make it easier to
  style

- [`5c185d4`](https://github.com/chakra-ui/zag/commit/5c185d4fb85202db40fe21f4c8e297a5fbb17874) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add support for `scrollToIndexFn` to be used with virtualization
  libraries
  - Add support for `highlightedIndex` in the `onHighlightChange` callback

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.40.0
  - @zag-js/core@0.40.0
  - @zag-js/types@0.40.0
  - @zag-js/collection@0.40.0
  - @zag-js/utils@0.40.0
  - @zag-js/dismissable@0.40.0
  - @zag-js/dom-event@0.40.0
  - @zag-js/dom-query@0.40.0
  - @zag-js/form-utils@0.40.0
  - @zag-js/mutation-observer@0.40.0
  - @zag-js/popper@0.40.0
  - @zag-js/tabbable@0.40.0
  - @zag-js/visually-hidden@0.40.0

## 0.39.0

### Patch Changes

- [`ce1975a`](https://github.com/chakra-ui/zag/commit/ce1975a7a3335710b8863c370ffc168d108decca) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where multiple select doesn't work correctly in forms.

- Updated dependencies [[`27f9ec0`](https://github.com/chakra-ui/zag/commit/27f9ec0812f19228921158885107ed43d559544a),
  [`565a7e4`](https://github.com/chakra-ui/zag/commit/565a7e46070edb7bb2a39ed9d065dcaee418db83)]:
  - @zag-js/dismissable@0.39.0
  - @zag-js/popper@0.39.0
  - @zag-js/anatomy@0.39.0
  - @zag-js/core@0.39.0
  - @zag-js/types@0.39.0
  - @zag-js/collection@0.39.0
  - @zag-js/utils@0.39.0
  - @zag-js/dom-event@0.39.0
  - @zag-js/dom-query@0.39.0
  - @zag-js/form-utils@0.39.0
  - @zag-js/mutation-observer@0.39.0
  - @zag-js/tabbable@0.39.0
  - @zag-js/visually-hidden@0.39.0

## 0.38.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.38.1
  - @zag-js/core@0.38.1
  - @zag-js/types@0.38.1
  - @zag-js/collection@0.38.1
  - @zag-js/utils@0.38.1
  - @zag-js/dismissable@0.38.1
  - @zag-js/dom-event@0.38.1
  - @zag-js/dom-query@0.38.1
  - @zag-js/form-utils@0.38.1
  - @zag-js/mutation-observer@0.38.1
  - @zag-js/popper@0.38.1
  - @zag-js/tabbable@0.38.1
  - @zag-js/visually-hidden@0.38.1

## 0.38.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.38.0
  - @zag-js/core@0.38.0
  - @zag-js/types@0.38.0
  - @zag-js/collection@0.38.0
  - @zag-js/utils@0.38.0
  - @zag-js/dismissable@0.38.0
  - @zag-js/dom-event@0.38.0
  - @zag-js/dom-query@0.38.0
  - @zag-js/form-utils@0.38.0
  - @zag-js/mutation-observer@0.38.0
  - @zag-js/popper@0.38.0
  - @zag-js/tabbable@0.38.0
  - @zag-js/visually-hidden@0.38.0

## 0.37.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.37.3
  - @zag-js/core@0.37.3
  - @zag-js/types@0.37.3
  - @zag-js/collection@0.37.3
  - @zag-js/utils@0.37.3
  - @zag-js/dismissable@0.37.3
  - @zag-js/dom-event@0.37.3
  - @zag-js/dom-query@0.37.3
  - @zag-js/form-utils@0.37.3
  - @zag-js/mutation-observer@0.37.3
  - @zag-js/popper@0.37.3
  - @zag-js/tabbable@0.37.3
  - @zag-js/visually-hidden@0.37.3

## 0.37.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.37.2
  - @zag-js/core@0.37.2
  - @zag-js/types@0.37.2
  - @zag-js/collection@0.37.2
  - @zag-js/utils@0.37.2
  - @zag-js/dismissable@0.37.2
  - @zag-js/dom-event@0.37.2
  - @zag-js/dom-query@0.37.2
  - @zag-js/form-utils@0.37.2
  - @zag-js/mutation-observer@0.37.2
  - @zag-js/popper@0.37.2
  - @zag-js/tabbable@0.37.2
  - @zag-js/visually-hidden@0.37.2

## 0.37.1

### Patch Changes

- [`d9d5263`](https://github.com/chakra-ui/zag/commit/d9d52636fbd3a731a4764b865ac82afd4f163baf) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose `splitProps` function to improve DX of creating custom
  components on top of Zag.js

- Updated dependencies []:
  - @zag-js/anatomy@0.37.1
  - @zag-js/core@0.37.1
  - @zag-js/types@0.37.1
  - @zag-js/collection@0.37.1
  - @zag-js/utils@0.37.1
  - @zag-js/dismissable@0.37.1
  - @zag-js/dom-event@0.37.1
  - @zag-js/dom-query@0.37.1
  - @zag-js/form-utils@0.37.1
  - @zag-js/mutation-observer@0.37.1
  - @zag-js/popper@0.37.1
  - @zag-js/tabbable@0.37.1
  - @zag-js/visually-hidden@0.37.1

## 0.37.0

### Patch Changes

- Updated dependencies [[`2a024fb`](https://github.com/chakra-ui/zag/commit/2a024fbd2e98343218d4d658e91f1d8c751e1a4d)]:
  - @zag-js/types@0.37.0
  - @zag-js/dom-event@0.37.0
  - @zag-js/dismissable@0.37.0
  - @zag-js/anatomy@0.37.0
  - @zag-js/core@0.37.0
  - @zag-js/collection@0.37.0
  - @zag-js/utils@0.37.0
  - @zag-js/dom-query@0.37.0
  - @zag-js/form-utils@0.37.0
  - @zag-js/mutation-observer@0.37.0
  - @zag-js/popper@0.37.0
  - @zag-js/tabbable@0.37.0
  - @zag-js/visually-hidden@0.37.0

## 0.36.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.3
  - @zag-js/core@0.36.3
  - @zag-js/types@0.36.3
  - @zag-js/collection@0.36.3
  - @zag-js/utils@0.36.3
  - @zag-js/dismissable@0.36.3
  - @zag-js/dom-event@0.36.3
  - @zag-js/dom-query@0.36.3
  - @zag-js/form-utils@0.36.3
  - @zag-js/mutation-observer@0.36.3
  - @zag-js/popper@0.36.3
  - @zag-js/tabbable@0.36.3
  - @zag-js/visually-hidden@0.36.3

## 0.36.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.2
  - @zag-js/core@0.36.2
  - @zag-js/types@0.36.2
  - @zag-js/collection@0.36.2
  - @zag-js/utils@0.36.2
  - @zag-js/dismissable@0.36.2
  - @zag-js/dom-event@0.36.2
  - @zag-js/dom-query@0.36.2
  - @zag-js/form-utils@0.36.2
  - @zag-js/mutation-observer@0.36.2
  - @zag-js/popper@0.36.2
  - @zag-js/tabbable@0.36.2
  - @zag-js/visually-hidden@0.36.2

## 0.36.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.1
  - @zag-js/core@0.36.1
  - @zag-js/types@0.36.1
  - @zag-js/collection@0.36.1
  - @zag-js/utils@0.36.1
  - @zag-js/dismissable@0.36.1
  - @zag-js/dom-event@0.36.1
  - @zag-js/dom-query@0.36.1
  - @zag-js/form-utils@0.36.1
  - @zag-js/mutation-observer@0.36.1
  - @zag-js/popper@0.36.1
  - @zag-js/tabbable@0.36.1
  - @zag-js/visually-hidden@0.36.1

## 0.36.0

### Minor Changes

- [`6671d75`](https://github.com/chakra-ui/zag/commit/6671d7539a647827e685b235d72aec477cc51765) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Extend tree view parts

### Patch Changes

- [`d875e55`](https://github.com/chakra-ui/zag/commit/d875e551a1aed480901d6b2d3efa3aa5263986f0) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Refactor scroll utilities to safely handle `null` element values in
  test environment.

- Updated dependencies []:
  - @zag-js/dismissable@0.36.0
  - @zag-js/anatomy@0.36.0
  - @zag-js/core@0.36.0
  - @zag-js/types@0.36.0
  - @zag-js/collection@0.36.0
  - @zag-js/utils@0.36.0
  - @zag-js/dom-event@0.36.0
  - @zag-js/dom-query@0.36.0
  - @zag-js/form-utils@0.36.0
  - @zag-js/mutation-observer@0.36.0
  - @zag-js/popper@0.36.0
  - @zag-js/tabbable@0.36.0
  - @zag-js/visually-hidden@0.36.0

## 0.35.0

### Minor Changes

- [`3881f34`](https://github.com/chakra-ui/zag/commit/3881f34622d7a6067e7a2e4eecbe83fa778bdb9e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for `open.controlled` in the machine context as a way
  to fully control the machine's open state programmatically.

### Patch Changes

- [`374c065`](https://github.com/chakra-ui/zag/commit/374c0659fcb53f04fa403bc287dd0b8b092d4207) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where scrolling into view could result in scrolling the
  body element.

- [#1202](https://github.com/chakra-ui/zag/pull/1202)
  [`ca1e9df`](https://github.com/chakra-ui/zag/commit/ca1e9df907934e77a52b532b9d5460d61584394a) Thanks
  [@erm1116](https://github.com/erm1116)! - Fix issue where item group's label `id` pointed to the wrong element

- [#1227](https://github.com/chakra-ui/zag/pull/1227)
  [`99c5a68`](https://github.com/chakra-ui/zag/commit/99c5a68890058b26f1d39ac25081ab8d3a6a96b6) Thanks
  [@erm1116](https://github.com/erm1116)! - Expose `api.collection` for better control over the collection of items in
  combobox.

- [#1215](https://github.com/chakra-ui/zag/pull/1215)
  [`fa82362`](https://github.com/chakra-ui/zag/commit/fa82362a199739a95e6f0d36fb382f8d92a07947) Thanks
  [@remonke](https://github.com/remonke)! - Fix issue where select uses the incorrect `id` for `aria-activedecesendant`
  field

- Updated dependencies [[`0216161`](https://github.com/chakra-ui/zag/commit/0216161fd3d429409abc96941d33a0c333ef8d36),
  [`d206b3a`](https://github.com/chakra-ui/zag/commit/d206b3a9df7f375da640e12590939a7994f41b9e)]:
  - @zag-js/core@0.35.0
  - @zag-js/popper@0.35.0
  - @zag-js/anatomy@0.35.0
  - @zag-js/types@0.35.0
  - @zag-js/collection@0.35.0
  - @zag-js/utils@0.35.0
  - @zag-js/dismissable@0.35.0
  - @zag-js/dom-event@0.35.0
  - @zag-js/dom-query@0.35.0
  - @zag-js/form-utils@0.35.0
  - @zag-js/mutation-observer@0.35.0
  - @zag-js/tabbable@0.35.0
  - @zag-js/visually-hidden@0.35.0

## 0.34.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.34.0
  - @zag-js/core@0.34.0
  - @zag-js/types@0.34.0
  - @zag-js/collection@0.34.0
  - @zag-js/utils@0.34.0
  - @zag-js/dismissable@0.34.0
  - @zag-js/dom-event@0.34.0
  - @zag-js/dom-query@0.34.0
  - @zag-js/form-utils@0.34.0
  - @zag-js/mutation-observer@0.34.0
  - @zag-js/popper@0.34.0
  - @zag-js/tabbable@0.34.0
  - @zag-js/visually-hidden@0.34.0

## 0.33.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.33.2
  - @zag-js/core@0.33.2
  - @zag-js/types@0.33.2
  - @zag-js/collection@0.33.2
  - @zag-js/utils@0.33.2
  - @zag-js/dismissable@0.33.2
  - @zag-js/dom-event@0.33.2
  - @zag-js/dom-query@0.33.2
  - @zag-js/form-utils@0.33.2
  - @zag-js/mutation-observer@0.33.2
  - @zag-js/popper@0.33.2
  - @zag-js/tabbable@0.33.2
  - @zag-js/visually-hidden@0.33.2

## 0.33.1

### Patch Changes

- [#1183](https://github.com/chakra-ui/zag/pull/1183)
  [`d5d2f7f`](https://github.com/chakra-ui/zag/commit/d5d2f7f3e21091221da741766da75ccc594fafec) Thanks
  [@iNetJoJo](https://github.com/iNetJoJo)! - Add data-disabled, data-invalid, aria-invalid, data-readonly to
  indicatorProps for Select

- Updated dependencies []:
  - @zag-js/core@0.33.1
  - @zag-js/anatomy@0.33.1
  - @zag-js/types@0.33.1
  - @zag-js/collection@0.33.1
  - @zag-js/utils@0.33.1
  - @zag-js/dismissable@0.33.1
  - @zag-js/dom-event@0.33.1
  - @zag-js/dom-query@0.33.1
  - @zag-js/form-utils@0.33.1
  - @zag-js/mutation-observer@0.33.1
  - @zag-js/popper@0.33.1
  - @zag-js/tabbable@0.33.1
  - @zag-js/visually-hidden@0.33.1

## 0.33.0

### Patch Changes

- [`c7141e8`](https://github.com/chakra-ui/zag/commit/c7141e8b458c5ac95b39b38a3cd6dbd2987403c8) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue on touch devices where selecting an item within
  combobox, menu, select triggers click event on element behind the portalled content.

- Updated dependencies [[`7872cdf`](https://github.com/chakra-ui/zag/commit/7872cdf8aeb28b9a30cd4a016bd12e5366054511)]:
  - @zag-js/core@0.33.0
  - @zag-js/anatomy@0.33.0
  - @zag-js/types@0.33.0
  - @zag-js/collection@0.33.0
  - @zag-js/utils@0.33.0
  - @zag-js/dismissable@0.33.0
  - @zag-js/dom-event@0.33.0
  - @zag-js/dom-query@0.33.0
  - @zag-js/form-utils@0.33.0
  - @zag-js/mutation-observer@0.33.0
  - @zag-js/popper@0.33.0
  - @zag-js/tabbable@0.33.0
  - @zag-js/visually-hidden@0.33.0

## 0.32.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.32.1
  - @zag-js/core@0.32.1
  - @zag-js/types@0.32.1
  - @zag-js/collection@0.32.1
  - @zag-js/utils@0.32.1
  - @zag-js/dismissable@0.32.1
  - @zag-js/dom-event@0.32.1
  - @zag-js/dom-query@0.32.1
  - @zag-js/form-utils@0.32.1
  - @zag-js/mutation-observer@0.32.1
  - @zag-js/popper@0.32.1
  - @zag-js/tabbable@0.32.1
  - @zag-js/visually-hidden@0.32.1

## 0.32.0

### Patch Changes

- Updated dependencies [[`651346b`](https://github.com/chakra-ui/zag/commit/651346b1cd280b3882253425e9054caf985f83a7)]:
  - @zag-js/collection@0.32.0
  - @zag-js/anatomy@0.32.0
  - @zag-js/core@0.32.0
  - @zag-js/types@0.32.0
  - @zag-js/utils@0.32.0
  - @zag-js/dismissable@0.32.0
  - @zag-js/dom-event@0.32.0
  - @zag-js/dom-query@0.32.0
  - @zag-js/form-utils@0.32.0
  - @zag-js/mutation-observer@0.32.0
  - @zag-js/popper@0.32.0
  - @zag-js/tabbable@0.32.0
  - @zag-js/visually-hidden@0.32.0

## 0.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.31.1
  - @zag-js/core@0.31.1
  - @zag-js/types@0.31.1
  - @zag-js/collection@0.31.1
  - @zag-js/utils@0.31.1
  - @zag-js/dismissable@0.31.1
  - @zag-js/dom-event@0.31.1
  - @zag-js/dom-query@0.31.1
  - @zag-js/form-utils@0.31.1
  - @zag-js/mutation-observer@0.31.1
  - @zag-js/popper@0.31.1
  - @zag-js/tabbable@0.31.1
  - @zag-js/visually-hidden@0.31.1

## 0.31.0

### Patch Changes

- Updated dependencies [[`1b636579`](https://github.com/chakra-ui/zag/commit/1b63657923c69350e2f148e3ab9f22bc384af4a4)]:
  - @zag-js/popper@0.31.0
  - @zag-js/anatomy@0.31.0
  - @zag-js/core@0.31.0
  - @zag-js/types@0.31.0
  - @zag-js/collection@0.31.0
  - @zag-js/utils@0.31.0
  - @zag-js/dismissable@0.31.0
  - @zag-js/dom-event@0.31.0
  - @zag-js/dom-query@0.31.0
  - @zag-js/form-utils@0.31.0
  - @zag-js/mutation-observer@0.31.0
  - @zag-js/tabbable@0.31.0
  - @zag-js/visually-hidden@0.31.0

## 0.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.30.0
  - @zag-js/core@0.30.0
  - @zag-js/types@0.30.0
  - @zag-js/collection@0.30.0
  - @zag-js/utils@0.30.0
  - @zag-js/dismissable@0.30.0
  - @zag-js/dom-event@0.30.0
  - @zag-js/dom-query@0.30.0
  - @zag-js/form-utils@0.30.0
  - @zag-js/mutation-observer@0.30.0
  - @zag-js/popper@0.30.0
  - @zag-js/tabbable@0.30.0
  - @zag-js/visually-hidden@0.30.0

## 0.29.0

### Minor Changes

- [`b34c87f3`](https://github.com/chakra-ui/zag/commit/b34c87f30dd2803fa42551eac135b712814d661c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose more internal for better DX when building component
  libraries.

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.29.0
  - @zag-js/core@0.29.0
  - @zag-js/types@0.29.0
  - @zag-js/collection@0.29.0
  - @zag-js/utils@0.29.0
  - @zag-js/dismissable@0.29.0
  - @zag-js/dom-event@0.29.0
  - @zag-js/dom-query@0.29.0
  - @zag-js/form-utils@0.29.0
  - @zag-js/mutation-observer@0.29.0
  - @zag-js/popper@0.29.0
  - @zag-js/tabbable@0.29.0
  - @zag-js/visually-hidden@0.29.0

## 0.28.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.28.1
  - @zag-js/core@0.28.1
  - @zag-js/types@0.28.1
  - @zag-js/collection@0.28.1
  - @zag-js/utils@0.28.1
  - @zag-js/dismissable@0.28.1
  - @zag-js/dom-event@0.28.1
  - @zag-js/dom-query@0.28.1
  - @zag-js/form-utils@0.28.1
  - @zag-js/mutation-observer@0.28.1
  - @zag-js/popper@0.28.1
  - @zag-js/tabbable@0.28.1
  - @zag-js/visually-hidden@0.28.1

## 0.28.0

### Patch Changes

- [#954](https://github.com/chakra-ui/zag/pull/954)
  [`19b182ca`](https://github.com/chakra-ui/zag/commit/19b182ca73e97582938ae176ea16a1f191a7a505) Thanks
  [@acd02](https://github.com/acd02)! - fix: select machine

- Updated dependencies [[`e433b3ee`](https://github.com/chakra-ui/zag/commit/e433b3ee5b49a1099b8be2df99a4a5056fc1ecfd)]:
  - @zag-js/utils@0.28.0
  - @zag-js/core@0.28.0
  - @zag-js/dismissable@0.28.0
  - @zag-js/popper@0.28.0
  - @zag-js/anatomy@0.28.0
  - @zag-js/types@0.28.0
  - @zag-js/collection@0.28.0
  - @zag-js/dom-event@0.28.0
  - @zag-js/dom-query@0.28.0
  - @zag-js/form-utils@0.28.0
  - @zag-js/mutation-observer@0.28.0
  - @zag-js/tabbable@0.28.0
  - @zag-js/visually-hidden@0.28.0

## 0.27.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.27.1
  - @zag-js/core@0.27.1
  - @zag-js/types@0.27.1
  - @zag-js/collection@0.27.1
  - @zag-js/utils@0.27.1
  - @zag-js/dismissable@0.27.1
  - @zag-js/dom-event@0.27.1
  - @zag-js/dom-query@0.27.1
  - @zag-js/form-utils@0.27.1
  - @zag-js/mutation-observer@0.27.1
  - @zag-js/popper@0.27.1
  - @zag-js/tabbable@0.27.1
  - @zag-js/visually-hidden@0.27.1

## 0.27.0

### Patch Changes

- [`3f7ea393`](https://github.com/chakra-ui/zag/commit/3f7ea3936cb86231a105f5d919aff44ddaea60e1) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `collection` is not returned in the `api`

- Updated dependencies [[`152b0a78`](https://github.com/chakra-ui/zag/commit/152b0a78b6ba18442f38164ce90789bc243f6e00)]:
  - @zag-js/core@0.27.0
  - @zag-js/anatomy@0.27.0
  - @zag-js/types@0.27.0
  - @zag-js/collection@0.27.0
  - @zag-js/utils@0.27.0
  - @zag-js/dismissable@0.27.0
  - @zag-js/dom-event@0.27.0
  - @zag-js/dom-query@0.27.0
  - @zag-js/form-utils@0.27.0
  - @zag-js/mutation-observer@0.27.0
  - @zag-js/popper@0.27.0
  - @zag-js/tabbable@0.27.0
  - @zag-js/visually-hidden@0.27.0

## 0.26.0

### Patch Changes

- [`041a9e00`](https://github.com/chakra-ui/zag/commit/041a9e00e503ce62a198db45ea7b757de7c39263) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `dir` attribute was not applied to all element
  parts

- Updated dependencies []:
  - @zag-js/anatomy@0.26.0
  - @zag-js/core@0.26.0
  - @zag-js/types@0.26.0
  - @zag-js/collection@0.26.0
  - @zag-js/utils@0.26.0
  - @zag-js/dismissable@0.26.0
  - @zag-js/dom-event@0.26.0
  - @zag-js/dom-query@0.26.0
  - @zag-js/form-utils@0.26.0
  - @zag-js/mutation-observer@0.26.0
  - @zag-js/popper@0.26.0
  - @zag-js/tabbable@0.26.0
  - @zag-js/visually-hidden@0.26.0

## 0.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.25.0
  - @zag-js/core@0.25.0
  - @zag-js/types@0.25.0
  - @zag-js/collection@0.25.0
  - @zag-js/utils@0.25.0
  - @zag-js/dismissable@0.25.0
  - @zag-js/dom-event@0.25.0
  - @zag-js/dom-query@0.25.0
  - @zag-js/form-utils@0.25.0
  - @zag-js/mutation-observer@0.25.0
  - @zag-js/popper@0.25.0
  - @zag-js/tabbable@0.25.0
  - @zag-js/visually-hidden@0.25.0

## 0.24.0

### Minor Changes

- [`51712f4b`](https://github.com/chakra-ui/zag/commit/51712f4b22fe977bc02dabeda0350cdce5772619) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rename `api.setPositioning` to `api.reposition`

### Patch Changes

- Updated dependencies [[`51712f4b`](https://github.com/chakra-ui/zag/commit/51712f4b22fe977bc02dabeda0350cdce5772619)]:
  - @zag-js/popper@0.24.0
  - @zag-js/anatomy@0.24.0
  - @zag-js/core@0.24.0
  - @zag-js/types@0.24.0
  - @zag-js/collection@0.24.0
  - @zag-js/utils@0.24.0
  - @zag-js/dismissable@0.24.0
  - @zag-js/dom-event@0.24.0
  - @zag-js/dom-query@0.24.0
  - @zag-js/form-utils@0.24.0
  - @zag-js/mutation-observer@0.24.0
  - @zag-js/tabbable@0.24.0
  - @zag-js/visually-hidden@0.24.0

## 0.23.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.23.0
  - @zag-js/core@0.23.0
  - @zag-js/types@0.23.0
  - @zag-js/collection@0.23.0
  - @zag-js/utils@0.23.0
  - @zag-js/dismissable@0.23.0
  - @zag-js/dom-event@0.23.0
  - @zag-js/dom-query@0.23.0
  - @zag-js/form-utils@0.23.0
  - @zag-js/mutation-observer@0.23.0
  - @zag-js/popper@0.23.0
  - @zag-js/tabbable@0.23.0
  - @zag-js/visually-hidden@0.23.0

## 0.22.0

### Minor Changes

- [`fccc9de5`](https://github.com/chakra-ui/zag/commit/fccc9de5be5534967c44379e8eb5d316d6828b38) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for repositining the content

### Patch Changes

- Updated dependencies [[`6d439ac2`](https://github.com/chakra-ui/zag/commit/6d439ac2171d3158e8ba43dcc35f84e52707dae6)]:
  - @zag-js/dismissable@0.22.0
  - @zag-js/anatomy@0.22.0
  - @zag-js/core@0.22.0
  - @zag-js/types@0.22.0
  - @zag-js/collection@0.22.0
  - @zag-js/utils@0.22.0
  - @zag-js/dom-event@0.22.0
  - @zag-js/dom-query@0.22.0
  - @zag-js/form-utils@0.22.0
  - @zag-js/mutation-observer@0.22.0
  - @zag-js/popper@0.22.0
  - @zag-js/tabbable@0.22.0
  - @zag-js/visually-hidden@0.22.0

## 0.21.0

### Minor Changes

- [#882](https://github.com/chakra-ui/zag/pull/882)
  [`fd71ad98`](https://github.com/chakra-ui/zag/commit/fd71ad98660fce3dd06c6dc2fa01e913ae7c3992) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Refactor component anatomy to use consistent naming convention
  across all machines.
  - **Accordion**
    - `getTriggerProps` => `getItemTriggerProps`
    - `getContentProps` => `getItemContentProps`

  - **Radio**
    - `getRadioProps` => `getItemProps`
    - `getRadioControlProps` => `getItemControlProps`
    - `getRadioLabelProps` => `getItemTextProps`
    - `getRatingState` => `getItemState`
    - `getRatingProps` => `getItemProps`

  - **TagsInput**
    - `getTagProps` => `getItemProps`
    - `getTagDeleteTriggerProps` => `getItemDeleteTriggerProps`
    - `getTagInputProps` => `getItemInputProps`

  - **Toggle Group**
    - `getToggleProps` => `getItemProps`
  - **ToggleGroup**: Allow deselecting item when `multiple` is `false`.
  - Add indicator part to some components for ease of styling. Added `AccordionItemIndicator`, `SelectIndicator`,
    `MenuIndicator`, `PopoverIndicator`

### Patch Changes

- Updated dependencies [[`e9d425c4`](https://github.com/chakra-ui/zag/commit/e9d425c427e0b9386680c8e7906f71a8c9a45978),
  [`c2804903`](https://github.com/chakra-ui/zag/commit/c2804903811a29d4acfb697c8a098c74b2a5688b)]:
  - @zag-js/popper@0.21.0
  - @zag-js/collection@0.21.0
  - @zag-js/anatomy@0.21.0
  - @zag-js/core@0.21.0
  - @zag-js/types@0.21.0
  - @zag-js/utils@0.21.0
  - @zag-js/dismissable@0.21.0
  - @zag-js/dom-event@0.21.0
  - @zag-js/dom-query@0.21.0
  - @zag-js/form-utils@0.21.0
  - @zag-js/mutation-observer@0.21.0
  - @zag-js/tabbable@0.21.0
  - @zag-js/visually-hidden@0.21.0

## 0.20.0

### Minor Changes

- [#862](https://github.com/chakra-ui/zag/pull/862)
  [`9a3a82f0`](https://github.com/chakra-ui/zag/commit/9a3a82f0b3738beda59c313fafd51360e6b0322f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - BREAKING: Unify all callbacks to follow a consistent naming
  convention

### Patch Changes

- [`942db6ca`](https://github.com/chakra-ui/zag/commit/942db6caf9f699d6af56929c835b10ae80cfbc85) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove toggle machine

- Updated dependencies [[`9a3a82f0`](https://github.com/chakra-ui/zag/commit/9a3a82f0b3738beda59c313fafd51360e6b0322f),
  [`942db6ca`](https://github.com/chakra-ui/zag/commit/942db6caf9f699d6af56929c835b10ae80cfbc85)]:
  - @zag-js/types@0.20.0
  - @zag-js/anatomy@0.20.0
  - @zag-js/core@0.20.0
  - @zag-js/collection@0.20.0
  - @zag-js/utils@0.20.0
  - @zag-js/dismissable@0.20.0
  - @zag-js/dom-event@0.20.0
  - @zag-js/dom-query@0.20.0
  - @zag-js/form-utils@0.20.0
  - @zag-js/mutation-observer@0.20.0
  - @zag-js/popper@0.20.0
  - @zag-js/tabbable@0.20.0
  - @zag-js/visually-hidden@0.20.0

## 0.19.1

### Patch Changes

- [`f5dff3f4`](https://github.com/chakra-ui/zag/commit/f5dff3f4e1a13d5315d3bcfcc1295952b46e4016) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve generic usage across api and context

- [`617f0dd8`](https://github.com/chakra-ui/zag/commit/617f0dd8587e1903410a461538e6fad9de245ad8) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Export `CollectionItem` from select and combobox

- [`f5dff3f4`](https://github.com/chakra-ui/zag/commit/f5dff3f4e1a13d5315d3bcfcc1295952b46e4016) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where change callbacks could be executed excessively
  when no value changed.

- Updated dependencies [[`f5dff3f4`](https://github.com/chakra-ui/zag/commit/f5dff3f4e1a13d5315d3bcfcc1295952b46e4016),
  [`3f0b6a19`](https://github.com/chakra-ui/zag/commit/3f0b6a19dcf9779846efb2bc093235299301bbdb)]:
  - @zag-js/collection@0.19.1
  - @zag-js/utils@0.19.1
  - @zag-js/core@0.19.1
  - @zag-js/dismissable@0.19.1
  - @zag-js/popper@0.19.1
  - @zag-js/anatomy@0.19.1
  - @zag-js/types@0.19.1
  - @zag-js/dom-event@0.19.1
  - @zag-js/dom-query@0.19.1
  - @zag-js/form-utils@0.19.1
  - @zag-js/mutation-observer@0.19.1
  - @zag-js/tabbable@0.19.1
  - @zag-js/visually-hidden@0.19.1

## 0.19.0

### Minor Changes

- [#839](https://github.com/chakra-ui/zag/pull/839)
  [`dca474b9`](https://github.com/chakra-ui/zag/commit/dca474b93fee1501a0a7b15dbcbd64f9addbb178) Thanks
  [@cschroeter](https://github.com/cschroeter)! - - Add `control` and `root` parts to select and combobox components
  - Add combobox content element to the dismissable layer stack

### Patch Changes

- [`e4d78be4`](https://github.com/chakra-ui/zag/commit/e4d78be47b4b46e97be943b78561213b022c692c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Loosen the collection item types to allow string item
  - Add generic to select and combobox context and api
- Updated dependencies [[`e4d78be4`](https://github.com/chakra-ui/zag/commit/e4d78be47b4b46e97be943b78561213b022c692c),
  [`8845d75a`](https://github.com/chakra-ui/zag/commit/8845d75a72f6d082e1566fe7e65e76e343b60971),
  [`4c578aab`](https://github.com/chakra-ui/zag/commit/4c578aab2d330405077bb790e884f968b6b5703f)]:
  - @zag-js/collection@0.19.0
  - @zag-js/popper@0.19.0
  - @zag-js/form-utils@0.19.0
  - @zag-js/anatomy@0.19.0
  - @zag-js/core@0.19.0
  - @zag-js/types@0.19.0
  - @zag-js/utils@0.19.0
  - @zag-js/dismissable@0.19.0
  - @zag-js/dom-event@0.19.0
  - @zag-js/dom-query@0.19.0
  - @zag-js/mutation-observer@0.19.0
  - @zag-js/tabbable@0.19.0
  - @zag-js/visually-hidden@0.19.0

## 0.18.0

### Minor Changes

- [#826](https://github.com/chakra-ui/zag/pull/826)
  [`224cbbb0`](https://github.com/chakra-ui/zag/commit/224cbbb02eef713d81acbee627dd9a0ed745c7fa) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - > Breaking Changes 💥

  Redesign select and combobox API to allow passing value as `string` and `collection`

  Prior to this change, Zag computes the label and value from the DOM element. While this worked, it makes it
  challenging to manage complex objects that don't match the `label` and `value` convention.

  ```jsx
  // Create the collection
  const collection = select.collection({
    items: [],
    itemToString(item) {
      return item.label
    },
    itemToValue(item) {
      return item.value
    },
  })

  // Pass the collection to the select machine
  const [state, send] = useMachine(
    select.machine({
      collection,
      id: useId(),
    }),
  )
  ```

### Patch Changes

- Updated dependencies [[`224cbbb0`](https://github.com/chakra-ui/zag/commit/224cbbb02eef713d81acbee627dd9a0ed745c7fa)]:
  - @zag-js/utils@0.18.0
  - @zag-js/core@0.18.0
  - @zag-js/dismissable@0.18.0
  - @zag-js/popper@0.18.0
  - @zag-js/anatomy@0.18.0
  - @zag-js/types@0.18.0
  - @zag-js/collection@0.18.0
  - @zag-js/dom-event@0.18.0
  - @zag-js/dom-query@0.18.0
  - @zag-js/form-utils@0.18.0
  - @zag-js/mutation-observer@0.18.0
  - @zag-js/tabbable@0.18.0
  - @zag-js/visually-hidden@0.18.0

## 0.17.0

### Minor Changes

- [#789](https://github.com/chakra-ui/zag/pull/789)
  [`db81eaab`](https://github.com/chakra-ui/zag/commit/db81eaab8c8b06d74cf81d46fa145f4b480b7e82) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor machine event handling and rename `PublicApi` to `Api`

### Patch Changes

- [#816](https://github.com/chakra-ui/zag/pull/816)
  [`c1b04e32`](https://github.com/chakra-ui/zag/commit/c1b04e3248a2bf5211c4ee82298bc827521f102d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue where select clicks underlying element on mobile.
  - Fix issue where combobox and menu option item triggers double click.

- [#807](https://github.com/chakra-ui/zag/pull/807)
  [`82d1ab7b`](https://github.com/chakra-ui/zag/commit/82d1ab7b61d75fa6d7678e60af53b84c5d93e74b) Thanks
  [@srflp](https://github.com/srflp)! - Re-enable the input after removing `disabled` attribute from the parent fieldset

- Updated dependencies [[`82d1ab7b`](https://github.com/chakra-ui/zag/commit/82d1ab7b61d75fa6d7678e60af53b84c5d93e74b),
  [`db81eaab`](https://github.com/chakra-ui/zag/commit/db81eaab8c8b06d74cf81d46fa145f4b480b7e82)]:
  - @zag-js/form-utils@0.17.0
  - @zag-js/dom-query@0.17.0
  - @zag-js/dismissable@0.17.0
  - @zag-js/popper@0.17.0
  - @zag-js/tabbable@0.17.0
  - @zag-js/dom-event@0.17.0
  - @zag-js/anatomy@0.17.0
  - @zag-js/core@0.17.0
  - @zag-js/types@0.17.0
  - @zag-js/utils@0.17.0
  - @zag-js/mutation-observer@0.17.0
  - @zag-js/visually-hidden@0.17.0

## 0.16.0

### Patch Changes

- [`eca3fb6b`](https://github.com/chakra-ui/zag/commit/eca3fb6b05f6701db677026658b4cbf2e14e9e33) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where interaction outside and positioning does not work
  when select content is conditionally rendered

- Updated dependencies []:
  - @zag-js/anatomy@0.16.0
  - @zag-js/core@0.16.0
  - @zag-js/types@0.16.0
  - @zag-js/utils@0.16.0
  - @zag-js/dismissable@0.16.0
  - @zag-js/dom-event@0.16.0
  - @zag-js/dom-query@0.16.0
  - @zag-js/form-utils@0.16.0
  - @zag-js/mutation-observer@0.16.0
  - @zag-js/popper@0.16.0
  - @zag-js/tabbable@0.16.0
  - @zag-js/visually-hidden@0.16.0

## 0.15.0

### Minor Changes

- [`4be63ee4`](https://github.com/chakra-ui/zag/commit/4be63ee426b33944ab6a093772536c5aaed78f3e) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Machines no longer export hiddenInput as part of their anatomy API

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.15.0
  - @zag-js/core@0.15.0
  - @zag-js/types@0.15.0
  - @zag-js/utils@0.15.0
  - @zag-js/dismissable@0.15.0
  - @zag-js/dom-event@0.15.0
  - @zag-js/dom-query@0.15.0
  - @zag-js/form-utils@0.15.0
  - @zag-js/mutation-observer@0.15.0
  - @zag-js/popper@0.15.0
  - @zag-js/tabbable@0.15.0
  - @zag-js/visually-hidden@0.15.0

## 0.14.0

### Minor Changes

- [`fbe6f586`](https://github.com/chakra-ui/zag/commit/fbe6f58622241fa7fa6a93dfd7d2cea842f31cb3) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Forward outside interaction event handlers
  (`onPointerdownOutside`, `onFocusOutside` and `onInteractOutside`) in relevant machines.

  This can be useful to allow interacting on certain elements outside the content element of the machine, like browser
  extensions.

  > Affected machines, `combobox`, `editable`, `menu`, `select`, `tags-input`.

### Patch Changes

- Updated dependencies [[`7cf380b0`](https://github.com/chakra-ui/zag/commit/7cf380b0d3019507181b79e0fe99e894d9e83030)]:
  - @zag-js/dom-query@0.14.0
  - @zag-js/dismissable@0.14.0
  - @zag-js/popper@0.14.0
  - @zag-js/tabbable@0.14.0
  - @zag-js/dom-event@0.14.0
  - @zag-js/anatomy@0.14.0
  - @zag-js/core@0.14.0
  - @zag-js/types@0.14.0
  - @zag-js/utils@0.14.0
  - @zag-js/form-utils@0.14.0
  - @zag-js/mutation-observer@0.14.0
  - @zag-js/visually-hidden@0.14.0

## 0.13.0

### Patch Changes

- [`e2cb53c7`](https://github.com/chakra-ui/zag/commit/e2cb53c7c7a9dc2b1d462ad4e85d25f7e718d848) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `sameWidth` doesn't work consistently in Vue.js
  and Solid.js during re-render.

- Updated dependencies [[`4a2d8b77`](https://github.com/chakra-ui/zag/commit/4a2d8b77d1e71ad6b6c10134bc4186db6e6c0414),
  [`e2cb53c7`](https://github.com/chakra-ui/zag/commit/e2cb53c7c7a9dc2b1d462ad4e85d25f7e718d848)]:
  - @zag-js/core@0.13.0
  - @zag-js/popper@0.13.0
  - @zag-js/anatomy@0.13.0
  - @zag-js/types@0.13.0
  - @zag-js/utils@0.13.0
  - @zag-js/dismissable@0.13.0
  - @zag-js/dom-event@0.13.0
  - @zag-js/dom-query@0.13.0
  - @zag-js/form-utils@0.13.0
  - @zag-js/mutation-observer@0.13.0
  - @zag-js/tabbable@0.13.0
  - @zag-js/visually-hidden@0.13.0

## 0.12.0

### Minor Changes

- [`72946ada`](https://github.com/chakra-ui/zag/commit/72946ada6d247fcd3442ca3b76b9f3db2d985e38) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `data-state` attribute to allow styling the open/closed state
  or checked/unchecked states

  **Potential breaking change:**

  We replaced `data-expanded` or `data-checked` to `data-state` attribute
  - `data-expanded` maps to `data-state="open"` or `data-state="closed"`
  - `data-checked` maps to `data-state="checked"` or `data-state="unchecked"`
  - `data-indeterminate` maps to `data-state="indeterminate"`
  - `data-open` maps to `data-state="open"`

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.12.0
  - @zag-js/core@0.12.0
  - @zag-js/types@0.12.0
  - @zag-js/utils@0.12.0
  - @zag-js/dismissable@0.12.0
  - @zag-js/dom-event@0.12.0
  - @zag-js/dom-query@0.12.0
  - @zag-js/form-utils@0.12.0
  - @zag-js/mutation-observer@0.12.0
  - @zag-js/popper@0.12.0
  - @zag-js/tabbable@0.12.0
  - @zag-js/visually-hidden@0.12.0

## 0.11.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.11.2
  - @zag-js/core@0.11.2
  - @zag-js/types@0.11.2
  - @zag-js/utils@0.11.2
  - @zag-js/dismissable@0.11.2
  - @zag-js/dom-event@0.11.2
  - @zag-js/dom-query@0.11.2
  - @zag-js/form-utils@0.11.2
  - @zag-js/mutation-observer@0.11.2
  - @zag-js/popper@0.11.2
  - @zag-js/tabbable@0.11.2
  - @zag-js/visually-hidden@0.11.2

## 0.11.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.11.1
  - @zag-js/core@0.11.1
  - @zag-js/types@0.11.1
  - @zag-js/utils@0.11.1
  - @zag-js/dismissable@0.11.1
  - @zag-js/dom-event@0.11.1
  - @zag-js/dom-query@0.11.1
  - @zag-js/form-utils@0.11.1
  - @zag-js/mutation-observer@0.11.1
  - @zag-js/popper@0.11.1
  - @zag-js/tabbable@0.11.1
  - @zag-js/visually-hidden@0.11.1

## 0.11.0

### Patch Changes

- [`4f371874`](https://github.com/chakra-ui/zag/commit/4f3718742dc88a2cd8726bdd889c9bbde94f5bce) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rebuild all packages using tsup

- Updated dependencies [[`4f371874`](https://github.com/chakra-ui/zag/commit/4f3718742dc88a2cd8726bdd889c9bbde94f5bce)]:
  - @zag-js/mutation-observer@0.11.0
  - @zag-js/visually-hidden@0.11.0
  - @zag-js/dismissable@0.11.0
  - @zag-js/form-utils@0.11.0
  - @zag-js/dom-event@0.11.0
  - @zag-js/dom-query@0.11.0
  - @zag-js/tabbable@0.11.0
  - @zag-js/popper@0.11.0
  - @zag-js/utils@0.11.0
  - @zag-js/anatomy@0.11.0
  - @zag-js/types@0.11.0
  - @zag-js/core@0.11.0

## 0.10.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.10.5
  - @zag-js/core@0.10.5
  - @zag-js/types@0.10.5
  - @zag-js/utils@0.10.5
  - @zag-js/dismissable@0.10.5
  - @zag-js/dom-event@0.10.5
  - @zag-js/dom-query@0.10.5
  - @zag-js/form-utils@0.10.5
  - @zag-js/mutation-observer@0.10.5
  - @zag-js/popper@0.10.5
  - @zag-js/tabbable@0.10.5
  - @zag-js/visually-hidden@0.10.5

## 0.10.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.10.4
  - @zag-js/core@0.10.4
  - @zag-js/types@0.10.4
  - @zag-js/utils@0.10.4
  - @zag-js/dismissable@0.10.4
  - @zag-js/dom-event@0.10.4
  - @zag-js/dom-query@0.10.4
  - @zag-js/form-utils@0.10.4
  - @zag-js/mutation-observer@0.10.4
  - @zag-js/popper@0.10.4
  - @zag-js/tabbable@0.10.4
  - @zag-js/visually-hidden@0.10.4

## 0.10.3

### Patch Changes

- [`c59a8dec`](https://github.com/chakra-ui/zag/commit/c59a8dec15ab57d218823bfe7af6d723972be6c7) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Use vite to build packages

- Updated dependencies [[`6344f8a1`](https://github.com/chakra-ui/zag/commit/6344f8a11aa0f6d5f633431ce47519d74e35b62b),
  [`c59a8dec`](https://github.com/chakra-ui/zag/commit/c59a8dec15ab57d218823bfe7af6d723972be6c7),
  [`775f11c9`](https://github.com/chakra-ui/zag/commit/775f11c96759197fcbad14b5b8a0fbde095efc55)]:
  - @zag-js/popper@0.10.3
  - @zag-js/anatomy@0.10.3
  - @zag-js/core@0.10.3
  - @zag-js/types@0.10.3
  - @zag-js/utils@0.10.3
  - @zag-js/dismissable@0.10.3
  - @zag-js/dom-event@0.10.3
  - @zag-js/dom-query@0.10.3
  - @zag-js/form-utils@0.10.3
  - @zag-js/mutation-observer@0.10.3
  - @zag-js/tabbable@0.10.3
  - @zag-js/visually-hidden@0.10.3

## 0.10.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.10.2
  - @zag-js/core@0.10.2
  - @zag-js/types@0.10.2
  - @zag-js/utils@0.10.2
  - @zag-js/dismissable@0.10.2
  - @zag-js/dom-event@0.10.2
  - @zag-js/dom-query@0.10.2
  - @zag-js/form-utils@0.10.2
  - @zag-js/mutation-observer@0.10.2
  - @zag-js/popper@0.10.2
  - @zag-js/tabbable@0.10.2
  - @zag-js/visually-hidden@0.10.2

## 0.10.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.10.1
  - @zag-js/core@0.10.1
  - @zag-js/types@0.10.1
  - @zag-js/utils@0.10.1
  - @zag-js/dismissable@0.10.1
  - @zag-js/dom-event@0.10.1
  - @zag-js/dom-query@0.10.1
  - @zag-js/form-utils@0.10.1
  - @zag-js/mutation-observer@0.10.1
  - @zag-js/popper@0.10.1
  - @zag-js/tabbable@0.10.1
  - @zag-js/visually-hidden@0.10.1

## 0.10.0

### Patch Changes

- Updated dependencies [[`dbc13547`](https://github.com/chakra-ui/zag/commit/dbc13547deeef869640f637f3c0affab8fb82c17),
  [`e8ac03ef`](https://github.com/chakra-ui/zag/commit/e8ac03ef4b820773a5875db861735e2aac8f29da),
  [`d2838286`](https://github.com/chakra-ui/zag/commit/d2838286fc13acae3f0818653d5feee982703f23),
  [`2a1fb4a0`](https://github.com/chakra-ui/zag/commit/2a1fb4a0740e6ad8e2902265e14597f087007675),
  [`a30258e8`](https://github.com/chakra-ui/zag/commit/a30258e8137bfba5811471919e463b79039848b6)]:
  - @zag-js/dom-event@0.10.0
  - @zag-js/dom-query@0.10.0
  - @zag-js/anatomy@0.10.0
  - @zag-js/types@0.10.0
  - @zag-js/dismissable@0.10.0
  - @zag-js/popper@0.10.0
  - @zag-js/tabbable@0.10.0
  - @zag-js/core@0.10.0
  - @zag-js/utils@0.10.0
  - @zag-js/form-utils@0.10.0
  - @zag-js/mutation-observer@0.10.0
  - @zag-js/visually-hidden@0.10.0

## 0.9.2

### Patch Changes

- Updated dependencies [[`280015e3`](https://github.com/chakra-ui/zag/commit/280015e36539f23731cba09a28e1371d5760b8b4)]:
  - @zag-js/dom-event@0.9.2
  - @zag-js/dismissable@0.9.2
  - @zag-js/anatomy@0.9.2
  - @zag-js/core@0.9.2
  - @zag-js/types@0.9.2
  - @zag-js/utils@0.9.2
  - @zag-js/dom-query@0.9.2
  - @zag-js/form-utils@0.9.2
  - @zag-js/mutation-observer@0.9.2
  - @zag-js/popper@0.9.2
  - @zag-js/tabbable@0.9.2
  - @zag-js/visually-hidden@0.9.2

## 0.9.1

### Patch Changes

- [`8469daa1`](https://github.com/chakra-ui/zag/commit/8469daa15fd7f2c0a80869a8715b0342bd3c355f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Force release every package to fix regression

- Updated dependencies [[`8469daa1`](https://github.com/chakra-ui/zag/commit/8469daa15fd7f2c0a80869a8715b0342bd3c355f)]:
  - @zag-js/anatomy@0.9.1
  - @zag-js/core@0.9.1
  - @zag-js/types@0.9.1
  - @zag-js/utils@0.9.1
  - @zag-js/dismissable@0.9.1
  - @zag-js/dom-event@0.9.1
  - @zag-js/dom-query@0.9.1
  - @zag-js/form-utils@0.9.1
  - @zag-js/mutation-observer@0.9.1
  - @zag-js/popper@0.9.1
  - @zag-js/tabbable@0.9.1
  - @zag-js/visually-hidden@0.9.1

## 0.9.0

### Patch Changes

- Updated dependencies [[`6274ed5e`](https://github.com/chakra-ui/zag/commit/6274ed5e460400ef7038d2b3b6c1f0ce679ca649)]:
  - @zag-js/anatomy@0.9.0

## 0.8.0

### Patch Changes

- Updated dependencies [[`fb4fb42d`](https://github.com/chakra-ui/zag/commit/fb4fb42d8aacc5844945dd7b1bd27b94c978ca4e)]:
  - @zag-js/dismissable@0.8.0
  - @zag-js/tabbable@0.8.0
  - @zag-js/popper@0.8.0
  - @zag-js/dom-event@0.8.0

## 0.7.0

### Patch Changes

- [`d3c11c51`](https://github.com/chakra-ui/zag/commit/d3c11c510dedda6d86159ed7e5736d9e7083c028) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Ensure ids of underlying elements can customized based on `ids`
  context property.

- Updated dependencies [[`413cdf18`](https://github.com/chakra-ui/zag/commit/413cdf180f718469c9c8b879a43aa4501d1ae59c)]:
  - @zag-js/core@0.7.0

## 0.6.0

### Patch Changes

- Updated dependencies [[`657df96e`](https://github.com/chakra-ui/zag/commit/657df96e0fbc59dcab8d06eb90105519d32b527f)]:
  - @zag-js/dom-event@0.6.0
  - @zag-js/dismissable@0.6.0

## 0.5.0

### Patch Changes

- Updated dependencies [[`ec07ff35`](https://github.com/chakra-ui/zag/commit/ec07ff3590916ebcb4450b64207370ee2af9d3d1),
  [`54377b1c`](https://github.com/chakra-ui/zag/commit/54377b1c4ed85deb06453a00648b7c2c1f0c72df)]:
  - @zag-js/core@0.5.0
  - @zag-js/types@0.5.0
  - @zag-js/dom-event@0.5.0
  - @zag-js/dismissable@0.5.0

## 0.2.1

### Patch Changes

- [`33d96b0d`](https://github.com/chakra-ui/zag/commit/33d96b0d927868a17d0e8e0298d5b34e82eed540) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve keyboard accessibility by managing focus between the
  content, trigger and other tabbable elements in the natural DOM order.
- Updated dependencies [[`fa2ecc8e`](https://github.com/chakra-ui/zag/commit/fa2ecc8ea235b824f45deda10070c321f896886c),
  [`33d96b0d`](https://github.com/chakra-ui/zag/commit/33d96b0d927868a17d0e8e0298d5b34e82eed540),
  [`30dbeb28`](https://github.com/chakra-ui/zag/commit/30dbeb282f7901c33518097a0e1dd9a857f7efb0)]:
  - @zag-js/popper@0.2.7
  - @zag-js/tabbable@0.1.1
  - @zag-js/utils@0.3.4
  - @zag-js/core@0.2.12
  - @zag-js/dismissable@0.2.6

## 0.2.0

### Minor Changes

- [#553](https://github.com/chakra-ui/zag/pull/553)
  [`3ed0e554`](https://github.com/chakra-ui/zag/commit/3ed0e554a2a5f12bfdcf746eff6055b77b24c604) Thanks
  [@visualjerk](https://github.com/visualjerk)! - Add `onInteractOutside` hook to context.

  This can be used to prevent loosing focus when composing with other components.

  Example usage:

  ```ts
  {
    onInteractOutside(event) {
      // Prevent loosing focus when interacting with related popup
      if (popupElement.contains(event.target)) {
        event.preventDefault()
      }
    }
  }
  ```

### Patch Changes

- [`65cbba78`](https://github.com/chakra-ui/zag/commit/65cbba78b4ebe2d4bdf661afc21147edf9b7a96c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor select to use dismissable layer pattern

- [`9d4db09e`](https://github.com/chakra-ui/zag/commit/9d4db09e1b31b4f5bd85a04622359b3312171741) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where machine throws when the trigger or content element
  is not in the DOM.

- Updated dependencies [[`1e10b1f4`](https://github.com/chakra-ui/zag/commit/1e10b1f40016f5c9bdf0924a3470b9383c0dbce2),
  [`fefa5098`](https://github.com/chakra-ui/zag/commit/fefa5098f400ee6b04e5636c8b0b016dca5b2360),
  [`9d4db09e`](https://github.com/chakra-ui/zag/commit/9d4db09e1b31b4f5bd85a04622359b3312171741)]:
  - @zag-js/core@0.2.11
  - @zag-js/popper@0.2.6
  - @zag-js/dismissable@0.2.5

## 0.1.14

### Patch Changes

- Updated dependencies [[`1446d88b`](https://github.com/chakra-ui/zag/commit/1446d88bff3848f2a2ec0a793ee83281cda966e8),
  [`f55fc3a0`](https://github.com/chakra-ui/zag/commit/f55fc3a01ab7b95ac29caf41eaeac4033b00e1be)]:
  - @zag-js/dom-query@0.1.4
  - @zag-js/interact-outside@0.2.4
  - @zag-js/popper@0.2.5

## 0.1.13

### Patch Changes

- [#539](https://github.com/chakra-ui/zag/pull/539)
  [`240b0340`](https://github.com/chakra-ui/zag/commit/240b0340ed87a2572552dc8de19470a5f1c46e35) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where element triggers double click events due to the
  internal `.click()` calls

## 0.1.12

### Patch Changes

- [#536](https://github.com/chakra-ui/zag/pull/536)
  [`aabc9aed`](https://github.com/chakra-ui/zag/commit/aabc9aed93ae3f49e2cec8d8b28edd23a337ce99) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor all packages to have proper dependency structure and
  bundle size.

- Updated dependencies [[`58078617`](https://github.com/chakra-ui/zag/commit/58078617637c22756497cb6e1d90618586e55687),
  [`aabc9aed`](https://github.com/chakra-ui/zag/commit/aabc9aed93ae3f49e2cec8d8b28edd23a337ce99),
  [`5277f653`](https://github.com/chakra-ui/zag/commit/5277f65311c46e5792f605021d58b3b7e7dc3eaa)]:
  - @zag-js/interact-outside@0.2.3
  - @zag-js/mutation-observer@0.0.1
  - @zag-js/visually-hidden@0.0.1
  - @zag-js/form-utils@0.2.5
  - @zag-js/dom-event@0.0.1
  - @zag-js/dom-query@0.1.3
  - @zag-js/popper@0.2.4
  - @zag-js/core@0.2.10

## 0.1.11

### Patch Changes

- Updated dependencies [[`df27f257`](https://github.com/chakra-ui/zag/commit/df27f257f53d194013b528342d3d9aef994d0d5c)]:
  - @zag-js/core@0.2.9

## 0.1.10

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.2.8

## 0.1.9

### Patch Changes

- [`6957678d`](https://github.com/chakra-ui/zag/commit/6957678d2f00f4d219e791dffed91446e64211e7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Switch to `es2020` to support `import.meta.env`

- Updated dependencies [[`f7bb988a`](https://github.com/chakra-ui/zag/commit/f7bb988aaeda6c6caebe95823f4cd44baa0d5e78),
  [`6957678d`](https://github.com/chakra-ui/zag/commit/6957678d2f00f4d219e791dffed91446e64211e7),
  [`fef822b9`](https://github.com/chakra-ui/zag/commit/fef822b91a4a9dbfc3c1e8f88a89727a3231326a)]:
  - @zag-js/core@0.2.7
  - @zag-js/anatomy@0.1.4
  - @zag-js/types@0.3.4
  - @zag-js/interact-outside@0.2.2
  - @zag-js/popper@0.2.3

## 0.1.8

### Patch Changes

- Updated dependencies [[`80de0b7c`](https://github.com/chakra-ui/zag/commit/80de0b7c7f888a254a3e1fec2da5338e235bc699)]:
  - @zag-js/core@0.2.6

## 0.1.7

### Patch Changes

- Updated dependencies [[`c1f609df`](https://github.com/chakra-ui/zag/commit/c1f609dfabbc31c296ebdc1e89480313130f832b),
  [`c7e85e20`](https://github.com/chakra-ui/zag/commit/c7e85e20d4d08b56852768becf2fc5f7f4275dcc)]:
  - @zag-js/types@0.3.3
  - @zag-js/core@0.2.5
  - @zag-js/interact-outside@0.2.1
  - @zag-js/popper@0.2.2

## 0.1.6

### Patch Changes

- [#462](https://github.com/chakra-ui/zag/pull/462)
  [`f8c47a2b`](https://github.com/chakra-ui/zag/commit/f8c47a2b4442bfadc4d98315a8c1ac4aa4020822) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Update packages to use explicit `exports` field in `package.json`

- Updated dependencies [[`4c98f016`](https://github.com/chakra-ui/zag/commit/4c98f016ae3d48b1b74f4dc8c302ef9a1c664260),
  [`ec776276`](https://github.com/chakra-ui/zag/commit/ec77627603f310ca34a659bc250cdcf819a17b91),
  [`f8c47a2b`](https://github.com/chakra-ui/zag/commit/f8c47a2b4442bfadc4d98315a8c1ac4aa4020822),
  [`5799fcb5`](https://github.com/chakra-ui/zag/commit/5799fcb520a7956dc7ef1a9bc7aaa8dff85fa592)]:
  - @zag-js/core@0.2.4
  - @zag-js/anatomy@0.1.3
  - @zag-js/types@0.3.2
  - @zag-js/interact-outside@0.2.1
  - @zag-js/popper@0.2.2

## 0.1.5

### Patch Changes

- Updated dependencies [[`5bd24f02`](https://github.com/chakra-ui/zag/commit/5bd24f02fcab355f7df8a2d5cea3b155155380f8)]:
  - @zag-js/anatomy@0.1.2

## 0.1.4

### Patch Changes

- [`cdef3fb0`](https://github.com/chakra-ui/zag/commit/cdef3fb08d61557bee50cdba63458406b731690e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix package entrypoints

## 0.1.3

### Patch Changes

- [`af4ab9bb`](https://github.com/chakra-ui/zag/commit/af4ab9bb7cd599c53e47ca7ed2ea90a4ff742499) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Update anatomy of components

- [#445](https://github.com/chakra-ui/zag/pull/445)
  [`3e242276`](https://github.com/chakra-ui/zag/commit/3e242276689016542e8a804329971bf493b8ba50) Thanks
  [@visualjerk](https://github.com/visualjerk)! - Fix aria-labelledby on select trigger

- Updated dependencies [[`9d936614`](https://github.com/chakra-ui/zag/commit/9d93661439f10a550c154e9f290905d32e8f509b),
  [`9332f1ca`](https://github.com/chakra-ui/zag/commit/9332f1caf5122c16a3edb48e20664b04714d226c)]:
  - @zag-js/core@0.2.3
  - @zag-js/popper@0.2.1

## 0.1.2

### Patch Changes

- [#416](https://github.com/chakra-ui/zag/pull/416)
  [`5e0e0ff5`](https://github.com/chakra-ui/zag/commit/5e0e0ff57c15c173bbf5f38e4e0dac117b47739b) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Describe the anatomy of a machine and use it to generate data-scope
  and data-part

- Updated dependencies [[`5e0e0ff5`](https://github.com/chakra-ui/zag/commit/5e0e0ff57c15c173bbf5f38e4e0dac117b47739b)]:
  - @zag-js/anatomy@0.1.1

## 0.1.1

### Patch Changes

- [`839a296a`](https://github.com/chakra-ui/zag/commit/839a296ac493c4305d6f4cf0bf12c0762463e91a) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Rename `openMenu`/`closeMenu` to `open`/`close` respectively for
  consistency
  - Add `type=button` to select trigger
  - Add missing `data-disabled` attribute to select trigger
  - Set `selectOnTab` to `false` by default

- [`985d9b26`](https://github.com/chakra-ui/zag/commit/985d9b26a9db7e585ff504bbaa88de6835cf3fd0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Ensure consistent API naming for `readonly` by renaming it to
  `readOnly`

## 0.1.0

### Minor Changes

- [#378](https://github.com/chakra-ui/zag/pull/378)
  [`65976dd5`](https://github.com/chakra-ui/zag/commit/65976dd51902b1c4a4460cd196467156a705a999) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Initial release

### Patch Changes

- Updated dependencies [[`44feef0b`](https://github.com/chakra-ui/zag/commit/44feef0bdf312e27d6faf1aa8ab0ecff0281108c),
  [`810e7d85`](https://github.com/chakra-ui/zag/commit/810e7d85274a26e0fe76dbdb2829fd7ab7f982a6),
  [`e328b306`](https://github.com/chakra-ui/zag/commit/e328b306bf06d151fff4907a7e8e1160f07af855),
  [`65976dd5`](https://github.com/chakra-ui/zag/commit/65976dd51902b1c4a4460cd196467156a705a999)]:
  - @zag-js/core@0.2.2
  - @zag-js/types@0.3.1
  - @zag-js/interact-outside@0.2.0
  - @zag-js/popper@0.2.0
