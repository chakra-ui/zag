# @zag-js/popover

## 2.0.0-next.10

### Patch Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix popups rendered into another window not being
  placed, focused or dismissed while the main page is hidden.

  - Run their open and close delays on time in that window.

- Updated dependencies [[`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4),
  [`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929),
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4)]:
  - @zag-js/dom-query@2.0.0-next.10
  - @zag-js/popper@2.0.0-next.10
  - @zag-js/utils@2.0.0-next.10
  - @zag-js/core@2.0.0-next.10
  - @zag-js/types@2.0.0-next.10

## 2.0.0-next.9

### Patch Changes

- Updated dependencies [[`0552537`](https://github.com/chakra-ui/zag/commit/0552537809cb2fcba8a880e02bb1c154df01c709),
  [`570be98`](https://github.com/chakra-ui/zag/commit/570be98ad8687dfbe2afb61e9e5885087b5db4cd)]:
  - @zag-js/utils@2.0.0-next.9
  - @zag-js/core@2.0.0-next.9
  - @zag-js/dom-query@2.0.0-next.9
  - @zag-js/popper@2.0.0-next.9
  - @zag-js/types@2.0.0-next.9

## 2.0.0-next.8

### Minor Changes

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`21c69f8`](https://github.com/chakra-ui/zag/commit/21c69f8731cb50b0651933c425dc2a22cf03bf80) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `disabled` to `getTriggerProps`, so a trigger can't
  open the popover.

  - Stop opening the popover from a trigger with `aria-disabled` or `data-disabled`, like one in a disabled toolbar.

  - Close the popover on Android's Back. Set `dismissable: false` to let Back navigate.

  - Fix focus falling to the page when the focused element in the popup is removed, hidden, disabled or made inert.

  - Fix the content not following a new trigger after switching triggers while open.

### Patch Changes

- Updated dependencies [[`1093dd2`](https://github.com/chakra-ui/zag/commit/1093dd2487d3708006c9d02a1317272e8577b7a4),
  [`9a7177c`](https://github.com/chakra-ui/zag/commit/9a7177cc8d647525ce75573e20be8eb65c9ac715),
  [`32608c0`](https://github.com/chakra-ui/zag/commit/32608c023d368a44e910027a0f8f2c29b495d07e),
  [`9b38f34`](https://github.com/chakra-ui/zag/commit/9b38f341dbb0eebed3e140f1f6c2432a132dcb19)]:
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
  - @zag-js/anatomy@2.0.0-next.7
  - @zag-js/types@2.0.0-next.7

## 2.0.0-next.6

### Patch Changes

- Updated dependencies [[`35088b6`](https://github.com/chakra-ui/zag/commit/35088b6c8f317d87d201bb4037972c0b51f830e6),
  [`1b22d1d`](https://github.com/chakra-ui/zag/commit/1b22d1d59260481f7475bc54a8528f3ab02e28ca)]:
  - @zag-js/dom-query@2.0.0-next.6
  - @zag-js/core@2.0.0-next.6
  - @zag-js/popper@2.0.0-next.6
  - @zag-js/anatomy@2.0.0-next.6
  - @zag-js/types@2.0.0-next.6
  - @zag-js/utils@2.0.0-next.6

## 2.0.0-next.5

### Major Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Replace `autoFocus: false` with
  `initialFocusEl: false` and `restoreFocus: false` with `finalFocusEl: false`.

  - **Breaking:** Replace `closeOnEscape`, `closeOnInteractOutside`, `onEscapeKeyDown`, `onInteractOutside`,
    `onPointerDownOutside`, `onFocusOutside` and `onRequestDismiss` with `dismissable`: a boolean, or a function given
    the `reason` and `target`. Return `false` to keep it open. `isDismissedFromInside` lets only Escape through.

    ```diff
    - closeOnInteractOutside: false,
    - onEscapeKeyDown(event) { if (dirty) event.preventDefault() },
    + dismissable: (details) => !dirty && details.reason !== "interact-outside",
    ```

  - **Breaking:** Remove `ids.closeTrigger`, which had no effect.

  - Add `modal: "trap-focus"` to trap focus without locking scroll or blocking the page.

  - Add `parentId` to name the popup this one belongs to, or `null` to keep it top-level.

  - Add `parent-close` as the `onOpenChange` reason when the popup it belongs to closes it.

  - Add `data-align` next to `data-side`, and `align` to the part states that have `side`.

  - Add `reason` to `onTriggerValueChange` details: `trigger-click` or `script`.

  - Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.

  - Make the page outside a modal popover `inert` instead of `aria-hidden`, where supported. `persistentElements` stay
    usable.

  - Focus the content when a fully modal popover opens with `initialFocusEl` set to or returning `false`.

### Patch Changes

- Updated dependencies [[`d2eea73`](https://github.com/chakra-ui/zag/commit/d2eea73a92378e76e6202d1464610dc47e3419e5),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`257839c`](https://github.com/chakra-ui/zag/commit/257839ccc00d23af27a429392f5957da105d599e),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6)]:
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

### Minor Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`4f28f36`](https://github.com/chakra-ui/zag/commit/4f28f36c533f12c4a9b5ec0eaad7a77dc8c5faf2) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `reason` to `onOpenChange` details, such as
  `trigger-click`, `escape-key`, `interact-outside`, `item-select` or `script`. Each component exports its
  `OpenChangeReason` type.

  - Add an optional `reason` to `api.setOpen(open, reason)`, defaulting to `script`.

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`8eec6ef`](https://github.com/chakra-ui/zag/commit/8eec6ef4e80303c9131720c66d8d65d8225e159f) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add a `viewport` part to animate switching between
  triggers. Render a content per trigger with `getContentProps({ value })` and `getContentValues()`.

  - Add `data-activation-direction` and `api.activationDirection`, and `data-transitioning` on the positioner and
    viewport while switching triggers.

  - Add `data-instant` to the positioner, viewport and content, set to `click`, `dismiss`, `focus` or `trigger-change`.

  - Accept a `value` in `getTitleProps` and `getDescriptionProps`.

  - Fix Tab getting stuck after the trigger when the content has nothing focusable.

### Patch Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`730ea29`](https://github.com/chakra-ui/zag/commit/730ea29dd3fff5005687020bc73d9f75962e2b5c) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix focus, scroll and sync work scheduled for the next
  frame running after the component unmounts.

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

- Updated dependencies [[`d6089c3`](https://github.com/chakra-ui/zag/commit/d6089c3f31a0952f7f35a0b8c08427770b43aac9),
  [`a87b07c`](https://github.com/chakra-ui/zag/commit/a87b07cd7b52ffd9083cd61ea1f135b927e98109),
  [`cb8e73d`](https://github.com/chakra-ui/zag/commit/cb8e73dce228eb9eafb768e3e744fe35e9dac7f9),
  [`a80b307`](https://github.com/chakra-ui/zag/commit/a80b307d3d81c1b1ee22cd1049343dbc2f877633),
  [`cbd4387`](https://github.com/chakra-ui/zag/commit/cbd438741fc23e0c3a7799b6ef2f916d7c9c09d7),
  [`4f28f36`](https://github.com/chakra-ui/zag/commit/4f28f36c533f12c4a9b5ec0eaad7a77dc8c5faf2),
  [`08ea850`](https://github.com/chakra-ui/zag/commit/08ea8502ec357db6f528c71e9f2124dcdb96ca06)]:
  - @zag-js/aria-hidden@2.0.0-next.4
  - @zag-js/dismissable@2.0.0-next.4
  - @zag-js/dom-query@2.0.0-next.4
  - @zag-js/remove-scroll@2.0.0-next.4
  - @zag-js/popper@2.0.0-next.4
  - @zag-js/core@2.0.0-next.4
  - @zag-js/focus-trap@2.0.0-next.4
  - @zag-js/anatomy@2.0.0-next.4
  - @zag-js/types@2.0.0-next.4
  - @zag-js/utils@2.0.0-next.4

## 2.0.0-next.3

### Patch Changes

- [#3308](https://github.com/chakra-ui/zag/pull/3308)
  [`869293e`](https://github.com/chakra-ui/zag/commit/869293ec6e4994c8c9445743fdea337e44a9b8b0) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Fixed issue where `translations` was typed as
  always-defined on the machine service. `prop("translations")` now reflects that it may be `undefined`.

- [#3308](https://github.com/chakra-ui/zag/pull/3308)
  [`5a6c68f`](https://github.com/chakra-ui/zag/commit/5a6c68f390c2535b9da0423597e32e1a5a9eb1de) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Fixed issue where the arrow was left unpositioned when it
  mounted after the popup or was swapped for another element.

  - Added a `getArrowElement` option to `@zag-js/popper` so the arrow is resolved by the machine, and the middleware
    rebuilds when it changes.

- Updated dependencies [[`f2f2900`](https://github.com/chakra-ui/zag/commit/f2f290078da5058947f020f17311a475abf6cbd5),
  [`5a6c68f`](https://github.com/chakra-ui/zag/commit/5a6c68f390c2535b9da0423597e32e1a5a9eb1de)]:
  - @zag-js/dismissable@2.0.0-next.3
  - @zag-js/popper@2.0.0-next.3
  - @zag-js/anatomy@2.0.0-next.3
  - @zag-js/core@2.0.0-next.3
  - @zag-js/types@2.0.0-next.3
  - @zag-js/aria-hidden@2.0.0-next.3
  - @zag-js/utils@2.0.0-next.3
  - @zag-js/dom-query@2.0.0-next.3
  - @zag-js/focus-trap@2.0.0-next.3
  - @zag-js/remove-scroll@2.0.0-next.3

## 2.0.0-next.2

### Patch Changes

- [#3252](https://github.com/chakra-ui/zag/pull/3252)
  [`06ddeb3`](https://github.com/chakra-ui/zag/commit/06ddeb3a01fb418cdfcb583b5e7e2308cc378b05) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fixed issue where `initialFocusEl` rejected `null`,
  despite it being handled at runtime. On `dialog` and `drawer` it was listed as a prop with a default, which stripped
  `null | undefined` from its public type.
  - Fixed issue where `Portal`'s `container` rejected the `RefObject<T | null>` that React 19's `useRef<T>(null)`
    returns.

- [#3304](https://github.com/chakra-ui/zag/pull/3304)
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Apply `trapFocus`, `preventScroll` and `modal` while the dialog or
  drawer is open, and `modal` while the popover is open. They were read once on entry, so the only way to change them
  was a remount, which is unusable for content that cannot be recreated such as media playback or a running timer.

  Releasing the focus trap no longer pulls focus back to the trigger. Focus is restored only when the component closes.
  `trapFocus()` forwards deactivate options to make this possible.

- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`06ddeb3`](https://github.com/chakra-ui/zag/commit/06ddeb3a01fb418cdfcb583b5e7e2308cc378b05),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`021c599`](https://github.com/chakra-ui/zag/commit/021c599ef5011efc97f2e4bacc55c0a05791d5bf),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`afdeee4`](https://github.com/chakra-ui/zag/commit/afdeee4f44e8ffc8e05cb4a4e76a770e303086f7),
  [`6d57458`](https://github.com/chakra-ui/zag/commit/6d57458038a2e05a93a162948c0260d423560f17),
  [`734b5e8`](https://github.com/chakra-ui/zag/commit/734b5e8e43f03402f5c3d0c283a79d4615e4868b),
  [`e8b99d2`](https://github.com/chakra-ui/zag/commit/e8b99d2af940821a1ff34d086d5f0910c187ec4f),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb)]:
  - @zag-js/dom-query@2.0.0-next.2
  - @zag-js/focus-trap@2.0.0-next.2
  - @zag-js/dismissable@2.0.0-next.2
  - @zag-js/popper@2.0.0-next.2
  - @zag-js/core@2.0.0-next.2
  - @zag-js/types@2.0.0-next.2
  - @zag-js/utils@2.0.0-next.2
  - @zag-js/aria-hidden@2.0.0-next.2
  - @zag-js/remove-scroll@2.0.0-next.2
  - @zag-js/anatomy@2.0.0-next.2

## 2.0.0-next.1

### Major Changes

- [#3167](https://github.com/chakra-ui/zag/pull/3167)
  [`cb2ca19`](https://github.com/chakra-ui/zag/commit/cb2ca191c85d66e95aae2e3f2d77da27e4b8fbb0) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - **Breaking:** Remove the `portalled` prop and the
  `api.portalled` value.

  The popover now auto-detects whether its content is portalled (rendered outside the trigger's DOM subtree) and proxies
  tab order accordingly — so forgetting to set `portalled` can no longer break keyboard accessibility. Decide portalling
  purely by where you render the content:

  ```diff
  - const service = useMachine(popover.machine, { id, portalled: true })
  - const api = popover.connect(service, normalizeProps)
  - const Wrapper = api.portalled ? Portal : Fragment
  - <Wrapper>
  + <Portal>
      <div {...api.getPositionerProps()}>...</div>
  - </Wrapper>
  + </Portal>
  ```

  To render inline, drop the `Portal` wrapper (previously `portalled: false`); tab order is still handled automatically.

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

- Updated dependencies [[`037af89`](https://github.com/chakra-ui/zag/commit/037af89695fa2459fe496c419cbf56ed56510d78),
  [`8148d4d`](https://github.com/chakra-ui/zag/commit/8148d4dc44c1d3638869c2fdcf4d9e5fba14decd)]:
  - @zag-js/dismissable@2.0.0-next.1
  - @zag-js/popper@2.0.0-next.1
  - @zag-js/anatomy@2.0.0-next.1
  - @zag-js/core@2.0.0-next.1
  - @zag-js/types@2.0.0-next.1
  - @zag-js/aria-hidden@2.0.0-next.1
  - @zag-js/utils@2.0.0-next.1
  - @zag-js/dom-query@2.0.0-next.1
  - @zag-js/focus-trap@2.0.0-next.1
  - @zag-js/remove-scroll@2.0.0-next.1

## 2.0.0-next.0

## 1.49.1

### Patch Changes

- [#3696](https://github.com/chakra-ui/zag/pull/3696)
  [`c58de07`](https://github.com/chakra-ui/zag/commit/c58de070c4c9f35a4064fdd3a67d34e7c1ff2cbc) Thanks
  [@alexpuertasr](https://github.com/alexpuertasr)! - - Fix the iOS keyboard not opening for the initially focused field
  when a dialog, drawer, popover or tour mounts its content through presence.

- [`a2137d3`](https://github.com/chakra-ui/zag/commit/a2137d3f82250c3bade658ac7a6c8613a5a51059) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix the popover moving focus after it unmounts or closes in the
  frame it opened.
- Updated dependencies [[`76a6c81`](https://github.com/chakra-ui/zag/commit/76a6c8142cfc85c26b4cd0d5c32df35f419b8ae6),
  [`c58de07`](https://github.com/chakra-ui/zag/commit/c58de070c4c9f35a4064fdd3a67d34e7c1ff2cbc)]:
  - @zag-js/dismissable@1.49.1
  - @zag-js/focus-trap@1.49.1
  - @zag-js/anatomy@1.49.1
  - @zag-js/core@1.49.1
  - @zag-js/types@1.49.1
  - @zag-js/aria-hidden@1.49.1
  - @zag-js/utils@1.49.1
  - @zag-js/dom-query@1.49.1
  - @zag-js/popper@1.49.1
  - @zag-js/remove-scroll@1.49.1

## 1.49.0

### Patch Changes

- [#3676](https://github.com/chakra-ui/zag/pull/3676)
  [`23e2c35`](https://github.com/chakra-ui/zag/commit/23e2c35b773702c0209e09f14db1280286c97826) Thanks
  [@nilesh0002](https://github.com/nilesh0002)! - - Fix the hidden input's `aria-labelledby` in checkbox and switch
  pointing to a missing element when the label part isn't rendered.
  - Fix the content's `aria-labelledby` and `aria-describedby` in dialog, drawer and popover not updating when the title
    or description is added or removed while open.
  - Add `trackRenderedParts` to track which parts are in the DOM.
- Updated dependencies [[`23e2c35`](https://github.com/chakra-ui/zag/commit/23e2c35b773702c0209e09f14db1280286c97826),
  [`e9254a1`](https://github.com/chakra-ui/zag/commit/e9254a1b7d0f86b95b33c25c1488abd5f36b477c)]:
  - @zag-js/dom-query@1.49.0
  - @zag-js/types@1.49.0
  - @zag-js/core@1.49.0
  - @zag-js/aria-hidden@1.49.0
  - @zag-js/dismissable@1.49.0
  - @zag-js/focus-trap@1.49.0
  - @zag-js/popper@1.49.0
  - @zag-js/remove-scroll@1.49.0
  - @zag-js/anatomy@1.49.0
  - @zag-js/utils@1.49.0

## 1.48.0

### Patch Changes

- Updated dependencies [[`fbd42d3`](https://github.com/chakra-ui/zag/commit/fbd42d37fd2d0b6f8fe5031451e1dc02615b93eb),
  [`fbd42d3`](https://github.com/chakra-ui/zag/commit/fbd42d37fd2d0b6f8fe5031451e1dc02615b93eb),
  [`10b5bad`](https://github.com/chakra-ui/zag/commit/10b5bad00ee09c1cdc93dd9c1a7633eb88082690)]:
  - @zag-js/dismissable@1.48.0
  - @zag-js/dom-query@1.48.0
  - @zag-js/utils@1.48.0
  - @zag-js/core@1.48.0
  - @zag-js/aria-hidden@1.48.0
  - @zag-js/focus-trap@1.48.0
  - @zag-js/popper@1.48.0
  - @zag-js/remove-scroll@1.48.0
  - @zag-js/anatomy@1.48.0
  - @zag-js/types@1.48.0

## 1.47.0

### Patch Changes

- [#3540](https://github.com/chakra-ui/zag/pull/3540)
  [`d597306`](https://github.com/chakra-ui/zag/commit/d5973062d830ea2128c27f5eb1807f5807e076e8) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix the trigger missing its focus ring in Firefox after closing
  with Escape.
  - Fix Escape not closing the popover right after it opens.
- Updated dependencies [[`d597306`](https://github.com/chakra-ui/zag/commit/d5973062d830ea2128c27f5eb1807f5807e076e8),
  [`94fbd51`](https://github.com/chakra-ui/zag/commit/94fbd51c20586f78c5df2db4811bb252ba099bf1),
  [`b8c35b6`](https://github.com/chakra-ui/zag/commit/b8c35b69b03bf094fe99fe2df67abbaa72dabcbb)]:
  - @zag-js/dismissable@1.47.0
  - @zag-js/dom-query@1.47.0
  - @zag-js/popper@1.47.0
  - @zag-js/core@1.47.0
  - @zag-js/aria-hidden@1.47.0
  - @zag-js/focus-trap@1.47.0
  - @zag-js/remove-scroll@1.47.0
  - @zag-js/anatomy@1.47.0
  - @zag-js/types@1.47.0
  - @zag-js/utils@1.47.0

## 1.46.0

### Patch Changes

- [#3426](https://github.com/chakra-ui/zag/pull/3426)
  [`656f677`](https://github.com/chakra-ui/zag/commit/656f6770c719f447427f583ca924f954a6e47d93) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix nested popups rendering behind their parent layer when using
  `--layer-index` with `lazyMount` or `unmountOnExit`. Keep the positioner's z-index synchronized with its dismissable
  layer and preserve it during exit animations.

- [#3398](https://github.com/chakra-ui/zag/pull/3398)
  [`9a33b37`](https://github.com/chakra-ui/zag/commit/9a33b370b1336592d1a5448c634c73ebcc719ae5) Thanks
  [@Adebesin-Cell](https://github.com/Adebesin-Cell)! - Fixed the popover content missing `aria-labelledby` and
  `aria-describedby` when the content is rendered only while open (lazy mounting). The title and description are now
  detected each time the popover opens.
- Updated dependencies [[`44445ae`](https://github.com/chakra-ui/zag/commit/44445ae6b038d2d737bb3ca5b9d02d697c29cc07),
  [`656f677`](https://github.com/chakra-ui/zag/commit/656f6770c719f447427f583ca924f954a6e47d93)]:
  - @zag-js/aria-hidden@1.46.0
  - @zag-js/dismissable@1.46.0
  - @zag-js/anatomy@1.46.0
  - @zag-js/core@1.46.0
  - @zag-js/types@1.46.0
  - @zag-js/utils@1.46.0
  - @zag-js/dom-query@1.46.0
  - @zag-js/focus-trap@1.46.0
  - @zag-js/popper@1.46.0
  - @zag-js/remove-scroll@1.46.0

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

- Updated dependencies [[`cfb5874`](https://github.com/chakra-ui/zag/commit/cfb5874ed6b1b3128f308ba47aa445d13fe5c631),
  [`a125167`](https://github.com/chakra-ui/zag/commit/a1251671fcee3e2d3f61ec7cb661dff7cc8ba51c),
  [`647e225`](https://github.com/chakra-ui/zag/commit/647e225e087f3646a1dffdb02594ca6a11548641),
  [`6688282`](https://github.com/chakra-ui/zag/commit/668828229eb47730be2a9da78956ff3fd01317fb)]:
  - @zag-js/dom-query@1.45.0
  - @zag-js/utils@1.45.0
  - @zag-js/core@1.45.0
  - @zag-js/popper@1.45.0
  - @zag-js/aria-hidden@1.45.0
  - @zag-js/dismissable@1.45.0
  - @zag-js/focus-trap@1.45.0
  - @zag-js/remove-scroll@1.45.0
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
  [`06be915`](https://github.com/chakra-ui/zag/commit/06be9152837570cfed4037985fb285e30ffef2c5)]:
  - @zag-js/dom-query@1.44.0
  - @zag-js/dismissable@1.44.0
  - @zag-js/core@1.44.0
  - @zag-js/aria-hidden@1.44.0
  - @zag-js/focus-trap@1.44.0
  - @zag-js/popper@1.44.0
  - @zag-js/remove-scroll@1.44.0
  - @zag-js/anatomy@1.44.0
  - @zag-js/types@1.44.0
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
  - @zag-js/aria-hidden@1.43.3
  - @zag-js/dismissable@1.43.3
  - @zag-js/focus-trap@1.43.3
  - @zag-js/popper@1.43.3
  - @zag-js/remove-scroll@1.43.3
  - @zag-js/anatomy@1.43.3
  - @zag-js/utils@1.43.3

## 1.43.2

### Patch Changes

- Updated dependencies [[`3d019ee`](https://github.com/chakra-ui/zag/commit/3d019eede4ddd578be08f4d097e063b50481224f)]:
  - @zag-js/types@1.43.2
  - @zag-js/utils@1.43.2
  - @zag-js/dom-query@1.43.2
  - @zag-js/core@1.43.2
  - @zag-js/dismissable@1.43.2
  - @zag-js/popper@1.43.2
  - @zag-js/aria-hidden@1.43.2
  - @zag-js/focus-trap@1.43.2
  - @zag-js/remove-scroll@1.43.2
  - @zag-js/anatomy@1.43.2

## 1.43.1

### Patch Changes

- Updated dependencies [[`c42b1d9`](https://github.com/chakra-ui/zag/commit/c42b1d99f22207f9d1958b58a073e79025a0ca21),
  [`9a9381d`](https://github.com/chakra-ui/zag/commit/9a9381d2dff80116623cb408a45f6622d04766b6)]:
  - @zag-js/core@1.43.1
  - @zag-js/dom-query@1.43.1
  - @zag-js/dismissable@1.43.1
  - @zag-js/aria-hidden@1.43.1
  - @zag-js/focus-trap@1.43.1
  - @zag-js/popper@1.43.1
  - @zag-js/remove-scroll@1.43.1
  - @zag-js/anatomy@1.43.1
  - @zag-js/types@1.43.1
  - @zag-js/utils@1.43.1

## 1.43.0

### Patch Changes

- [`4e06700`](https://github.com/chakra-ui/zag/commit/4e067000907a18d0c77295bf29acf59ff424ca71) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `proxyTabFocus` so tabbing out of portalled content moves to
  the next tabbable after the trigger, instead of looping back into the content when the trigger is last on the page.

- [`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Compose `data-ownedby` values when merging props, match owners as
  tokens in DOM queries, and expose `isOwnedBy` for membership checks.

- Updated dependencies [[`2b19978`](https://github.com/chakra-ui/zag/commit/2b199781b1a8d9b8a57b03dff443cf5dbf55c912),
  [`0d23ef3`](https://github.com/chakra-ui/zag/commit/0d23ef3b607dc0954de9158db30d18ad236c80d2),
  [`5b2117e`](https://github.com/chakra-ui/zag/commit/5b2117e2cc10555768e668cf614b7e3599c87901),
  [`4e06700`](https://github.com/chakra-ui/zag/commit/4e067000907a18d0c77295bf29acf59ff424ca71),
  [`9ccb894`](https://github.com/chakra-ui/zag/commit/9ccb89426e9d48483bd95739800322c4865ecacc),
  [`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04)]:
  - @zag-js/focus-trap@1.43.0
  - @zag-js/dom-query@1.43.0
  - @zag-js/popper@1.43.0
  - @zag-js/remove-scroll@1.43.0
  - @zag-js/core@1.43.0
  - @zag-js/aria-hidden@1.43.0
  - @zag-js/dismissable@1.43.0
  - @zag-js/anatomy@1.43.0
  - @zag-js/types@1.43.0
  - @zag-js/utils@1.43.0

## 1.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.42.0
  - @zag-js/core@1.42.0
  - @zag-js/types@1.42.0
  - @zag-js/aria-hidden@1.42.0
  - @zag-js/utils@1.42.0
  - @zag-js/dismissable@1.42.0
  - @zag-js/dom-query@1.42.0
  - @zag-js/focus-trap@1.42.0
  - @zag-js/popper@1.42.0
  - @zag-js/remove-scroll@1.42.0

## 1.41.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.41.2
  - @zag-js/core@1.41.2
  - @zag-js/types@1.41.2
  - @zag-js/aria-hidden@1.41.2
  - @zag-js/utils@1.41.2
  - @zag-js/dismissable@1.41.2
  - @zag-js/dom-query@1.41.2
  - @zag-js/focus-trap@1.41.2
  - @zag-js/popper@1.41.2
  - @zag-js/remove-scroll@1.41.2

## 1.41.1

### Patch Changes

- Updated dependencies [[`b39524c`](https://github.com/chakra-ui/zag/commit/b39524c181ca435e304a02f146a121d0184baf1f)]:
  - @zag-js/dismissable@1.41.1
  - @zag-js/anatomy@1.41.1
  - @zag-js/core@1.41.1
  - @zag-js/types@1.41.1
  - @zag-js/aria-hidden@1.41.1
  - @zag-js/utils@1.41.1
  - @zag-js/dom-query@1.41.1
  - @zag-js/focus-trap@1.41.1
  - @zag-js/popper@1.41.1
  - @zag-js/remove-scroll@1.41.1

## 1.41.0

### Patch Changes

- [`de7524c`](https://github.com/chakra-ui/zag/commit/de7524cfc27c2c183345ee019c547eefda2771f1) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix custom trigger elements (via `ids.trigger`) being ignored when
  shared across components (e.g. wrapping a `Popover.Trigger` in a `Tooltip` with the same id), causing broken
  positioning and a close-then-reopen cycle on trigger clicks.

- [#3127](https://github.com/chakra-ui/zag/pull/3127)
  [`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f) Thanks
  [@mbeckem](https://github.com/mbeckem)! - Fix trigger element lookups in shadow root.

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
  [`d729dc2`](https://github.com/chakra-ui/zag/commit/d729dc23d3bdb10aaac9e4016503bd6ea49b26b9),
  [`84b9e2b`](https://github.com/chakra-ui/zag/commit/84b9e2bdcbdc4e9404da94f13a663e5ff492be28)]:
  - @zag-js/core@1.41.0
  - @zag-js/dismissable@1.41.0
  - @zag-js/dom-query@1.41.0
  - @zag-js/popper@1.41.0
  - @zag-js/remove-scroll@1.41.0
  - @zag-js/aria-hidden@1.41.0
  - @zag-js/focus-trap@1.41.0
  - @zag-js/anatomy@1.41.0
  - @zag-js/types@1.41.0
  - @zag-js/utils@1.41.0

## 1.40.0

### Minor Changes

- [`a951d16`](https://github.com/chakra-ui/zag/commit/a951d16d466fbd764bb3796d434d1fbc886243b5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `finalFocusEl` and `restoreFocus` props to control focus
  behavior when the popover closes.
  - `finalFocusEl`: specify an element to receive focus instead of the trigger
  - `restoreFocus`: set to `false` to prevent focus from returning to the trigger (default `true`)

  Both work in modal and non-modal modes.

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.40.0
  - @zag-js/core@1.40.0
  - @zag-js/types@1.40.0
  - @zag-js/aria-hidden@1.40.0
  - @zag-js/utils@1.40.0
  - @zag-js/dismissable@1.40.0
  - @zag-js/dom-query@1.40.0
  - @zag-js/focus-trap@1.40.0
  - @zag-js/popper@1.40.0
  - @zag-js/remove-scroll@1.40.0

## 1.39.1

### Patch Changes

- Updated dependencies [[`44367ff`](https://github.com/chakra-ui/zag/commit/44367ffcf11d76953cae1eb4be5ebbaaf9439b82)]:
  - @zag-js/popper@1.39.1
  - @zag-js/anatomy@1.39.1
  - @zag-js/core@1.39.1
  - @zag-js/types@1.39.1
  - @zag-js/aria-hidden@1.39.1
  - @zag-js/utils@1.39.1
  - @zag-js/dismissable@1.39.1
  - @zag-js/dom-query@1.39.1
  - @zag-js/focus-trap@1.39.1
  - @zag-js/remove-scroll@1.39.1

## 1.39.0

### Minor Changes

- [#2929](https://github.com/chakra-ui/zag/pull/2929)
  [`024dc75`](https://github.com/chakra-ui/zag/commit/024dc75fdcc377ac74f7a36f8667ac064574fa0d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for multiple triggers in Dialog, Hover Card, Menu,
  Popover, and Tooltip.

  A single component instance can now be shared across multiple trigger elements. Each trigger is identified by a
  `value` passed to `getTriggerProps`:

  ```jsx
  const users = [{ id: 1, name: "Alice Johnson" }]

  const Demo = () => {
    // One dialog, many triggers
    const service = useMachine(dialog.machine, {
      id: useId(),
      // Track the active trigger change
      onTriggerValueChange({ value }) {
        const user = users.find((u) => u.id === value) ?? null
        setActiveUser(user)
      },
    })

    const api = dialog.connect(service, normalizeProps)

    return (
      <>
        {users.map((user) => (
          <button {...api.getTriggerProps({ value: user.id })}>Edit {user.name}</button>
        ))}
      </>
    )
  }
  ```

  When the component is open and a different trigger is activated, it switches and repositions without closing.
  `aria-expanded` is scoped to the active trigger, and focus returns to the correct trigger on close.

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.39.0
  - @zag-js/core@1.39.0
  - @zag-js/types@1.39.0
  - @zag-js/aria-hidden@1.39.0
  - @zag-js/utils@1.39.0
  - @zag-js/dismissable@1.39.0
  - @zag-js/dom-query@1.39.0
  - @zag-js/focus-trap@1.39.0
  - @zag-js/popper@1.39.0
  - @zag-js/remove-scroll@1.39.0

## 1.38.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.38.2
  - @zag-js/core@1.38.2
  - @zag-js/types@1.38.2
  - @zag-js/aria-hidden@1.38.2
  - @zag-js/utils@1.38.2
  - @zag-js/dismissable@1.38.2
  - @zag-js/dom-query@1.38.2
  - @zag-js/focus-trap@1.38.2
  - @zag-js/popper@1.38.2
  - @zag-js/remove-scroll@1.38.2

## 1.38.1

### Patch Changes

- Updated dependencies [[`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6),
  [`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6)]:
  - @zag-js/core@1.38.1
  - @zag-js/popper@1.38.1
  - @zag-js/anatomy@1.38.1
  - @zag-js/types@1.38.1
  - @zag-js/aria-hidden@1.38.1
  - @zag-js/utils@1.38.1
  - @zag-js/dismissable@1.38.1
  - @zag-js/dom-query@1.38.1
  - @zag-js/focus-trap@1.38.1
  - @zag-js/remove-scroll@1.38.1

## 1.38.0

### Patch Changes

- Updated dependencies [[`4a395ad`](https://github.com/chakra-ui/zag/commit/4a395adb51b4ef1516acc7d5b03f78fa5130267c)]:
  - @zag-js/dom-query@1.38.0
  - @zag-js/focus-trap@1.38.0
  - @zag-js/core@1.38.0
  - @zag-js/aria-hidden@1.38.0
  - @zag-js/dismissable@1.38.0
  - @zag-js/popper@1.38.0
  - @zag-js/remove-scroll@1.38.0
  - @zag-js/anatomy@1.38.0
  - @zag-js/types@1.38.0
  - @zag-js/utils@1.38.0

## 1.37.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.37.0
  - @zag-js/core@1.37.0
  - @zag-js/types@1.37.0
  - @zag-js/aria-hidden@1.37.0
  - @zag-js/utils@1.37.0
  - @zag-js/dismissable@1.37.0
  - @zag-js/dom-query@1.37.0
  - @zag-js/focus-trap@1.37.0
  - @zag-js/popper@1.37.0
  - @zag-js/remove-scroll@1.37.0

## 1.36.0

### Patch Changes

- [`e167d02`](https://github.com/chakra-ui/zag/commit/e167d026029d4b5ab9524bf889c9fd94d7f47d27) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `translations` prop for localization of hardcoded
  accessibility labels in clipboard, navigation-menu, popover, select, timer, toast, and tree-view machines (fixes
  #3004)
- Updated dependencies [[`7edfd5e`](https://github.com/chakra-ui/zag/commit/7edfd5e6ffa0bddde524c9bd43aa157f3fb76b72)]:
  - @zag-js/dom-query@1.36.0
  - @zag-js/core@1.36.0
  - @zag-js/aria-hidden@1.36.0
  - @zag-js/dismissable@1.36.0
  - @zag-js/focus-trap@1.36.0
  - @zag-js/popper@1.36.0
  - @zag-js/remove-scroll@1.36.0
  - @zag-js/anatomy@1.36.0
  - @zag-js/types@1.36.0
  - @zag-js/utils@1.36.0

## 1.35.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.35.3
  - @zag-js/core@1.35.3
  - @zag-js/types@1.35.3
  - @zag-js/aria-hidden@1.35.3
  - @zag-js/utils@1.35.3
  - @zag-js/dismissable@1.35.3
  - @zag-js/dom-query@1.35.3
  - @zag-js/focus-trap@1.35.3
  - @zag-js/popper@1.35.3
  - @zag-js/remove-scroll@1.35.3

## 1.35.2

### Patch Changes

- Updated dependencies [[`01840ee`](https://github.com/chakra-ui/zag/commit/01840ee6f9672bedc784a2c434b84e8741e2dc25)]:
  - @zag-js/utils@1.35.2
  - @zag-js/core@1.35.2
  - @zag-js/dismissable@1.35.2
  - @zag-js/popper@1.35.2
  - @zag-js/anatomy@1.35.2
  - @zag-js/types@1.35.2
  - @zag-js/aria-hidden@1.35.2
  - @zag-js/dom-query@1.35.2
  - @zag-js/focus-trap@1.35.2
  - @zag-js/remove-scroll@1.35.2

## 1.35.1

### Patch Changes

- Updated dependencies [[`2ab725f`](https://github.com/chakra-ui/zag/commit/2ab725f6cb4631dc8d790a3da53f8fb7713e7ec1)]:
  - @zag-js/core@1.35.1
  - @zag-js/anatomy@1.35.1
  - @zag-js/types@1.35.1
  - @zag-js/aria-hidden@1.35.1
  - @zag-js/utils@1.35.1
  - @zag-js/dismissable@1.35.1
  - @zag-js/dom-query@1.35.1
  - @zag-js/focus-trap@1.35.1
  - @zag-js/popper@1.35.1
  - @zag-js/remove-scroll@1.35.1

## 1.35.0

### Patch Changes

- [`d7ba27a`](https://github.com/chakra-ui/zag/commit/d7ba27a23b809a1dc4f076437cba1ef2620965f7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix nested popover z-index layering by running
  `trackDismissableElement` before `trackPositioning`. This ensures the dismissable layer stack sets `--layer-index` on
  the content before the popper reads the content's z-index for the positioner, resolving inconsistent layering when
  nesting popovers.
- Updated dependencies [[`b0149ce`](https://github.com/chakra-ui/zag/commit/b0149cea73d2d975d0920d1a69561b6a85c9baa0)]:
  - @zag-js/core@1.35.0
  - @zag-js/anatomy@1.35.0
  - @zag-js/types@1.35.0
  - @zag-js/aria-hidden@1.35.0
  - @zag-js/utils@1.35.0
  - @zag-js/dismissable@1.35.0
  - @zag-js/dom-query@1.35.0
  - @zag-js/focus-trap@1.35.0
  - @zag-js/popper@1.35.0
  - @zag-js/remove-scroll@1.35.0

## 1.34.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.34.1
  - @zag-js/core@1.34.1
  - @zag-js/types@1.34.1
  - @zag-js/aria-hidden@1.34.1
  - @zag-js/utils@1.34.1
  - @zag-js/dismissable@1.34.1
  - @zag-js/dom-query@1.34.1
  - @zag-js/focus-trap@1.34.1
  - @zag-js/popper@1.34.1
  - @zag-js/remove-scroll@1.34.1

## 1.34.0

### Patch Changes

- [`a20094f`](https://github.com/chakra-ui/zag/commit/a20094f6816a8a7899c82f7c866c632bb922b53c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve performance by reducing the number of style recalculations
  when scrolling with heavy content. Add `sizeMiddleware` positioning option to optionally disable the size middleware
  for better scroll performance when not using `sameWidth` or `fitViewport`.
- Updated dependencies [[`a20094f`](https://github.com/chakra-ui/zag/commit/a20094f6816a8a7899c82f7c866c632bb922b53c)]:
  - @zag-js/popper@1.34.0
  - @zag-js/anatomy@1.34.0
  - @zag-js/core@1.34.0
  - @zag-js/types@1.34.0
  - @zag-js/aria-hidden@1.34.0
  - @zag-js/utils@1.34.0
  - @zag-js/dismissable@1.34.0
  - @zag-js/dom-query@1.34.0
  - @zag-js/focus-trap@1.34.0
  - @zag-js/remove-scroll@1.34.0

## 1.33.1

### Patch Changes

- Updated dependencies [[`9817e4c`](https://github.com/chakra-ui/zag/commit/9817e4cb3b18d93408b95e7c827d35801b01a267)]:
  - @zag-js/dismissable@1.33.1
  - @zag-js/anatomy@1.33.1
  - @zag-js/core@1.33.1
  - @zag-js/types@1.33.1
  - @zag-js/aria-hidden@1.33.1
  - @zag-js/utils@1.33.1
  - @zag-js/dom-query@1.33.1
  - @zag-js/focus-trap@1.33.1
  - @zag-js/popper@1.33.1
  - @zag-js/remove-scroll@1.33.1

## 1.33.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.33.0
  - @zag-js/core@1.33.0
  - @zag-js/types@1.33.0
  - @zag-js/aria-hidden@1.33.0
  - @zag-js/utils@1.33.0
  - @zag-js/dismissable@1.33.0
  - @zag-js/dom-query@1.33.0
  - @zag-js/focus-trap@1.33.0
  - @zag-js/popper@1.33.0
  - @zag-js/remove-scroll@1.33.0

## 1.32.0

### Patch Changes

- Updated dependencies [[`99e18ef`](https://github.com/chakra-ui/zag/commit/99e18ef42866febf205c226ecad3d9210081cdbb),
  [`f824bea`](https://github.com/chakra-ui/zag/commit/f824beac2dcb4c21bdad7520a678d3ae8d208923)]:
  - @zag-js/focus-trap@1.32.0
  - @zag-js/anatomy@1.32.0
  - @zag-js/core@1.32.0
  - @zag-js/types@1.32.0
  - @zag-js/aria-hidden@1.32.0
  - @zag-js/utils@1.32.0
  - @zag-js/dismissable@1.32.0
  - @zag-js/dom-query@1.32.0
  - @zag-js/popper@1.32.0
  - @zag-js/remove-scroll@1.32.0

## 1.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.31.1
  - @zag-js/core@1.31.1
  - @zag-js/types@1.31.1
  - @zag-js/aria-hidden@1.31.1
  - @zag-js/utils@1.31.1
  - @zag-js/dismissable@1.31.1
  - @zag-js/dom-query@1.31.1
  - @zag-js/focus-trap@1.31.1
  - @zag-js/popper@1.31.1
  - @zag-js/remove-scroll@1.31.1

## 1.31.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.31.0
  - @zag-js/core@1.31.0
  - @zag-js/types@1.31.0
  - @zag-js/aria-hidden@1.31.0
  - @zag-js/utils@1.31.0
  - @zag-js/dismissable@1.31.0
  - @zag-js/dom-query@1.31.0
  - @zag-js/focus-trap@1.31.0
  - @zag-js/popper@1.31.0
  - @zag-js/remove-scroll@1.31.0

## 1.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.30.0
  - @zag-js/core@1.30.0
  - @zag-js/types@1.30.0
  - @zag-js/aria-hidden@1.30.0
  - @zag-js/utils@1.30.0
  - @zag-js/dismissable@1.30.0
  - @zag-js/dom-query@1.30.0
  - @zag-js/focus-trap@1.30.0
  - @zag-js/popper@1.30.0
  - @zag-js/remove-scroll@1.30.0

## 1.29.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.29.1
  - @zag-js/core@1.29.1
  - @zag-js/types@1.29.1
  - @zag-js/aria-hidden@1.29.1
  - @zag-js/utils@1.29.1
  - @zag-js/dismissable@1.29.1
  - @zag-js/dom-query@1.29.1
  - @zag-js/focus-trap@1.29.1
  - @zag-js/popper@1.29.1
  - @zag-js/remove-scroll@1.29.1

## 1.29.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.29.0
  - @zag-js/core@1.29.0
  - @zag-js/types@1.29.0
  - @zag-js/aria-hidden@1.29.0
  - @zag-js/utils@1.29.0
  - @zag-js/dismissable@1.29.0
  - @zag-js/dom-query@1.29.0
  - @zag-js/focus-trap@1.29.0
  - @zag-js/popper@1.29.0
  - @zag-js/remove-scroll@1.29.0

## 1.28.0

### Patch Changes

- Updated dependencies [[`c59e4f5`](https://github.com/chakra-ui/zag/commit/c59e4f5b9bc43de85649d4de95e8bf270c16acab),
  [`c656df8`](https://github.com/chakra-ui/zag/commit/c656df8846733f7b6241d152d76b515a95d6841a)]:
  - @zag-js/dom-query@1.28.0
  - @zag-js/core@1.28.0
  - @zag-js/aria-hidden@1.28.0
  - @zag-js/dismissable@1.28.0
  - @zag-js/focus-trap@1.28.0
  - @zag-js/popper@1.28.0
  - @zag-js/remove-scroll@1.28.0
  - @zag-js/anatomy@1.28.0
  - @zag-js/types@1.28.0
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
  - @zag-js/aria-hidden@1.27.1
  - @zag-js/utils@1.27.1
  - @zag-js/dismissable@1.27.1
  - @zag-js/dom-query@1.27.1
  - @zag-js/focus-trap@1.27.1
  - @zag-js/popper@1.27.1
  - @zag-js/remove-scroll@1.27.1

## 1.27.0

### Patch Changes

- [`cf6fb09`](https://github.com/chakra-ui/zag/commit/cf6fb0956aeacc236531ee90de9169a39cdde3a5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve support for shadow DOM in all focus trap components
  (dialog, popover, tour, etc.)

- Updated dependencies [[`cf5c238`](https://github.com/chakra-ui/zag/commit/cf5c23893afcccc6e7593fc73346102023245cca),
  [`cf6fb09`](https://github.com/chakra-ui/zag/commit/cf6fb0956aeacc236531ee90de9169a39cdde3a5),
  [`920e727`](https://github.com/chakra-ui/zag/commit/920e727f73940aed3c6d2b886c64200a4a5702d0)]:
  - @zag-js/remove-scroll@1.27.0
  - @zag-js/focus-trap@1.27.0
  - @zag-js/dom-query@1.27.0
  - @zag-js/utils@1.27.0
  - @zag-js/core@1.27.0
  - @zag-js/aria-hidden@1.27.0
  - @zag-js/dismissable@1.27.0
  - @zag-js/popper@1.27.0
  - @zag-js/anatomy@1.27.0
  - @zag-js/types@1.27.0

## 1.26.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.5
  - @zag-js/core@1.26.5
  - @zag-js/types@1.26.5
  - @zag-js/aria-hidden@1.26.5
  - @zag-js/utils@1.26.5
  - @zag-js/dismissable@1.26.5
  - @zag-js/dom-query@1.26.5
  - @zag-js/focus-trap@1.26.5
  - @zag-js/popper@1.26.5
  - @zag-js/remove-scroll@1.26.5

## 1.26.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.4
  - @zag-js/core@1.26.4
  - @zag-js/types@1.26.4
  - @zag-js/aria-hidden@1.26.4
  - @zag-js/utils@1.26.4
  - @zag-js/dismissable@1.26.4
  - @zag-js/dom-query@1.26.4
  - @zag-js/focus-trap@1.26.4
  - @zag-js/popper@1.26.4
  - @zag-js/remove-scroll@1.26.4

## 1.26.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.3
  - @zag-js/core@1.26.3
  - @zag-js/types@1.26.3
  - @zag-js/aria-hidden@1.26.3
  - @zag-js/utils@1.26.3
  - @zag-js/dismissable@1.26.3
  - @zag-js/dom-query@1.26.3
  - @zag-js/focus-trap@1.26.3
  - @zag-js/popper@1.26.3
  - @zag-js/remove-scroll@1.26.3

## 1.26.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.2
  - @zag-js/core@1.26.2
  - @zag-js/types@1.26.2
  - @zag-js/aria-hidden@1.26.2
  - @zag-js/utils@1.26.2
  - @zag-js/dismissable@1.26.2
  - @zag-js/dom-query@1.26.2
  - @zag-js/focus-trap@1.26.2
  - @zag-js/popper@1.26.2
  - @zag-js/remove-scroll@1.26.2

## 1.26.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.1
  - @zag-js/core@1.26.1
  - @zag-js/types@1.26.1
  - @zag-js/aria-hidden@1.26.1
  - @zag-js/utils@1.26.1
  - @zag-js/dismissable@1.26.1
  - @zag-js/dom-query@1.26.1
  - @zag-js/focus-trap@1.26.1
  - @zag-js/popper@1.26.1
  - @zag-js/remove-scroll@1.26.1

## 1.26.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.0
  - @zag-js/core@1.26.0
  - @zag-js/types@1.26.0
  - @zag-js/aria-hidden@1.26.0
  - @zag-js/utils@1.26.0
  - @zag-js/dismissable@1.26.0
  - @zag-js/dom-query@1.26.0
  - @zag-js/focus-trap@1.26.0
  - @zag-js/popper@1.26.0
  - @zag-js/remove-scroll@1.26.0

## 1.25.0

### Patch Changes

- Updated dependencies [[`b5460d3`](https://github.com/chakra-ui/zag/commit/b5460d3659635c692e9a0e5ae77b0db32af65d46)]:
  - @zag-js/focus-trap@1.25.0
  - @zag-js/aria-hidden@1.25.0
  - @zag-js/anatomy@1.25.0
  - @zag-js/core@1.25.0
  - @zag-js/types@1.25.0
  - @zag-js/utils@1.25.0
  - @zag-js/dismissable@1.25.0
  - @zag-js/dom-query@1.25.0
  - @zag-js/popper@1.25.0
  - @zag-js/remove-scroll@1.25.0

## 1.24.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.24.2
  - @zag-js/core@1.24.2
  - @zag-js/types@1.24.2
  - @zag-js/aria-hidden@1.24.2
  - @zag-js/utils@1.24.2
  - @zag-js/dismissable@1.24.2
  - @zag-js/dom-query@1.24.2
  - @zag-js/focus-trap@1.24.2
  - @zag-js/popper@1.24.2
  - @zag-js/remove-scroll@1.24.2

## 1.24.1

### Patch Changes

- Updated dependencies [[`ab0d4f7`](https://github.com/chakra-ui/zag/commit/ab0d4f73d6ca0571cb09ebad5bf724fe81e94ef8)]:
  - @zag-js/core@1.24.1
  - @zag-js/anatomy@1.24.1
  - @zag-js/types@1.24.1
  - @zag-js/aria-hidden@1.24.1
  - @zag-js/utils@1.24.1
  - @zag-js/dismissable@1.24.1
  - @zag-js/dom-query@1.24.1
  - @zag-js/focus-trap@1.24.1
  - @zag-js/popper@1.24.1
  - @zag-js/remove-scroll@1.24.1

## 1.24.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.24.0
  - @zag-js/core@1.24.0
  - @zag-js/types@1.24.0
  - @zag-js/aria-hidden@1.24.0
  - @zag-js/utils@1.24.0
  - @zag-js/dismissable@1.24.0
  - @zag-js/dom-query@1.24.0
  - @zag-js/focus-trap@1.24.0
  - @zag-js/popper@1.24.0
  - @zag-js/remove-scroll@1.24.0

## 1.23.0

### Minor Changes

- [`352c638`](https://github.com/chakra-ui/zag/commit/352c638b9d2bc9f603f3323a4bb18a87ae3fd9ab) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for layer types in dismissable layer stack. Layers can
  now be categorized as `dialog`, `popover`, `menu`, or `listbox`. This enables:
  - `data-nested` attribute on nested layers of the same type
  - `data-has-nested` attribute on parent layers with nested children of the same type
  - `--nested-layer-count` CSS variable indicating the number of nested layers of the same type

### Patch Changes

- Updated dependencies [[`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a),
  [`352c638`](https://github.com/chakra-ui/zag/commit/352c638b9d2bc9f603f3323a4bb18a87ae3fd9ab),
  [`47011ad`](https://github.com/chakra-ui/zag/commit/47011add7c99572aaa162846cf01781ea42d35ac),
  [`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a),
  [`50391e1`](https://github.com/chakra-ui/zag/commit/50391e11eb7f9af1f23f44661a8bc522c591175c)]:
  - @zag-js/dom-query@1.23.0
  - @zag-js/focus-trap@1.23.0
  - @zag-js/dismissable@1.23.0
  - @zag-js/core@1.23.0
  - @zag-js/popper@1.23.0
  - @zag-js/remove-scroll@1.23.0
  - @zag-js/anatomy@1.23.0
  - @zag-js/types@1.23.0
  - @zag-js/aria-hidden@1.23.0
  - @zag-js/utils@1.23.0

## 1.22.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.22.1
  - @zag-js/core@1.22.1
  - @zag-js/types@1.22.1
  - @zag-js/aria-hidden@1.22.1
  - @zag-js/utils@1.22.1
  - @zag-js/dismissable@1.22.1
  - @zag-js/dom-query@1.22.1
  - @zag-js/focus-trap@1.22.1
  - @zag-js/popper@1.22.1
  - @zag-js/remove-scroll@1.22.1

## 1.22.0

### Patch Changes

- Updated dependencies [[`c1f9b45`](https://github.com/chakra-ui/zag/commit/c1f9b45cf71308b1376fc70d0c5b785fd0a8e275)]:
  - @zag-js/dismissable@1.22.0
  - @zag-js/anatomy@1.22.0
  - @zag-js/core@1.22.0
  - @zag-js/types@1.22.0
  - @zag-js/aria-hidden@1.22.0
  - @zag-js/utils@1.22.0
  - @zag-js/dom-query@1.22.0
  - @zag-js/focus-trap@1.22.0
  - @zag-js/popper@1.22.0
  - @zag-js/remove-scroll@1.22.0

## 1.21.9

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.9
  - @zag-js/core@1.21.9
  - @zag-js/types@1.21.9
  - @zag-js/aria-hidden@1.21.9
  - @zag-js/utils@1.21.9
  - @zag-js/dismissable@1.21.9
  - @zag-js/dom-query@1.21.9
  - @zag-js/focus-trap@1.21.9
  - @zag-js/popper@1.21.9
  - @zag-js/remove-scroll@1.21.9

## 1.21.8

### Patch Changes

- Updated dependencies [[`dd1519a`](https://github.com/chakra-ui/zag/commit/dd1519a668f315e2feab7aed51007f3380880229)]:
  - @zag-js/dom-query@1.21.8
  - @zag-js/core@1.21.8
  - @zag-js/dismissable@1.21.8
  - @zag-js/focus-trap@1.21.8
  - @zag-js/popper@1.21.8
  - @zag-js/remove-scroll@1.21.8
  - @zag-js/anatomy@1.21.8
  - @zag-js/types@1.21.8
  - @zag-js/aria-hidden@1.21.8
  - @zag-js/utils@1.21.8

## 1.21.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.7
  - @zag-js/core@1.21.7
  - @zag-js/types@1.21.7
  - @zag-js/aria-hidden@1.21.7
  - @zag-js/utils@1.21.7
  - @zag-js/dismissable@1.21.7
  - @zag-js/dom-query@1.21.7
  - @zag-js/focus-trap@1.21.7
  - @zag-js/popper@1.21.7
  - @zag-js/remove-scroll@1.21.7

## 1.21.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.6
  - @zag-js/core@1.21.6
  - @zag-js/types@1.21.6
  - @zag-js/aria-hidden@1.21.6
  - @zag-js/utils@1.21.6
  - @zag-js/dismissable@1.21.6
  - @zag-js/dom-query@1.21.6
  - @zag-js/focus-trap@1.21.6
  - @zag-js/popper@1.21.6
  - @zag-js/remove-scroll@1.21.6

## 1.21.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.5
  - @zag-js/core@1.21.5
  - @zag-js/types@1.21.5
  - @zag-js/aria-hidden@1.21.5
  - @zag-js/utils@1.21.5
  - @zag-js/dismissable@1.21.5
  - @zag-js/dom-query@1.21.5
  - @zag-js/focus-trap@1.21.5
  - @zag-js/popper@1.21.5
  - @zag-js/remove-scroll@1.21.5

## 1.21.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.4
  - @zag-js/core@1.21.4
  - @zag-js/types@1.21.4
  - @zag-js/aria-hidden@1.21.4
  - @zag-js/utils@1.21.4
  - @zag-js/dismissable@1.21.4
  - @zag-js/dom-query@1.21.4
  - @zag-js/focus-trap@1.21.4
  - @zag-js/popper@1.21.4
  - @zag-js/remove-scroll@1.21.4

## 1.21.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.3
  - @zag-js/core@1.21.3
  - @zag-js/types@1.21.3
  - @zag-js/aria-hidden@1.21.3
  - @zag-js/utils@1.21.3
  - @zag-js/dismissable@1.21.3
  - @zag-js/dom-query@1.21.3
  - @zag-js/focus-trap@1.21.3
  - @zag-js/popper@1.21.3
  - @zag-js/remove-scroll@1.21.3

## 1.21.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.2
  - @zag-js/core@1.21.2
  - @zag-js/types@1.21.2
  - @zag-js/aria-hidden@1.21.2
  - @zag-js/utils@1.21.2
  - @zag-js/dismissable@1.21.2
  - @zag-js/dom-query@1.21.2
  - @zag-js/focus-trap@1.21.2
  - @zag-js/popper@1.21.2
  - @zag-js/remove-scroll@1.21.2

## 1.21.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.1
  - @zag-js/core@1.21.1
  - @zag-js/types@1.21.1
  - @zag-js/aria-hidden@1.21.1
  - @zag-js/utils@1.21.1
  - @zag-js/dismissable@1.21.1
  - @zag-js/dom-query@1.21.1
  - @zag-js/focus-trap@1.21.1
  - @zag-js/popper@1.21.1
  - @zag-js/remove-scroll@1.21.1

## 1.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.0
  - @zag-js/core@1.21.0
  - @zag-js/types@1.21.0
  - @zag-js/aria-hidden@1.21.0
  - @zag-js/utils@1.21.0
  - @zag-js/dismissable@1.21.0
  - @zag-js/dom-query@1.21.0
  - @zag-js/focus-trap@1.21.0
  - @zag-js/popper@1.21.0
  - @zag-js/remove-scroll@1.21.0

## 1.20.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.20.1
  - @zag-js/core@1.20.1
  - @zag-js/types@1.20.1
  - @zag-js/aria-hidden@1.20.1
  - @zag-js/utils@1.20.1
  - @zag-js/dismissable@1.20.1
  - @zag-js/dom-query@1.20.1
  - @zag-js/focus-trap@1.20.1
  - @zag-js/popper@1.20.1
  - @zag-js/remove-scroll@1.20.1

## 1.20.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.20.0
  - @zag-js/core@1.20.0
  - @zag-js/types@1.20.0
  - @zag-js/aria-hidden@1.20.0
  - @zag-js/utils@1.20.0
  - @zag-js/dismissable@1.20.0
  - @zag-js/dom-query@1.20.0
  - @zag-js/focus-trap@1.20.0
  - @zag-js/popper@1.20.0
  - @zag-js/remove-scroll@1.20.0

## 1.19.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.19.0
  - @zag-js/core@1.19.0
  - @zag-js/types@1.19.0
  - @zag-js/aria-hidden@1.19.0
  - @zag-js/utils@1.19.0
  - @zag-js/dismissable@1.19.0
  - @zag-js/dom-query@1.19.0
  - @zag-js/focus-trap@1.19.0
  - @zag-js/popper@1.19.0
  - @zag-js/remove-scroll@1.19.0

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
  - @zag-js/aria-hidden@1.18.5
  - @zag-js/utils@1.18.5
  - @zag-js/dismissable@1.18.5
  - @zag-js/dom-query@1.18.5
  - @zag-js/focus-trap@1.18.5
  - @zag-js/remove-scroll@1.18.5

## 1.18.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.4
  - @zag-js/core@1.18.4
  - @zag-js/types@1.18.4
  - @zag-js/aria-hidden@1.18.4
  - @zag-js/utils@1.18.4
  - @zag-js/dismissable@1.18.4
  - @zag-js/dom-query@1.18.4
  - @zag-js/focus-trap@1.18.4
  - @zag-js/popper@1.18.4
  - @zag-js/remove-scroll@1.18.4

## 1.18.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.3
  - @zag-js/core@1.18.3
  - @zag-js/types@1.18.3
  - @zag-js/aria-hidden@1.18.3
  - @zag-js/utils@1.18.3
  - @zag-js/dismissable@1.18.3
  - @zag-js/dom-query@1.18.3
  - @zag-js/focus-trap@1.18.3
  - @zag-js/popper@1.18.3
  - @zag-js/remove-scroll@1.18.3

## 1.18.2

### Patch Changes

- Updated dependencies [[`11843e6`](https://github.com/chakra-ui/zag/commit/11843e6adf62b906006890c8003b38da2850c8ee)]:
  - @zag-js/utils@1.18.2
  - @zag-js/core@1.18.2
  - @zag-js/dismissable@1.18.2
  - @zag-js/popper@1.18.2
  - @zag-js/anatomy@1.18.2
  - @zag-js/types@1.18.2
  - @zag-js/aria-hidden@1.18.2
  - @zag-js/dom-query@1.18.2
  - @zag-js/focus-trap@1.18.2
  - @zag-js/remove-scroll@1.18.2

## 1.18.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.1
  - @zag-js/core@1.18.1
  - @zag-js/types@1.18.1
  - @zag-js/aria-hidden@1.18.1
  - @zag-js/utils@1.18.1
  - @zag-js/dismissable@1.18.1
  - @zag-js/dom-query@1.18.1
  - @zag-js/focus-trap@1.18.1
  - @zag-js/popper@1.18.1
  - @zag-js/remove-scroll@1.18.1

## 1.18.0

### Patch Changes

- Updated dependencies [[`029a864`](https://github.com/chakra-ui/zag/commit/029a864ac9f4aab39bb2c90b3b765a32082e07af)]:
  - @zag-js/aria-hidden@1.18.0
  - @zag-js/anatomy@1.18.0
  - @zag-js/core@1.18.0
  - @zag-js/types@1.18.0
  - @zag-js/utils@1.18.0
  - @zag-js/dismissable@1.18.0
  - @zag-js/dom-query@1.18.0
  - @zag-js/focus-trap@1.18.0
  - @zag-js/popper@1.18.0
  - @zag-js/remove-scroll@1.18.0

## 1.17.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.4
  - @zag-js/core@1.17.4
  - @zag-js/types@1.17.4
  - @zag-js/aria-hidden@1.17.4
  - @zag-js/utils@1.17.4
  - @zag-js/dismissable@1.17.4
  - @zag-js/dom-query@1.17.4
  - @zag-js/focus-trap@1.17.4
  - @zag-js/popper@1.17.4
  - @zag-js/remove-scroll@1.17.4

## 1.17.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.3
  - @zag-js/core@1.17.3
  - @zag-js/types@1.17.3
  - @zag-js/aria-hidden@1.17.3
  - @zag-js/utils@1.17.3
  - @zag-js/dismissable@1.17.3
  - @zag-js/dom-query@1.17.3
  - @zag-js/focus-trap@1.17.3
  - @zag-js/popper@1.17.3
  - @zag-js/remove-scroll@1.17.3

## 1.17.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.2
  - @zag-js/core@1.17.2
  - @zag-js/types@1.17.2
  - @zag-js/aria-hidden@1.17.2
  - @zag-js/utils@1.17.2
  - @zag-js/dismissable@1.17.2
  - @zag-js/dom-query@1.17.2
  - @zag-js/focus-trap@1.17.2
  - @zag-js/popper@1.17.2
  - @zag-js/remove-scroll@1.17.2

## 1.17.1

### Patch Changes

- Updated dependencies [[`4b6302f`](https://github.com/chakra-ui/zag/commit/4b6302fc9104f1ae8cd89a0f0157884fb775a65a)]:
  - @zag-js/anatomy@1.17.1
  - @zag-js/core@1.17.1
  - @zag-js/types@1.17.1
  - @zag-js/aria-hidden@1.17.1
  - @zag-js/utils@1.17.1
  - @zag-js/dismissable@1.17.1
  - @zag-js/dom-query@1.17.1
  - @zag-js/focus-trap@1.17.1
  - @zag-js/popper@1.17.1
  - @zag-js/remove-scroll@1.17.1

## 1.17.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.0
  - @zag-js/core@1.17.0
  - @zag-js/types@1.17.0
  - @zag-js/aria-hidden@1.17.0
  - @zag-js/utils@1.17.0
  - @zag-js/dismissable@1.17.0
  - @zag-js/dom-query@1.17.0
  - @zag-js/focus-trap@1.17.0
  - @zag-js/popper@1.17.0
  - @zag-js/remove-scroll@1.17.0

## 1.16.0

### Patch Changes

- Updated dependencies [[`6f6c8f3`](https://github.com/chakra-ui/zag/commit/6f6c8f329d9eb9d9889eff4317c84a4f41d4bfb2)]:
  - @zag-js/types@1.16.0
  - @zag-js/dom-query@1.16.0
  - @zag-js/core@1.16.0
  - @zag-js/dismissable@1.16.0
  - @zag-js/focus-trap@1.16.0
  - @zag-js/popper@1.16.0
  - @zag-js/remove-scroll@1.16.0
  - @zag-js/anatomy@1.16.0
  - @zag-js/aria-hidden@1.16.0
  - @zag-js/utils@1.16.0

## 1.15.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.7
  - @zag-js/core@1.15.7
  - @zag-js/types@1.15.7
  - @zag-js/aria-hidden@1.15.7
  - @zag-js/utils@1.15.7
  - @zag-js/dismissable@1.15.7
  - @zag-js/dom-query@1.15.7
  - @zag-js/focus-trap@1.15.7
  - @zag-js/popper@1.15.7
  - @zag-js/remove-scroll@1.15.7

## 1.15.6

### Patch Changes

- [`96adb68`](https://github.com/chakra-ui/zag/commit/96adb68ab9e07828ca4686461eaff487b4e899b0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Ensure pointerdown or click event handlers only execute when the
  main button is clicked

- Updated dependencies []:
  - @zag-js/anatomy@1.15.6
  - @zag-js/core@1.15.6
  - @zag-js/types@1.15.6
  - @zag-js/aria-hidden@1.15.6
  - @zag-js/utils@1.15.6
  - @zag-js/dismissable@1.15.6
  - @zag-js/dom-query@1.15.6
  - @zag-js/focus-trap@1.15.6
  - @zag-js/popper@1.15.6
  - @zag-js/remove-scroll@1.15.6

## 1.15.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.5
  - @zag-js/core@1.15.5
  - @zag-js/types@1.15.5
  - @zag-js/aria-hidden@1.15.5
  - @zag-js/utils@1.15.5
  - @zag-js/dismissable@1.15.5
  - @zag-js/dom-query@1.15.5
  - @zag-js/focus-trap@1.15.5
  - @zag-js/popper@1.15.5
  - @zag-js/remove-scroll@1.15.5

## 1.15.4

### Patch Changes

- Updated dependencies [[`e5f698d`](https://github.com/chakra-ui/zag/commit/e5f698d082ea8ae7f9f45958c4e319de7c7b6107)]:
  - @zag-js/dom-query@1.15.4
  - @zag-js/core@1.15.4
  - @zag-js/dismissable@1.15.4
  - @zag-js/focus-trap@1.15.4
  - @zag-js/popper@1.15.4
  - @zag-js/remove-scroll@1.15.4
  - @zag-js/anatomy@1.15.4
  - @zag-js/types@1.15.4
  - @zag-js/aria-hidden@1.15.4
  - @zag-js/utils@1.15.4

## 1.15.3

### Patch Changes

- [`7efdbd0`](https://github.com/chakra-ui/zag/commit/7efdbd0d9076ef1c41e4bef7ebcaeddaf08c896d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where popover `onOpenChange` could be called twice when
  controlled

- Updated dependencies []:
  - @zag-js/anatomy@1.15.3
  - @zag-js/core@1.15.3
  - @zag-js/types@1.15.3
  - @zag-js/aria-hidden@1.15.3
  - @zag-js/utils@1.15.3
  - @zag-js/dismissable@1.15.3
  - @zag-js/dom-query@1.15.3
  - @zag-js/focus-trap@1.15.3
  - @zag-js/popper@1.15.3
  - @zag-js/remove-scroll@1.15.3

## 1.15.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.2
  - @zag-js/core@1.15.2
  - @zag-js/types@1.15.2
  - @zag-js/aria-hidden@1.15.2
  - @zag-js/utils@1.15.2
  - @zag-js/dismissable@1.15.2
  - @zag-js/dom-query@1.15.2
  - @zag-js/focus-trap@1.15.2
  - @zag-js/popper@1.15.2
  - @zag-js/remove-scroll@1.15.2

## 1.15.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.1
  - @zag-js/core@1.15.1
  - @zag-js/types@1.15.1
  - @zag-js/aria-hidden@1.15.1
  - @zag-js/utils@1.15.1
  - @zag-js/dismissable@1.15.1
  - @zag-js/dom-query@1.15.1
  - @zag-js/focus-trap@1.15.1
  - @zag-js/popper@1.15.1
  - @zag-js/remove-scroll@1.15.1

## 1.15.0

### Patch Changes

- Updated dependencies [[`5c760a7`](https://github.com/chakra-ui/zag/commit/5c760a769085232a096789c002ea6ab96608ffb6)]:
  - @zag-js/remove-scroll@1.15.0
  - @zag-js/anatomy@1.15.0
  - @zag-js/core@1.15.0
  - @zag-js/types@1.15.0
  - @zag-js/aria-hidden@1.15.0
  - @zag-js/utils@1.15.0
  - @zag-js/dismissable@1.15.0
  - @zag-js/dom-query@1.15.0
  - @zag-js/focus-trap@1.15.0
  - @zag-js/popper@1.15.0

## 1.14.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.14.0
  - @zag-js/core@1.14.0
  - @zag-js/types@1.14.0
  - @zag-js/aria-hidden@1.14.0
  - @zag-js/utils@1.14.0
  - @zag-js/dismissable@1.14.0
  - @zag-js/dom-query@1.14.0
  - @zag-js/focus-trap@1.14.0
  - @zag-js/popper@1.14.0
  - @zag-js/remove-scroll@1.14.0

## 1.13.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.13.1
  - @zag-js/core@1.13.1
  - @zag-js/types@1.13.1
  - @zag-js/aria-hidden@1.13.1
  - @zag-js/utils@1.13.1
  - @zag-js/dismissable@1.13.1
  - @zag-js/dom-query@1.13.1
  - @zag-js/focus-trap@1.13.1
  - @zag-js/popper@1.13.1
  - @zag-js/remove-scroll@1.13.1

## 1.13.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.13.0
  - @zag-js/core@1.13.0
  - @zag-js/types@1.13.0
  - @zag-js/aria-hidden@1.13.0
  - @zag-js/utils@1.13.0
  - @zag-js/dismissable@1.13.0
  - @zag-js/dom-query@1.13.0
  - @zag-js/focus-trap@1.13.0
  - @zag-js/popper@1.13.0
  - @zag-js/remove-scroll@1.13.0

## 1.12.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.4
  - @zag-js/core@1.12.4
  - @zag-js/types@1.12.4
  - @zag-js/aria-hidden@1.12.4
  - @zag-js/utils@1.12.4
  - @zag-js/dismissable@1.12.4
  - @zag-js/dom-query@1.12.4
  - @zag-js/focus-trap@1.12.4
  - @zag-js/popper@1.12.4
  - @zag-js/remove-scroll@1.12.4

## 1.12.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.3
  - @zag-js/core@1.12.3
  - @zag-js/types@1.12.3
  - @zag-js/aria-hidden@1.12.3
  - @zag-js/utils@1.12.3
  - @zag-js/dismissable@1.12.3
  - @zag-js/dom-query@1.12.3
  - @zag-js/focus-trap@1.12.3
  - @zag-js/popper@1.12.3
  - @zag-js/remove-scroll@1.12.3

## 1.12.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.2
  - @zag-js/core@1.12.2
  - @zag-js/types@1.12.2
  - @zag-js/aria-hidden@1.12.2
  - @zag-js/utils@1.12.2
  - @zag-js/dismissable@1.12.2
  - @zag-js/dom-query@1.12.2
  - @zag-js/focus-trap@1.12.2
  - @zag-js/popper@1.12.2
  - @zag-js/remove-scroll@1.12.2

## 1.12.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.1
  - @zag-js/core@1.12.1
  - @zag-js/types@1.12.1
  - @zag-js/aria-hidden@1.12.1
  - @zag-js/utils@1.12.1
  - @zag-js/dismissable@1.12.1
  - @zag-js/dom-query@1.12.1
  - @zag-js/focus-trap@1.12.1
  - @zag-js/popper@1.12.1
  - @zag-js/remove-scroll@1.12.1

## 1.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.0
  - @zag-js/core@1.12.0
  - @zag-js/types@1.12.0
  - @zag-js/aria-hidden@1.12.0
  - @zag-js/utils@1.12.0
  - @zag-js/dismissable@1.12.0
  - @zag-js/dom-query@1.12.0
  - @zag-js/focus-trap@1.12.0
  - @zag-js/popper@1.12.0
  - @zag-js/remove-scroll@1.12.0

## 1.11.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.11.0
  - @zag-js/core@1.11.0
  - @zag-js/types@1.11.0
  - @zag-js/aria-hidden@1.11.0
  - @zag-js/utils@1.11.0
  - @zag-js/dismissable@1.11.0
  - @zag-js/dom-query@1.11.0
  - @zag-js/focus-trap@1.11.0
  - @zag-js/popper@1.11.0
  - @zag-js/remove-scroll@1.11.0

## 1.10.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.10.0
  - @zag-js/core@1.10.0
  - @zag-js/types@1.10.0
  - @zag-js/aria-hidden@1.10.0
  - @zag-js/utils@1.10.0
  - @zag-js/dismissable@1.10.0
  - @zag-js/dom-query@1.10.0
  - @zag-js/focus-trap@1.10.0
  - @zag-js/popper@1.10.0
  - @zag-js/remove-scroll@1.10.0

## 1.9.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.3
  - @zag-js/core@1.9.3
  - @zag-js/types@1.9.3
  - @zag-js/aria-hidden@1.9.3
  - @zag-js/utils@1.9.3
  - @zag-js/dismissable@1.9.3
  - @zag-js/dom-query@1.9.3
  - @zag-js/focus-trap@1.9.3
  - @zag-js/popper@1.9.3
  - @zag-js/remove-scroll@1.9.3

## 1.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.2
  - @zag-js/core@1.9.2
  - @zag-js/types@1.9.2
  - @zag-js/aria-hidden@1.9.2
  - @zag-js/utils@1.9.2
  - @zag-js/dismissable@1.9.2
  - @zag-js/dom-query@1.9.2
  - @zag-js/focus-trap@1.9.2
  - @zag-js/popper@1.9.2
  - @zag-js/remove-scroll@1.9.2

## 1.9.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.1
  - @zag-js/core@1.9.1
  - @zag-js/types@1.9.1
  - @zag-js/aria-hidden@1.9.1
  - @zag-js/utils@1.9.1
  - @zag-js/dismissable@1.9.1
  - @zag-js/dom-query@1.9.1
  - @zag-js/focus-trap@1.9.1
  - @zag-js/popper@1.9.1
  - @zag-js/remove-scroll@1.9.1

## 1.9.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.0
  - @zag-js/core@1.9.0
  - @zag-js/types@1.9.0
  - @zag-js/aria-hidden@1.9.0
  - @zag-js/utils@1.9.0
  - @zag-js/dismissable@1.9.0
  - @zag-js/dom-query@1.9.0
  - @zag-js/focus-trap@1.9.0
  - @zag-js/popper@1.9.0
  - @zag-js/remove-scroll@1.9.0

## 1.8.2

### Patch Changes

- Updated dependencies [[`25d93b8`](https://github.com/chakra-ui/zag/commit/25d93b8be12e8df26ed04c5d298c66f54910fe85)]:
  - @zag-js/dom-query@1.8.2
  - @zag-js/core@1.8.2
  - @zag-js/dismissable@1.8.2
  - @zag-js/focus-trap@1.8.2
  - @zag-js/popper@1.8.2
  - @zag-js/remove-scroll@1.8.2
  - @zag-js/anatomy@1.8.2
  - @zag-js/types@1.8.2
  - @zag-js/aria-hidden@1.8.2
  - @zag-js/utils@1.8.2

## 1.8.1

### Patch Changes

- Updated dependencies [[`c3c1642`](https://github.com/chakra-ui/zag/commit/c3c164296cd643f2fb7c12c0d1fe9c406eba352f)]:
  - @zag-js/dom-query@1.8.1
  - @zag-js/core@1.8.1
  - @zag-js/dismissable@1.8.1
  - @zag-js/focus-trap@1.8.1
  - @zag-js/popper@1.8.1
  - @zag-js/remove-scroll@1.8.1
  - @zag-js/anatomy@1.8.1
  - @zag-js/types@1.8.1
  - @zag-js/aria-hidden@1.8.1
  - @zag-js/utils@1.8.1

## 1.8.0

### Patch Changes

- Updated dependencies [[`66f7828`](https://github.com/chakra-ui/zag/commit/66f7828541102fcf4f0fba05bb241e20a5ed45cb)]:
  - @zag-js/core@1.8.0
  - @zag-js/dismissable@1.8.0
  - @zag-js/anatomy@1.8.0
  - @zag-js/types@1.8.0
  - @zag-js/aria-hidden@1.8.0
  - @zag-js/utils@1.8.0
  - @zag-js/dom-query@1.8.0
  - @zag-js/focus-trap@1.8.0
  - @zag-js/popper@1.8.0
  - @zag-js/remove-scroll@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.7.0
  - @zag-js/core@1.7.0
  - @zag-js/types@1.7.0
  - @zag-js/aria-hidden@1.7.0
  - @zag-js/utils@1.7.0
  - @zag-js/dismissable@1.7.0
  - @zag-js/dom-query@1.7.0
  - @zag-js/focus-trap@1.7.0
  - @zag-js/popper@1.7.0
  - @zag-js/remove-scroll@1.7.0

## 1.6.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.2
  - @zag-js/core@1.6.2
  - @zag-js/types@1.6.2
  - @zag-js/aria-hidden@1.6.2
  - @zag-js/utils@1.6.2
  - @zag-js/dismissable@1.6.2
  - @zag-js/dom-query@1.6.2
  - @zag-js/focus-trap@1.6.2
  - @zag-js/popper@1.6.2
  - @zag-js/remove-scroll@1.6.2

## 1.6.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.1
  - @zag-js/core@1.6.1
  - @zag-js/types@1.6.1
  - @zag-js/aria-hidden@1.6.1
  - @zag-js/utils@1.6.1
  - @zag-js/dismissable@1.6.1
  - @zag-js/dom-query@1.6.1
  - @zag-js/focus-trap@1.6.1
  - @zag-js/popper@1.6.1
  - @zag-js/remove-scroll@1.6.1

## 1.6.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.0
  - @zag-js/core@1.6.0
  - @zag-js/types@1.6.0
  - @zag-js/aria-hidden@1.6.0
  - @zag-js/utils@1.6.0
  - @zag-js/dismissable@1.6.0
  - @zag-js/dom-query@1.6.0
  - @zag-js/focus-trap@1.6.0
  - @zag-js/popper@1.6.0
  - @zag-js/remove-scroll@1.6.0

## 1.5.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.5.0
  - @zag-js/core@1.5.0
  - @zag-js/types@1.5.0
  - @zag-js/aria-hidden@1.5.0
  - @zag-js/utils@1.5.0
  - @zag-js/dismissable@1.5.0
  - @zag-js/dom-query@1.5.0
  - @zag-js/focus-trap@1.5.0
  - @zag-js/popper@1.5.0
  - @zag-js/remove-scroll@1.5.0

## 1.4.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.2
  - @zag-js/core@1.4.2
  - @zag-js/types@1.4.2
  - @zag-js/aria-hidden@1.4.2
  - @zag-js/utils@1.4.2
  - @zag-js/dismissable@1.4.2
  - @zag-js/dom-query@1.4.2
  - @zag-js/focus-trap@1.4.2
  - @zag-js/popper@1.4.2
  - @zag-js/remove-scroll@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.1
  - @zag-js/core@1.4.1
  - @zag-js/types@1.4.1
  - @zag-js/aria-hidden@1.4.1
  - @zag-js/utils@1.4.1
  - @zag-js/dismissable@1.4.1
  - @zag-js/dom-query@1.4.1
  - @zag-js/focus-trap@1.4.1
  - @zag-js/popper@1.4.1
  - @zag-js/remove-scroll@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.0
  - @zag-js/core@1.4.0
  - @zag-js/types@1.4.0
  - @zag-js/aria-hidden@1.4.0
  - @zag-js/utils@1.4.0
  - @zag-js/dismissable@1.4.0
  - @zag-js/dom-query@1.4.0
  - @zag-js/focus-trap@1.4.0
  - @zag-js/popper@1.4.0
  - @zag-js/remove-scroll@1.4.0

## 1.3.3

### Patch Changes

- Updated dependencies [[`66ba41b`](https://github.com/chakra-ui/zag/commit/66ba41bb10b232ff08e3cfbfc6cbf2a1c7449e21)]:
  - @zag-js/utils@1.3.3
  - @zag-js/core@1.3.3
  - @zag-js/dismissable@1.3.3
  - @zag-js/popper@1.3.3
  - @zag-js/anatomy@1.3.3
  - @zag-js/types@1.3.3
  - @zag-js/aria-hidden@1.3.3
  - @zag-js/dom-query@1.3.3
  - @zag-js/focus-trap@1.3.3
  - @zag-js/remove-scroll@1.3.3

## 1.3.2

### Patch Changes

- [`db63d0b`](https://github.com/chakra-ui/zag/commit/db63d0b6e8eb030f60b2578e88cfcd226bfa2ccc) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Prevent stale closure in `api.setOpen(...)` methods

- Updated dependencies []:
  - @zag-js/anatomy@1.3.2
  - @zag-js/core@1.3.2
  - @zag-js/types@1.3.2
  - @zag-js/aria-hidden@1.3.2
  - @zag-js/utils@1.3.2
  - @zag-js/dismissable@1.3.2
  - @zag-js/dom-query@1.3.2
  - @zag-js/focus-trap@1.3.2
  - @zag-js/popper@1.3.2
  - @zag-js/remove-scroll@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.3.1
  - @zag-js/core@1.3.1
  - @zag-js/types@1.3.1
  - @zag-js/aria-hidden@1.3.1
  - @zag-js/utils@1.3.1
  - @zag-js/dismissable@1.3.1
  - @zag-js/dom-query@1.3.1
  - @zag-js/focus-trap@1.3.1
  - @zag-js/popper@1.3.1
  - @zag-js/remove-scroll@1.3.1

## 1.3.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.3.0
  - @zag-js/core@1.3.0
  - @zag-js/types@1.3.0
  - @zag-js/aria-hidden@1.3.0
  - @zag-js/utils@1.3.0
  - @zag-js/dismissable@1.3.0
  - @zag-js/dom-query@1.3.0
  - @zag-js/focus-trap@1.3.0
  - @zag-js/popper@1.3.0
  - @zag-js/remove-scroll@1.3.0

## 1.2.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.2.1
  - @zag-js/core@1.2.1
  - @zag-js/types@1.2.1
  - @zag-js/aria-hidden@1.2.1
  - @zag-js/utils@1.2.1
  - @zag-js/dismissable@1.2.1
  - @zag-js/dom-query@1.2.1
  - @zag-js/focus-trap@1.2.1
  - @zag-js/popper@1.2.1
  - @zag-js/remove-scroll@1.2.1

## 1.2.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.2.0
  - @zag-js/core@1.2.0
  - @zag-js/types@1.2.0
  - @zag-js/aria-hidden@1.2.0
  - @zag-js/utils@1.2.0
  - @zag-js/dismissable@1.2.0
  - @zag-js/dom-query@1.2.0
  - @zag-js/focus-trap@1.2.0
  - @zag-js/popper@1.2.0
  - @zag-js/remove-scroll@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.1.0
  - @zag-js/core@1.1.0
  - @zag-js/types@1.1.0
  - @zag-js/aria-hidden@1.1.0
  - @zag-js/utils@1.1.0
  - @zag-js/dismissable@1.1.0
  - @zag-js/dom-query@1.1.0
  - @zag-js/focus-trap@1.1.0
  - @zag-js/popper@1.1.0
  - @zag-js/remove-scroll@1.1.0

## 1.0.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.0.2
  - @zag-js/core@1.0.2
  - @zag-js/types@1.0.2
  - @zag-js/aria-hidden@1.0.2
  - @zag-js/utils@1.0.2
  - @zag-js/dismissable@1.0.2
  - @zag-js/dom-query@1.0.2
  - @zag-js/focus-trap@1.0.2
  - @zag-js/popper@1.0.2
  - @zag-js/remove-scroll@1.0.2

## 1.0.1

### Patch Changes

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
  - @zag-js/aria-hidden@1.0.1
  - @zag-js/utils@1.0.1
  - @zag-js/dismissable@1.0.1
  - @zag-js/dom-query@1.0.1
  - @zag-js/focus-trap@1.0.1
  - @zag-js/popper@1.0.1
  - @zag-js/remove-scroll@1.0.1

## 1.0.0

### Patch Changes

- Updated dependencies [[`b1caa44`](https://github.com/chakra-ui/zag/commit/b1caa44085e7f1da0ad24fc7b25178081811646c)]:
  - @zag-js/core@1.0.0
  - @zag-js/anatomy@1.0.0
  - @zag-js/types@1.0.0
  - @zag-js/aria-hidden@1.0.0
  - @zag-js/utils@1.0.0
  - @zag-js/dismissable@1.0.0
  - @zag-js/dom-query@1.0.0
  - @zag-js/focus-trap@1.0.0
  - @zag-js/popper@1.0.0
  - @zag-js/remove-scroll@1.0.0

## 0.82.2

### Patch Changes

- Updated dependencies [[`a747af4`](https://github.com/chakra-ui/zag/commit/a747af4b4dac0b47d74a2a6e9e886272f193f098),
  [`7519355`](https://github.com/chakra-ui/zag/commit/7519355cca15c10c90f47c30aaa3e8041b7089e8)]:
  - @zag-js/aria-hidden@0.82.2
  - @zag-js/dismissable@0.82.2
  - @zag-js/anatomy@0.82.2
  - @zag-js/core@0.82.2
  - @zag-js/types@0.82.2
  - @zag-js/utils@0.82.2
  - @zag-js/dom-query@0.82.2
  - @zag-js/focus-trap@0.82.2
  - @zag-js/popper@0.82.2
  - @zag-js/remove-scroll@0.82.2

## 0.82.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.82.1
  - @zag-js/core@0.82.1
  - @zag-js/types@0.82.1
  - @zag-js/aria-hidden@0.82.1
  - @zag-js/utils@0.82.1
  - @zag-js/dismissable@0.82.1
  - @zag-js/dom-query@0.82.1
  - @zag-js/focus-trap@0.82.1
  - @zag-js/popper@0.82.1
  - @zag-js/remove-scroll@0.82.1

## 0.82.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.82.0
  - @zag-js/core@0.82.0
  - @zag-js/types@0.82.0
  - @zag-js/aria-hidden@0.82.0
  - @zag-js/utils@0.82.0
  - @zag-js/dismissable@0.82.0
  - @zag-js/dom-query@0.82.0
  - @zag-js/focus-trap@0.82.0
  - @zag-js/popper@0.82.0
  - @zag-js/remove-scroll@0.82.0

## 0.81.2

### Patch Changes

- Updated dependencies [[`e9313a3`](https://github.com/chakra-ui/zag/commit/e9313a3663285a05c9ac9ac92f1c09fcb27ac818)]:
  - @zag-js/dom-query@0.81.2
  - @zag-js/dismissable@0.81.2
  - @zag-js/focus-trap@0.81.2
  - @zag-js/popper@0.81.2
  - @zag-js/remove-scroll@0.81.2
  - @zag-js/anatomy@0.81.2
  - @zag-js/core@0.81.2
  - @zag-js/types@0.81.2
  - @zag-js/aria-hidden@0.81.2
  - @zag-js/utils@0.81.2

## 0.81.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.81.1
  - @zag-js/core@0.81.1
  - @zag-js/types@0.81.1
  - @zag-js/aria-hidden@0.81.1
  - @zag-js/utils@0.81.1
  - @zag-js/dismissable@0.81.1
  - @zag-js/dom-query@0.81.1
  - @zag-js/focus-trap@0.81.1
  - @zag-js/popper@0.81.1
  - @zag-js/remove-scroll@0.81.1

## 0.81.0

### Patch Changes

- Updated dependencies [[`792939f`](https://github.com/chakra-ui/zag/commit/792939f9d9eac5a97cc46f1b0ab286666ba1edd8),
  [`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68)]:
  - @zag-js/dom-query@0.81.0
  - @zag-js/dismissable@0.81.0
  - @zag-js/types@0.81.0
  - @zag-js/focus-trap@0.81.0
  - @zag-js/popper@0.81.0
  - @zag-js/remove-scroll@0.81.0
  - @zag-js/anatomy@0.81.0
  - @zag-js/core@0.81.0
  - @zag-js/aria-hidden@0.81.0
  - @zag-js/utils@0.81.0

## 0.80.0

### Patch Changes

- Updated dependencies [[`d7617d1`](https://github.com/chakra-ui/zag/commit/d7617d1d95f93b3557eb88ba879737894da42d51)]:
  - @zag-js/dom-query@0.80.0
  - @zag-js/dismissable@0.80.0
  - @zag-js/focus-trap@0.80.0
  - @zag-js/popper@0.80.0
  - @zag-js/remove-scroll@0.80.0
  - @zag-js/anatomy@0.80.0
  - @zag-js/core@0.80.0
  - @zag-js/types@0.80.0
  - @zag-js/aria-hidden@0.80.0
  - @zag-js/utils@0.80.0

## 0.79.3

### Patch Changes

- Updated dependencies [[`5fa08c5`](https://github.com/chakra-ui/zag/commit/5fa08c5f8894d6b23570fcd9e2c7bc1ca3d50f01)]:
  - @zag-js/popper@0.79.3
  - @zag-js/dismissable@0.79.3
  - @zag-js/anatomy@0.79.3
  - @zag-js/core@0.79.3
  - @zag-js/types@0.79.3
  - @zag-js/aria-hidden@0.79.3
  - @zag-js/utils@0.79.3
  - @zag-js/dom-query@0.79.3
  - @zag-js/focus-trap@0.79.3
  - @zag-js/remove-scroll@0.79.3

## 0.79.2

### Patch Changes

- Updated dependencies [[`525e645`](https://github.com/chakra-ui/zag/commit/525e645404f56c10919cc9d36279044dff253a08),
  [`5bfca99`](https://github.com/chakra-ui/zag/commit/5bfca9934030eac6b25dd1fd78db2371a74c3b33)]:
  - @zag-js/focus-trap@0.79.2
  - @zag-js/dom-query@0.79.2
  - @zag-js/dismissable@0.79.2
  - @zag-js/popper@0.79.2
  - @zag-js/remove-scroll@0.79.2
  - @zag-js/anatomy@0.79.2
  - @zag-js/core@0.79.2
  - @zag-js/types@0.79.2
  - @zag-js/aria-hidden@0.79.2
  - @zag-js/utils@0.79.2

## 0.79.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.79.1
  - @zag-js/core@0.79.1
  - @zag-js/types@0.79.1
  - @zag-js/aria-hidden@0.79.1
  - @zag-js/utils@0.79.1
  - @zag-js/dismissable@0.79.1
  - @zag-js/dom-query@0.79.1
  - @zag-js/focus-trap@0.79.1
  - @zag-js/popper@0.79.1
  - @zag-js/remove-scroll@0.79.1

## 0.79.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.79.0
  - @zag-js/core@0.79.0
  - @zag-js/types@0.79.0
  - @zag-js/aria-hidden@0.79.0
  - @zag-js/utils@0.79.0
  - @zag-js/dismissable@0.79.0
  - @zag-js/dom-query@0.79.0
  - @zag-js/focus-trap@0.79.0
  - @zag-js/popper@0.79.0
  - @zag-js/remove-scroll@0.79.0

## 0.78.3

### Patch Changes

- Updated dependencies [[`5584a83`](https://github.com/chakra-ui/zag/commit/5584a833151ee9f2c2ef9c07b6d699addfbca18e)]:
  - @zag-js/core@0.78.3
  - @zag-js/anatomy@0.78.3
  - @zag-js/types@0.78.3
  - @zag-js/aria-hidden@0.78.3
  - @zag-js/utils@0.78.3
  - @zag-js/dismissable@0.78.3
  - @zag-js/dom-query@0.78.3
  - @zag-js/focus-trap@0.78.3
  - @zag-js/popper@0.78.3
  - @zag-js/remove-scroll@0.78.3

## 0.78.2

### Patch Changes

- Updated dependencies [[`ce85272`](https://github.com/chakra-ui/zag/commit/ce85272c3d64dd4c7bae911ec4e4b813234850c2),
  [`eb948dc`](https://github.com/chakra-ui/zag/commit/eb948dcd54ba24aa7a779199e330d1e90b180fae)]:
  - @zag-js/dom-query@0.78.2
  - @zag-js/aria-hidden@0.78.2
  - @zag-js/dismissable@0.78.2
  - @zag-js/focus-trap@0.78.2
  - @zag-js/popper@0.78.2
  - @zag-js/remove-scroll@0.78.2
  - @zag-js/anatomy@0.78.2
  - @zag-js/core@0.78.2
  - @zag-js/types@0.78.2
  - @zag-js/utils@0.78.2

## 0.78.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.78.1
  - @zag-js/core@0.78.1
  - @zag-js/types@0.78.1
  - @zag-js/aria-hidden@0.78.1
  - @zag-js/utils@0.78.1
  - @zag-js/dismissable@0.78.1
  - @zag-js/dom-query@0.78.1
  - @zag-js/popper@0.78.1
  - @zag-js/remove-scroll@0.78.1

## 0.78.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.78.0
  - @zag-js/core@0.78.0
  - @zag-js/types@0.78.0
  - @zag-js/aria-hidden@0.78.0
  - @zag-js/utils@0.78.0
  - @zag-js/dismissable@0.78.0
  - @zag-js/dom-query@0.78.0
  - @zag-js/popper@0.78.0
  - @zag-js/remove-scroll@0.78.0

## 0.77.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.77.1
  - @zag-js/core@0.77.1
  - @zag-js/types@0.77.1
  - @zag-js/aria-hidden@0.77.1
  - @zag-js/utils@0.77.1
  - @zag-js/dismissable@0.77.1
  - @zag-js/dom-query@0.77.1
  - @zag-js/popper@0.77.1
  - @zag-js/remove-scroll@0.77.1

## 0.77.0

### Patch Changes

- Updated dependencies [[`85aa147`](https://github.com/chakra-ui/zag/commit/85aa1475a83ad10a12c4fa017bcd2dc35853e758),
  [`a2af4ad`](https://github.com/chakra-ui/zag/commit/a2af4adc6a0d9438e025eadd12eb7eb513131a90)]:
  - @zag-js/remove-scroll@0.77.0
  - @zag-js/dom-query@0.77.0
  - @zag-js/utils@0.77.0
  - @zag-js/dismissable@0.77.0
  - @zag-js/popper@0.77.0
  - @zag-js/core@0.77.0
  - @zag-js/anatomy@0.77.0
  - @zag-js/types@0.77.0
  - @zag-js/aria-hidden@0.77.0

## 0.76.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.76.0
  - @zag-js/core@0.76.0
  - @zag-js/types@0.76.0
  - @zag-js/aria-hidden@0.76.0
  - @zag-js/utils@0.76.0
  - @zag-js/dismissable@0.76.0
  - @zag-js/dom-query@0.76.0
  - @zag-js/popper@0.76.0
  - @zag-js/remove-scroll@0.76.0

## 0.75.0

### Patch Changes

- [`f4a1360`](https://github.com/chakra-ui/zag/commit/f4a136053cee86615b0f9cfe9a4d5d014127f3e7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix race condition in iOS Safari where switching between multiple
  popovers causes both to close unexpectedly.

- Updated dependencies []:
  - @zag-js/anatomy@0.75.0
  - @zag-js/core@0.75.0
  - @zag-js/types@0.75.0
  - @zag-js/aria-hidden@0.75.0
  - @zag-js/utils@0.75.0
  - @zag-js/dismissable@0.75.0
  - @zag-js/dom-query@0.75.0
  - @zag-js/popper@0.75.0
  - @zag-js/remove-scroll@0.75.0

## 0.74.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.2
  - @zag-js/core@0.74.2
  - @zag-js/types@0.74.2
  - @zag-js/aria-hidden@0.74.2
  - @zag-js/utils@0.74.2
  - @zag-js/dismissable@0.74.2
  - @zag-js/dom-query@0.74.2
  - @zag-js/popper@0.74.2
  - @zag-js/remove-scroll@0.74.2

## 0.74.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.1
  - @zag-js/core@0.74.1
  - @zag-js/types@0.74.1
  - @zag-js/aria-hidden@0.74.1
  - @zag-js/utils@0.74.1
  - @zag-js/dismissable@0.74.1
  - @zag-js/dom-query@0.74.1
  - @zag-js/popper@0.74.1
  - @zag-js/remove-scroll@0.74.1

## 0.74.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.0
  - @zag-js/core@0.74.0
  - @zag-js/types@0.74.0
  - @zag-js/aria-hidden@0.74.0
  - @zag-js/utils@0.74.0
  - @zag-js/dismissable@0.74.0
  - @zag-js/dom-query@0.74.0
  - @zag-js/popper@0.74.0
  - @zag-js/remove-scroll@0.74.0

## 0.73.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.73.1
  - @zag-js/core@0.73.1
  - @zag-js/types@0.73.1
  - @zag-js/aria-hidden@0.73.1
  - @zag-js/utils@0.73.1
  - @zag-js/dismissable@0.73.1
  - @zag-js/dom-query@0.73.1
  - @zag-js/popper@0.73.1
  - @zag-js/remove-scroll@0.73.1

## 0.73.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dismissable@0.73.0
  - @zag-js/anatomy@0.73.0
  - @zag-js/core@0.73.0
  - @zag-js/types@0.73.0
  - @zag-js/aria-hidden@0.73.0
  - @zag-js/utils@0.73.0
  - @zag-js/dom-query@0.73.0
  - @zag-js/popper@0.73.0
  - @zag-js/remove-scroll@0.73.0

## 0.72.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.72.0
  - @zag-js/core@0.72.0
  - @zag-js/types@0.72.0
  - @zag-js/aria-hidden@0.72.0
  - @zag-js/utils@0.72.0
  - @zag-js/dismissable@0.72.0
  - @zag-js/dom-query@0.72.0
  - @zag-js/popper@0.72.0
  - @zag-js/remove-scroll@0.72.0

## 0.71.0

### Minor Changes

- [`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - We no longer ship `src` files in the packages.

### Patch Changes

- Updated dependencies [[`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9)]:
  - @zag-js/core@0.71.0
  - @zag-js/anatomy@0.71.0
  - @zag-js/types@0.71.0
  - @zag-js/aria-hidden@0.71.0
  - @zag-js/utils@0.71.0
  - @zag-js/dismissable@0.71.0
  - @zag-js/dom-query@0.71.0
  - @zag-js/popper@0.71.0
  - @zag-js/remove-scroll@0.71.0

## 0.70.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.70.0
  - @zag-js/core@0.70.0
  - @zag-js/types@0.70.0
  - @zag-js/aria-hidden@0.70.0
  - @zag-js/utils@0.70.0
  - @zag-js/dismissable@0.70.0
  - @zag-js/dom-query@0.70.0
  - @zag-js/popper@0.70.0
  - @zag-js/remove-scroll@0.70.0

## 0.69.0

### Patch Changes

- Updated dependencies [[`bf57d7b`](https://github.com/chakra-ui/zag/commit/bf57d7b3933daf9974eaefc443da6f3c37706bb4)]:
  - @zag-js/dom-query@0.69.0
  - @zag-js/dismissable@0.69.0
  - @zag-js/popper@0.69.0
  - @zag-js/remove-scroll@0.69.0
  - @zag-js/anatomy@0.69.0
  - @zag-js/core@0.69.0
  - @zag-js/types@0.69.0
  - @zag-js/aria-hidden@0.69.0
  - @zag-js/utils@0.69.0

## 0.68.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.68.1
  - @zag-js/core@0.68.1
  - @zag-js/types@0.68.1
  - @zag-js/aria-hidden@0.68.1
  - @zag-js/utils@0.68.1
  - @zag-js/dismissable@0.68.1
  - @zag-js/dom-query@0.68.1
  - @zag-js/popper@0.68.1
  - @zag-js/remove-scroll@0.68.1

## 0.68.0

### Patch Changes

- Updated dependencies [[`74d1848`](https://github.com/chakra-ui/zag/commit/74d18489fb64d53539fc62e5cfce7c5906720254)]:
  - @zag-js/popper@0.68.0
  - @zag-js/anatomy@0.68.0
  - @zag-js/core@0.68.0
  - @zag-js/types@0.68.0
  - @zag-js/aria-hidden@0.68.0
  - @zag-js/utils@0.68.0
  - @zag-js/dismissable@0.68.0
  - @zag-js/dom-query@0.68.0
  - @zag-js/remove-scroll@0.68.0

## 0.67.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.67.0
  - @zag-js/core@0.67.0
  - @zag-js/types@0.67.0
  - @zag-js/aria-hidden@0.67.0
  - @zag-js/utils@0.67.0
  - @zag-js/dismissable@0.67.0
  - @zag-js/dom-query@0.67.0
  - @zag-js/popper@0.67.0
  - @zag-js/remove-scroll@0.67.0

## 0.66.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.66.1
  - @zag-js/core@0.66.1
  - @zag-js/types@0.66.1
  - @zag-js/aria-hidden@0.66.1
  - @zag-js/utils@0.66.1
  - @zag-js/dismissable@0.66.1
  - @zag-js/dom-query@0.66.1
  - @zag-js/popper@0.66.1
  - @zag-js/remove-scroll@0.66.1

## 0.66.0

### Patch Changes

- [`a931be7`](https://github.com/chakra-ui/zag/commit/a931be769d79e44c8e99c8b16e479eb77782e6ca) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where popover does not restore focus when open state is
  changed programmatically

- Updated dependencies [[`54094ab`](https://github.com/chakra-ui/zag/commit/54094ab5005301b1f00ce062a7298b2399fa2b31),
  [`6e35eed`](https://github.com/chakra-ui/zag/commit/6e35eed3bea08165623539b68a8d1ce0a5e92fe1)]:
  - @zag-js/popper@0.66.0
  - @zag-js/aria-hidden@0.66.0
  - @zag-js/dismissable@0.66.0
  - @zag-js/anatomy@0.66.0
  - @zag-js/core@0.66.0
  - @zag-js/types@0.66.0
  - @zag-js/utils@0.66.0
  - @zag-js/dom-query@0.66.0
  - @zag-js/remove-scroll@0.66.0

## 0.65.1

### Patch Changes

- [`0d6d0ab`](https://github.com/chakra-ui/zag/commit/0d6d0ab41861961fd9422840e9b64e68ad907152) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue where popover doesn't restore focus when controlled
  - Fix issue where clicking the close button doesn't restore focus to the trigger
- Updated dependencies []:
  - @zag-js/anatomy@0.65.1
  - @zag-js/core@0.65.1
  - @zag-js/types@0.65.1
  - @zag-js/aria-hidden@0.65.1
  - @zag-js/utils@0.65.1
  - @zag-js/dismissable@0.65.1
  - @zag-js/dom-query@0.65.1
  - @zag-js/popper@0.65.1
  - @zag-js/remove-scroll@0.65.1

## 0.65.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.65.0
  - @zag-js/core@0.65.0
  - @zag-js/types@0.65.0
  - @zag-js/aria-hidden@0.65.0
  - @zag-js/utils@0.65.0
  - @zag-js/dismissable@0.65.0
  - @zag-js/dom-query@0.65.0
  - @zag-js/popper@0.65.0
  - @zag-js/remove-scroll@0.65.0

## 0.64.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.64.0
  - @zag-js/core@0.64.0
  - @zag-js/types@0.64.0
  - @zag-js/aria-hidden@0.64.0
  - @zag-js/utils@0.64.0
  - @zag-js/dismissable@0.64.0
  - @zag-js/dom-query@0.64.0
  - @zag-js/popper@0.64.0
  - @zag-js/remove-scroll@0.64.0

## 0.63.0

### Patch Changes

- Updated dependencies [[`ca437b9`](https://github.com/chakra-ui/zag/commit/ca437b94b49760742bad69aa57a3d6527219782a)]:
  - @zag-js/dom-query@0.63.0
  - @zag-js/aria-hidden@0.63.0
  - @zag-js/dismissable@0.63.0
  - @zag-js/popper@0.63.0
  - @zag-js/remove-scroll@0.63.0
  - @zag-js/anatomy@0.63.0
  - @zag-js/core@0.63.0
  - @zag-js/types@0.63.0
  - @zag-js/utils@0.63.0

## 0.62.1

### Patch Changes

- Updated dependencies [[`5644790`](https://github.com/chakra-ui/zag/commit/564479081d37cd06bc38043fccf9c229379a1531)]:
  - @zag-js/core@0.62.1
  - @zag-js/anatomy@0.62.1
  - @zag-js/types@0.62.1
  - @zag-js/aria-hidden@0.62.1
  - @zag-js/utils@0.62.1
  - @zag-js/dismissable@0.62.1
  - @zag-js/dom-query@0.62.1
  - @zag-js/popper@0.62.1
  - @zag-js/remove-scroll@0.62.1

## 0.62.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.62.0
  - @zag-js/core@0.62.0
  - @zag-js/types@0.62.0
  - @zag-js/aria-hidden@0.62.0
  - @zag-js/utils@0.62.0
  - @zag-js/dismissable@0.62.0
  - @zag-js/dom-query@0.62.0
  - @zag-js/popper@0.62.0
  - @zag-js/remove-scroll@0.62.0

## 0.61.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.61.1
  - @zag-js/core@0.61.1
  - @zag-js/types@0.61.1
  - @zag-js/aria-hidden@0.61.1
  - @zag-js/utils@0.61.1
  - @zag-js/dismissable@0.61.1
  - @zag-js/dom-query@0.61.1
  - @zag-js/popper@0.61.1
  - @zag-js/remove-scroll@0.61.1

## 0.61.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.61.0
  - @zag-js/core@0.61.0
  - @zag-js/types@0.61.0
  - @zag-js/aria-hidden@0.61.0
  - @zag-js/utils@0.61.0
  - @zag-js/dismissable@0.61.0
  - @zag-js/dom-query@0.61.0
  - @zag-js/popper@0.61.0
  - @zag-js/remove-scroll@0.61.0

## 0.60.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.60.0
  - @zag-js/anatomy@0.60.0
  - @zag-js/types@0.60.0
  - @zag-js/aria-hidden@0.60.0
  - @zag-js/utils@0.60.0
  - @zag-js/dismissable@0.60.0
  - @zag-js/dom-query@0.60.0
  - @zag-js/popper@0.60.0
  - @zag-js/remove-scroll@0.60.0

## 0.59.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.59.0
  - @zag-js/core@0.59.0
  - @zag-js/types@0.59.0
  - @zag-js/aria-hidden@0.59.0
  - @zag-js/utils@0.59.0
  - @zag-js/dismissable@0.59.0
  - @zag-js/dom-query@0.59.0
  - @zag-js/popper@0.59.0
  - @zag-js/remove-scroll@0.59.0

## 0.58.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.3
  - @zag-js/core@0.58.3
  - @zag-js/types@0.58.3
  - @zag-js/aria-hidden@0.58.3
  - @zag-js/utils@0.58.3
  - @zag-js/dismissable@0.58.3
  - @zag-js/dom-query@0.58.3
  - @zag-js/popper@0.58.3
  - @zag-js/remove-scroll@0.58.3

## 0.58.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.2
  - @zag-js/core@0.58.2
  - @zag-js/types@0.58.2
  - @zag-js/aria-hidden@0.58.2
  - @zag-js/utils@0.58.2
  - @zag-js/dismissable@0.58.2
  - @zag-js/dom-query@0.58.2
  - @zag-js/popper@0.58.2
  - @zag-js/remove-scroll@0.58.2

## 0.58.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.1
  - @zag-js/core@0.58.1
  - @zag-js/types@0.58.1
  - @zag-js/aria-hidden@0.58.1
  - @zag-js/utils@0.58.1
  - @zag-js/dismissable@0.58.1
  - @zag-js/dom-query@0.58.1
  - @zag-js/popper@0.58.1
  - @zag-js/remove-scroll@0.58.1

## 0.58.0

### Minor Changes

- [`9216a62`](https://github.com/chakra-ui/zag/commit/9216a625e1be9f7dd169501515297a8214f12b93) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Ensure consistent application of form related properties like
  `invalid`, `required`, and `readOnly`
  - Export `Service` from all machines for use in Lit based components.

### Patch Changes

- Updated dependencies [[`9216a62`](https://github.com/chakra-ui/zag/commit/9216a625e1be9f7dd169501515297a8214f12b93)]:
  - @zag-js/dom-query@0.58.0
  - @zag-js/aria-hidden@0.58.0
  - @zag-js/dismissable@0.58.0
  - @zag-js/popper@0.58.0
  - @zag-js/remove-scroll@0.58.0
  - @zag-js/anatomy@0.58.0
  - @zag-js/core@0.58.0
  - @zag-js/types@0.58.0
  - @zag-js/utils@0.58.0

## 0.57.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dismissable@0.57.0
  - @zag-js/anatomy@0.57.0
  - @zag-js/core@0.57.0
  - @zag-js/types@0.57.0
  - @zag-js/aria-hidden@0.57.0
  - @zag-js/utils@0.57.0
  - @zag-js/dom-query@0.57.0
  - @zag-js/popper@0.57.0
  - @zag-js/remove-scroll@0.57.0

## 0.56.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.56.1
  - @zag-js/core@0.56.1
  - @zag-js/types@0.56.1
  - @zag-js/aria-hidden@0.56.1
  - @zag-js/utils@0.56.1
  - @zag-js/dismissable@0.56.1
  - @zag-js/dom-query@0.56.1
  - @zag-js/popper@0.56.1
  - @zag-js/remove-scroll@0.56.1

## 0.56.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.56.0
  - @zag-js/core@0.56.0
  - @zag-js/types@0.56.0
  - @zag-js/aria-hidden@0.56.0
  - @zag-js/utils@0.56.0
  - @zag-js/dismissable@0.56.0
  - @zag-js/dom-query@0.56.0
  - @zag-js/popper@0.56.0
  - @zag-js/remove-scroll@0.56.0

## 0.55.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.55.0
  - @zag-js/core@0.55.0
  - @zag-js/types@0.55.0
  - @zag-js/aria-hidden@0.55.0
  - @zag-js/utils@0.55.0
  - @zag-js/dismissable@0.55.0
  - @zag-js/dom-query@0.55.0
  - @zag-js/popper@0.55.0
  - @zag-js/remove-scroll@0.55.0

## 0.54.0

### Patch Changes

- Updated dependencies [[`590c177`](https://github.com/chakra-ui/zag/commit/590c1779f5208fb99114c872175e779508f2f96d)]:
  - @zag-js/core@0.54.0
  - @zag-js/anatomy@0.54.0
  - @zag-js/types@0.54.0
  - @zag-js/aria-hidden@0.54.0
  - @zag-js/utils@0.54.0
  - @zag-js/dismissable@0.54.0
  - @zag-js/dom-query@0.54.0
  - @zag-js/popper@0.54.0
  - @zag-js/remove-scroll@0.54.0

## 0.53.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.53.0
  - @zag-js/core@0.53.0
  - @zag-js/types@0.53.0
  - @zag-js/aria-hidden@0.53.0
  - @zag-js/utils@0.53.0
  - @zag-js/dismissable@0.53.0
  - @zag-js/dom-query@0.53.0
  - @zag-js/popper@0.53.0
  - @zag-js/remove-scroll@0.53.0

## 0.52.0

### Patch Changes

- [`e4a50e6`](https://github.com/chakra-ui/zag/commit/e4a50e62f5770affc5a169a5916abe6428e7053c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `autoFocus` was not implemented. Now, it
  determines whether the popover should autofocus on open
  - when `true`, the first focusable element or the content is focused
  - when `false`, the content is focused

- [#1543](https://github.com/chakra-ui/zag/pull/1543)
  [`fcb085b`](https://github.com/chakra-ui/zag/commit/fcb085b9d671d0c5721330af81f23a03acd79e4a) Thanks
  [@tsukkee](https://github.com/tsukkee)! - Fix the issue where page scroll resets on opening popover

- Updated dependencies []:
  - @zag-js/anatomy@0.52.0
  - @zag-js/core@0.52.0
  - @zag-js/types@0.52.0
  - @zag-js/aria-hidden@0.52.0
  - @zag-js/utils@0.52.0
  - @zag-js/dismissable@0.52.0
  - @zag-js/dom-query@0.52.0
  - @zag-js/popper@0.52.0
  - @zag-js/remove-scroll@0.52.0

## 0.51.2

### Patch Changes

- Updated dependencies [[`62eb21b`](https://github.com/chakra-ui/zag/commit/62eb21b60355dd0645936baf4692315134e7488c),
  [`70c2108`](https://github.com/chakra-ui/zag/commit/70c2108928746583687ac50ec51bc701c217ffdc)]:
  - @zag-js/core@0.51.2
  - @zag-js/dom-query@0.51.2
  - @zag-js/dismissable@0.51.2
  - @zag-js/aria-hidden@0.51.2
  - @zag-js/popper@0.51.2
  - @zag-js/remove-scroll@0.51.2
  - @zag-js/anatomy@0.51.2
  - @zag-js/types@0.51.2
  - @zag-js/utils@0.51.2

## 0.51.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.51.1
  - @zag-js/core@0.51.1
  - @zag-js/types@0.51.1
  - @zag-js/aria-hidden@0.51.1
  - @zag-js/utils@0.51.1
  - @zag-js/dismissable@0.51.1
  - @zag-js/dom-query@0.51.1
  - @zag-js/popper@0.51.1
  - @zag-js/remove-scroll@0.51.1

## 0.51.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.51.0
  - @zag-js/core@0.51.0
  - @zag-js/types@0.51.0
  - @zag-js/aria-hidden@0.51.0
  - @zag-js/utils@0.51.0
  - @zag-js/dismissable@0.51.0
  - @zag-js/dom-query@0.51.0
  - @zag-js/popper@0.51.0
  - @zag-js/remove-scroll@0.51.0

## 0.50.0

### Minor Changes

- [`bbe0c77`](https://github.com/chakra-ui/zag/commit/bbe0c7795c4e045530f14ef7266f704529ef11c3) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rename `closeOnEsc` to `closeOnEscape` to be consistent with
  dialog machine

### Patch Changes

- Updated dependencies [[`6784564`](https://github.com/chakra-ui/zag/commit/678456443f1ae958bb93bee8448e04a4ff2ce238)]:
  - @zag-js/popper@0.50.0
  - @zag-js/anatomy@0.50.0
  - @zag-js/core@0.50.0
  - @zag-js/types@0.50.0
  - @zag-js/aria-hidden@0.50.0
  - @zag-js/utils@0.50.0
  - @zag-js/dismissable@0.50.0
  - @zag-js/dom-query@0.50.0
  - @zag-js/remove-scroll@0.50.0

## 0.49.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.49.0
  - @zag-js/anatomy@0.49.0
  - @zag-js/types@0.49.0
  - @zag-js/aria-hidden@0.49.0
  - @zag-js/utils@0.49.0
  - @zag-js/dismissable@0.49.0
  - @zag-js/dom-query@0.49.0
  - @zag-js/popper@0.49.0
  - @zag-js/remove-scroll@0.49.0
  - @zag-js/tabbable@0.49.0

## 0.48.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.48.0
  - @zag-js/core@0.48.0
  - @zag-js/types@0.48.0
  - @zag-js/aria-hidden@0.48.0
  - @zag-js/utils@0.48.0
  - @zag-js/dismissable@0.48.0
  - @zag-js/dom-query@0.48.0
  - @zag-js/popper@0.48.0
  - @zag-js/remove-scroll@0.48.0
  - @zag-js/tabbable@0.48.0

## 0.47.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.47.0
  - @zag-js/core@0.47.0
  - @zag-js/types@0.47.0
  - @zag-js/aria-hidden@0.47.0
  - @zag-js/utils@0.47.0
  - @zag-js/dismissable@0.47.0
  - @zag-js/dom-query@0.47.0
  - @zag-js/popper@0.47.0
  - @zag-js/remove-scroll@0.47.0
  - @zag-js/tabbable@0.47.0

## 0.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.46.0
  - @zag-js/core@0.46.0
  - @zag-js/types@0.46.0
  - @zag-js/aria-hidden@0.46.0
  - @zag-js/utils@0.46.0
  - @zag-js/dismissable@0.46.0
  - @zag-js/dom-query@0.46.0
  - @zag-js/popper@0.46.0
  - @zag-js/remove-scroll@0.46.0
  - @zag-js/tabbable@0.46.0

## 0.45.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.45.0
  - @zag-js/core@0.45.0
  - @zag-js/types@0.45.0
  - @zag-js/aria-hidden@0.45.0
  - @zag-js/utils@0.45.0
  - @zag-js/dismissable@0.45.0
  - @zag-js/dom-query@0.45.0
  - @zag-js/popper@0.45.0
  - @zag-js/remove-scroll@0.45.0
  - @zag-js/tabbable@0.45.0

## 0.44.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.44.0
  - @zag-js/core@0.44.0
  - @zag-js/types@0.44.0
  - @zag-js/aria-hidden@0.44.0
  - @zag-js/utils@0.44.0
  - @zag-js/dismissable@0.44.0
  - @zag-js/dom-query@0.44.0
  - @zag-js/popper@0.44.0
  - @zag-js/remove-scroll@0.44.0
  - @zag-js/tabbable@0.44.0

## 0.43.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.43.0
  - @zag-js/core@0.43.0
  - @zag-js/types@0.43.0
  - @zag-js/aria-hidden@0.43.0
  - @zag-js/utils@0.43.0
  - @zag-js/dismissable@0.43.0
  - @zag-js/dom-query@0.43.0
  - @zag-js/popper@0.43.0
  - @zag-js/remove-scroll@0.43.0
  - @zag-js/tabbable@0.43.0

## 0.42.0

### Patch Changes

- Updated dependencies [[`c55ff29`](https://github.com/chakra-ui/zag/commit/c55ff297a408779232146953daa0b5aba6e14d9e)]:
  - @zag-js/tabbable@0.42.0
  - @zag-js/dismissable@0.42.0
  - @zag-js/anatomy@0.42.0
  - @zag-js/core@0.42.0
  - @zag-js/types@0.42.0
  - @zag-js/aria-hidden@0.42.0
  - @zag-js/utils@0.42.0
  - @zag-js/dom-query@0.42.0
  - @zag-js/popper@0.42.0
  - @zag-js/remove-scroll@0.42.0

## 0.41.0

### Patch Changes

- Updated dependencies [[`e47d60d`](https://github.com/chakra-ui/zag/commit/e47d60d2d9357eb24331d12f330d46e2f545f45d)]:
  - @zag-js/dismissable@0.41.0
  - @zag-js/anatomy@0.41.0
  - @zag-js/core@0.41.0
  - @zag-js/types@0.41.0
  - @zag-js/aria-hidden@0.41.0
  - @zag-js/utils@0.41.0
  - @zag-js/dom-query@0.41.0
  - @zag-js/popper@0.41.0
  - @zag-js/remove-scroll@0.41.0
  - @zag-js/tabbable@0.41.0

## 0.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.40.0
  - @zag-js/core@0.40.0
  - @zag-js/types@0.40.0
  - @zag-js/aria-hidden@0.40.0
  - @zag-js/utils@0.40.0
  - @zag-js/dismissable@0.40.0
  - @zag-js/dom-query@0.40.0
  - @zag-js/popper@0.40.0
  - @zag-js/remove-scroll@0.40.0
  - @zag-js/tabbable@0.40.0

## 0.39.0

### Patch Changes

- Updated dependencies [[`27f9ec0`](https://github.com/chakra-ui/zag/commit/27f9ec0812f19228921158885107ed43d559544a),
  [`565a7e4`](https://github.com/chakra-ui/zag/commit/565a7e46070edb7bb2a39ed9d065dcaee418db83)]:
  - @zag-js/dismissable@0.39.0
  - @zag-js/popper@0.39.0
  - @zag-js/anatomy@0.39.0
  - @zag-js/core@0.39.0
  - @zag-js/types@0.39.0
  - @zag-js/aria-hidden@0.39.0
  - @zag-js/utils@0.39.0
  - @zag-js/dom-query@0.39.0
  - @zag-js/remove-scroll@0.39.0
  - @zag-js/tabbable@0.39.0

## 0.38.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.38.1
  - @zag-js/core@0.38.1
  - @zag-js/types@0.38.1
  - @zag-js/aria-hidden@0.38.1
  - @zag-js/utils@0.38.1
  - @zag-js/dismissable@0.38.1
  - @zag-js/dom-query@0.38.1
  - @zag-js/popper@0.38.1
  - @zag-js/remove-scroll@0.38.1
  - @zag-js/tabbable@0.38.1

## 0.38.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.38.0
  - @zag-js/core@0.38.0
  - @zag-js/types@0.38.0
  - @zag-js/aria-hidden@0.38.0
  - @zag-js/utils@0.38.0
  - @zag-js/dismissable@0.38.0
  - @zag-js/dom-query@0.38.0
  - @zag-js/popper@0.38.0
  - @zag-js/remove-scroll@0.38.0
  - @zag-js/tabbable@0.38.0

## 0.37.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.37.3
  - @zag-js/core@0.37.3
  - @zag-js/types@0.37.3
  - @zag-js/aria-hidden@0.37.3
  - @zag-js/utils@0.37.3
  - @zag-js/dismissable@0.37.3
  - @zag-js/dom-query@0.37.3
  - @zag-js/popper@0.37.3
  - @zag-js/remove-scroll@0.37.3
  - @zag-js/tabbable@0.37.3

## 0.37.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.37.2
  - @zag-js/core@0.37.2
  - @zag-js/types@0.37.2
  - @zag-js/aria-hidden@0.37.2
  - @zag-js/utils@0.37.2
  - @zag-js/dismissable@0.37.2
  - @zag-js/dom-query@0.37.2
  - @zag-js/popper@0.37.2
  - @zag-js/remove-scroll@0.37.2
  - @zag-js/tabbable@0.37.2

## 0.37.1

### Patch Changes

- [`d9d5263`](https://github.com/chakra-ui/zag/commit/d9d52636fbd3a731a4764b865ac82afd4f163baf) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose `splitProps` function to improve DX of creating custom
  components on top of Zag.js

- Updated dependencies []:
  - @zag-js/anatomy@0.37.1
  - @zag-js/core@0.37.1
  - @zag-js/types@0.37.1
  - @zag-js/aria-hidden@0.37.1
  - @zag-js/utils@0.37.1
  - @zag-js/dismissable@0.37.1
  - @zag-js/dom-query@0.37.1
  - @zag-js/popper@0.37.1
  - @zag-js/remove-scroll@0.37.1
  - @zag-js/tabbable@0.37.1

## 0.37.0

### Patch Changes

- Updated dependencies [[`2a024fb`](https://github.com/chakra-ui/zag/commit/2a024fbd2e98343218d4d658e91f1d8c751e1a4d)]:
  - @zag-js/types@0.37.0
  - @zag-js/dismissable@0.37.0
  - @zag-js/anatomy@0.37.0
  - @zag-js/core@0.37.0
  - @zag-js/aria-hidden@0.37.0
  - @zag-js/utils@0.37.0
  - @zag-js/dom-query@0.37.0
  - @zag-js/popper@0.37.0
  - @zag-js/remove-scroll@0.37.0
  - @zag-js/tabbable@0.37.0

## 0.36.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.3
  - @zag-js/core@0.36.3
  - @zag-js/types@0.36.3
  - @zag-js/aria-hidden@0.36.3
  - @zag-js/utils@0.36.3
  - @zag-js/dismissable@0.36.3
  - @zag-js/dom-query@0.36.3
  - @zag-js/popper@0.36.3
  - @zag-js/remove-scroll@0.36.3
  - @zag-js/tabbable@0.36.3

## 0.36.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.2
  - @zag-js/core@0.36.2
  - @zag-js/types@0.36.2
  - @zag-js/aria-hidden@0.36.2
  - @zag-js/utils@0.36.2
  - @zag-js/dismissable@0.36.2
  - @zag-js/dom-query@0.36.2
  - @zag-js/popper@0.36.2
  - @zag-js/remove-scroll@0.36.2
  - @zag-js/tabbable@0.36.2

## 0.36.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.1
  - @zag-js/core@0.36.1
  - @zag-js/types@0.36.1
  - @zag-js/aria-hidden@0.36.1
  - @zag-js/utils@0.36.1
  - @zag-js/dismissable@0.36.1
  - @zag-js/dom-query@0.36.1
  - @zag-js/popper@0.36.1
  - @zag-js/remove-scroll@0.36.1
  - @zag-js/tabbable@0.36.1

## 0.36.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dismissable@0.36.0
  - @zag-js/anatomy@0.36.0
  - @zag-js/core@0.36.0
  - @zag-js/types@0.36.0
  - @zag-js/aria-hidden@0.36.0
  - @zag-js/utils@0.36.0
  - @zag-js/dom-query@0.36.0
  - @zag-js/popper@0.36.0
  - @zag-js/remove-scroll@0.36.0
  - @zag-js/tabbable@0.36.0

## 0.35.0

### Minor Changes

- [`3881f34`](https://github.com/chakra-ui/zag/commit/3881f34622d7a6067e7a2e4eecbe83fa778bdb9e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for `open.controlled` in the machine context as a way
  to fully control the machine's open state programmatically.

### Patch Changes

- Updated dependencies [[`76c1231`](https://github.com/chakra-ui/zag/commit/76c12313f68da94651360c23b065eab9b3d9d6f0),
  [`0216161`](https://github.com/chakra-ui/zag/commit/0216161fd3d429409abc96941d33a0c333ef8d36),
  [`d206b3a`](https://github.com/chakra-ui/zag/commit/d206b3a9df7f375da640e12590939a7994f41b9e)]:
  - @zag-js/remove-scroll@0.35.0
  - @zag-js/core@0.35.0
  - @zag-js/popper@0.35.0
  - @zag-js/anatomy@0.35.0
  - @zag-js/types@0.35.0
  - @zag-js/aria-hidden@0.35.0
  - @zag-js/utils@0.35.0
  - @zag-js/dismissable@0.35.0
  - @zag-js/dom-query@0.35.0
  - @zag-js/tabbable@0.35.0

## 0.34.0

### Patch Changes

- [`e037484`](https://github.com/chakra-ui/zag/commit/e0374847390a88e69d6e4b33f42fc6ab6291b2a8) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where positioning doesn't work as expected when combined
  with entry/exit animations in the presence component

- Updated dependencies []:
  - @zag-js/anatomy@0.34.0
  - @zag-js/core@0.34.0
  - @zag-js/types@0.34.0
  - @zag-js/aria-hidden@0.34.0
  - @zag-js/utils@0.34.0
  - @zag-js/dismissable@0.34.0
  - @zag-js/dom-query@0.34.0
  - @zag-js/popper@0.34.0
  - @zag-js/remove-scroll@0.34.0
  - @zag-js/tabbable@0.34.0

## 0.33.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.33.2
  - @zag-js/core@0.33.2
  - @zag-js/types@0.33.2
  - @zag-js/aria-hidden@0.33.2
  - @zag-js/utils@0.33.2
  - @zag-js/dismissable@0.33.2
  - @zag-js/dom-query@0.33.2
  - @zag-js/popper@0.33.2
  - @zag-js/remove-scroll@0.33.2
  - @zag-js/tabbable@0.33.2

## 0.33.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.33.1
  - @zag-js/anatomy@0.33.1
  - @zag-js/types@0.33.1
  - @zag-js/aria-hidden@0.33.1
  - @zag-js/utils@0.33.1
  - @zag-js/dismissable@0.33.1
  - @zag-js/dom-query@0.33.1
  - @zag-js/popper@0.33.1
  - @zag-js/remove-scroll@0.33.1
  - @zag-js/tabbable@0.33.1

## 0.33.0

### Patch Changes

- Updated dependencies [[`7872cdf`](https://github.com/chakra-ui/zag/commit/7872cdf8aeb28b9a30cd4a016bd12e5366054511)]:
  - @zag-js/core@0.33.0
  - @zag-js/anatomy@0.33.0
  - @zag-js/types@0.33.0
  - @zag-js/aria-hidden@0.33.0
  - @zag-js/utils@0.33.0
  - @zag-js/dismissable@0.33.0
  - @zag-js/dom-query@0.33.0
  - @zag-js/popper@0.33.0
  - @zag-js/remove-scroll@0.33.0
  - @zag-js/tabbable@0.33.0

## 0.32.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.32.1
  - @zag-js/core@0.32.1
  - @zag-js/types@0.32.1
  - @zag-js/aria-hidden@0.32.1
  - @zag-js/utils@0.32.1
  - @zag-js/dismissable@0.32.1
  - @zag-js/dom-query@0.32.1
  - @zag-js/popper@0.32.1
  - @zag-js/remove-scroll@0.32.1
  - @zag-js/tabbable@0.32.1

## 0.32.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.32.0
  - @zag-js/core@0.32.0
  - @zag-js/types@0.32.0
  - @zag-js/aria-hidden@0.32.0
  - @zag-js/utils@0.32.0
  - @zag-js/dismissable@0.32.0
  - @zag-js/dom-query@0.32.0
  - @zag-js/popper@0.32.0
  - @zag-js/remove-scroll@0.32.0
  - @zag-js/tabbable@0.32.0

## 0.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.31.1
  - @zag-js/core@0.31.1
  - @zag-js/types@0.31.1
  - @zag-js/aria-hidden@0.31.1
  - @zag-js/utils@0.31.1
  - @zag-js/dismissable@0.31.1
  - @zag-js/dom-query@0.31.1
  - @zag-js/popper@0.31.1
  - @zag-js/remove-scroll@0.31.1
  - @zag-js/tabbable@0.31.1

## 0.31.0

### Patch Changes

- Updated dependencies [[`1b636579`](https://github.com/chakra-ui/zag/commit/1b63657923c69350e2f148e3ab9f22bc384af4a4)]:
  - @zag-js/popper@0.31.0
  - @zag-js/anatomy@0.31.0
  - @zag-js/core@0.31.0
  - @zag-js/types@0.31.0
  - @zag-js/aria-hidden@0.31.0
  - @zag-js/utils@0.31.0
  - @zag-js/dismissable@0.31.0
  - @zag-js/dom-query@0.31.0
  - @zag-js/remove-scroll@0.31.0
  - @zag-js/tabbable@0.31.0

## 0.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.30.0
  - @zag-js/core@0.30.0
  - @zag-js/types@0.30.0
  - @zag-js/aria-hidden@0.30.0
  - @zag-js/utils@0.30.0
  - @zag-js/dismissable@0.30.0
  - @zag-js/dom-query@0.30.0
  - @zag-js/popper@0.30.0
  - @zag-js/remove-scroll@0.30.0
  - @zag-js/tabbable@0.30.0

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
  - @zag-js/aria-hidden@0.29.0
  - @zag-js/utils@0.29.0
  - @zag-js/dismissable@0.29.0
  - @zag-js/dom-query@0.29.0
  - @zag-js/popper@0.29.0
  - @zag-js/remove-scroll@0.29.0
  - @zag-js/tabbable@0.29.0

## 0.28.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.28.1
  - @zag-js/core@0.28.1
  - @zag-js/types@0.28.1
  - @zag-js/aria-hidden@0.28.1
  - @zag-js/utils@0.28.1
  - @zag-js/dismissable@0.28.1
  - @zag-js/dom-query@0.28.1
  - @zag-js/popper@0.28.1
  - @zag-js/remove-scroll@0.28.1
  - @zag-js/tabbable@0.28.1

## 0.28.0

### Patch Changes

- Updated dependencies [[`e433b3ee`](https://github.com/chakra-ui/zag/commit/e433b3ee5b49a1099b8be2df99a4a5056fc1ecfd)]:
  - @zag-js/utils@0.28.0
  - @zag-js/core@0.28.0
  - @zag-js/dismissable@0.28.0
  - @zag-js/popper@0.28.0
  - @zag-js/anatomy@0.28.0
  - @zag-js/types@0.28.0
  - @zag-js/aria-hidden@0.28.0
  - @zag-js/dom-query@0.28.0
  - @zag-js/remove-scroll@0.28.0
  - @zag-js/tabbable@0.28.0

## 0.27.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.27.1
  - @zag-js/core@0.27.1
  - @zag-js/types@0.27.1
  - @zag-js/aria-hidden@0.27.1
  - @zag-js/utils@0.27.1
  - @zag-js/dismissable@0.27.1
  - @zag-js/dom-query@0.27.1
  - @zag-js/popper@0.27.1
  - @zag-js/remove-scroll@0.27.1
  - @zag-js/tabbable@0.27.1

## 0.27.0

### Patch Changes

- Updated dependencies [[`152b0a78`](https://github.com/chakra-ui/zag/commit/152b0a78b6ba18442f38164ce90789bc243f6e00)]:
  - @zag-js/core@0.27.0
  - @zag-js/anatomy@0.27.0
  - @zag-js/types@0.27.0
  - @zag-js/aria-hidden@0.27.0
  - @zag-js/utils@0.27.0
  - @zag-js/dismissable@0.27.0
  - @zag-js/dom-query@0.27.0
  - @zag-js/popper@0.27.0
  - @zag-js/remove-scroll@0.27.0
  - @zag-js/tabbable@0.27.0

## 0.26.0

### Patch Changes

- [`041a9e00`](https://github.com/chakra-ui/zag/commit/041a9e00e503ce62a198db45ea7b757de7c39263) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `dir` attribute was not applied to all element
  parts

- Updated dependencies []:
  - @zag-js/anatomy@0.26.0
  - @zag-js/core@0.26.0
  - @zag-js/types@0.26.0
  - @zag-js/aria-hidden@0.26.0
  - @zag-js/utils@0.26.0
  - @zag-js/dismissable@0.26.0
  - @zag-js/dom-query@0.26.0
  - @zag-js/popper@0.26.0
  - @zag-js/remove-scroll@0.26.0
  - @zag-js/tabbable@0.26.0

## 0.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.25.0
  - @zag-js/core@0.25.0
  - @zag-js/types@0.25.0
  - @zag-js/aria-hidden@0.25.0
  - @zag-js/utils@0.25.0
  - @zag-js/dismissable@0.25.0
  - @zag-js/dom-query@0.25.0
  - @zag-js/popper@0.25.0
  - @zag-js/remove-scroll@0.25.0
  - @zag-js/tabbable@0.25.0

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
  - @zag-js/aria-hidden@0.24.0
  - @zag-js/utils@0.24.0
  - @zag-js/dismissable@0.24.0
  - @zag-js/dom-query@0.24.0
  - @zag-js/remove-scroll@0.24.0
  - @zag-js/tabbable@0.24.0

## 0.23.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.23.0
  - @zag-js/core@0.23.0
  - @zag-js/types@0.23.0
  - @zag-js/aria-hidden@0.23.0
  - @zag-js/utils@0.23.0
  - @zag-js/dismissable@0.23.0
  - @zag-js/dom-query@0.23.0
  - @zag-js/popper@0.23.0
  - @zag-js/remove-scroll@0.23.0
  - @zag-js/tabbable@0.23.0

## 0.22.0

### Patch Changes

- Updated dependencies [[`6d439ac2`](https://github.com/chakra-ui/zag/commit/6d439ac2171d3158e8ba43dcc35f84e52707dae6)]:
  - @zag-js/dismissable@0.22.0
  - @zag-js/anatomy@0.22.0
  - @zag-js/core@0.22.0
  - @zag-js/types@0.22.0
  - @zag-js/aria-hidden@0.22.0
  - @zag-js/utils@0.22.0
  - @zag-js/dom-query@0.22.0
  - @zag-js/popper@0.22.0
  - @zag-js/remove-scroll@0.22.0
  - @zag-js/tabbable@0.22.0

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

- Updated dependencies [[`e9d425c4`](https://github.com/chakra-ui/zag/commit/e9d425c427e0b9386680c8e7906f71a8c9a45978)]:
  - @zag-js/popper@0.21.0
  - @zag-js/anatomy@0.21.0
  - @zag-js/core@0.21.0
  - @zag-js/types@0.21.0
  - @zag-js/aria-hidden@0.21.0
  - @zag-js/utils@0.21.0
  - @zag-js/dismissable@0.21.0
  - @zag-js/dom-query@0.21.0
  - @zag-js/remove-scroll@0.21.0
  - @zag-js/tabbable@0.21.0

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
  - @zag-js/aria-hidden@0.20.0
  - @zag-js/utils@0.20.0
  - @zag-js/dismissable@0.20.0
  - @zag-js/dom-query@0.20.0
  - @zag-js/popper@0.20.0
  - @zag-js/remove-scroll@0.20.0
  - @zag-js/tabbable@0.20.0

## 0.19.1

### Patch Changes

- Updated dependencies [[`f5dff3f4`](https://github.com/chakra-ui/zag/commit/f5dff3f4e1a13d5315d3bcfcc1295952b46e4016),
  [`3f0b6a19`](https://github.com/chakra-ui/zag/commit/3f0b6a19dcf9779846efb2bc093235299301bbdb)]:
  - @zag-js/utils@0.19.1
  - @zag-js/core@0.19.1
  - @zag-js/dismissable@0.19.1
  - @zag-js/popper@0.19.1
  - @zag-js/anatomy@0.19.1
  - @zag-js/types@0.19.1
  - @zag-js/aria-hidden@0.19.1
  - @zag-js/dom-query@0.19.1
  - @zag-js/remove-scroll@0.19.1
  - @zag-js/tabbable@0.19.1

## 0.19.0

### Patch Changes

- Updated dependencies [[`8845d75a`](https://github.com/chakra-ui/zag/commit/8845d75a72f6d082e1566fe7e65e76e343b60971)]:
  - @zag-js/popper@0.19.0
  - @zag-js/anatomy@0.19.0
  - @zag-js/core@0.19.0
  - @zag-js/types@0.19.0
  - @zag-js/aria-hidden@0.19.0
  - @zag-js/utils@0.19.0
  - @zag-js/dismissable@0.19.0
  - @zag-js/dom-query@0.19.0
  - @zag-js/remove-scroll@0.19.0
  - @zag-js/tabbable@0.19.0

## 0.18.0

### Patch Changes

- Updated dependencies [[`224cbbb0`](https://github.com/chakra-ui/zag/commit/224cbbb02eef713d81acbee627dd9a0ed745c7fa)]:
  - @zag-js/utils@0.18.0
  - @zag-js/core@0.18.0
  - @zag-js/dismissable@0.18.0
  - @zag-js/popper@0.18.0
  - @zag-js/anatomy@0.18.0
  - @zag-js/types@0.18.0
  - @zag-js/aria-hidden@0.18.0
  - @zag-js/dom-query@0.18.0
  - @zag-js/remove-scroll@0.18.0
  - @zag-js/tabbable@0.18.0

## 0.17.0

### Minor Changes

- [#789](https://github.com/chakra-ui/zag/pull/789)
  [`db81eaab`](https://github.com/chakra-ui/zag/commit/db81eaab8c8b06d74cf81d46fa145f4b480b7e82) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor machine event handling and rename `PublicApi` to `Api`

### Patch Changes

- Updated dependencies [[`db81eaab`](https://github.com/chakra-ui/zag/commit/db81eaab8c8b06d74cf81d46fa145f4b480b7e82)]:
  - @zag-js/dom-query@0.17.0
  - @zag-js/aria-hidden@0.17.0
  - @zag-js/dismissable@0.17.0
  - @zag-js/popper@0.17.0
  - @zag-js/remove-scroll@0.17.0
  - @zag-js/tabbable@0.17.0
  - @zag-js/anatomy@0.17.0
  - @zag-js/core@0.17.0
  - @zag-js/types@0.17.0
  - @zag-js/utils@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.16.0
  - @zag-js/core@0.16.0
  - @zag-js/types@0.16.0
  - @zag-js/aria-hidden@0.16.0
  - @zag-js/utils@0.16.0
  - @zag-js/dismissable@0.16.0
  - @zag-js/dom-query@0.16.0
  - @zag-js/popper@0.16.0
  - @zag-js/remove-scroll@0.16.0
  - @zag-js/tabbable@0.16.0

## 0.15.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.15.0
  - @zag-js/core@0.15.0
  - @zag-js/types@0.15.0
  - @zag-js/aria-hidden@0.15.0
  - @zag-js/utils@0.15.0
  - @zag-js/dismissable@0.15.0
  - @zag-js/dom-query@0.15.0
  - @zag-js/popper@0.15.0
  - @zag-js/remove-scroll@0.15.0
  - @zag-js/tabbable@0.15.0

## 0.14.0

### Patch Changes

- Updated dependencies [[`7cf380b0`](https://github.com/chakra-ui/zag/commit/7cf380b0d3019507181b79e0fe99e894d9e83030)]:
  - @zag-js/dom-query@0.14.0
  - @zag-js/aria-hidden@0.14.0
  - @zag-js/dismissable@0.14.0
  - @zag-js/popper@0.14.0
  - @zag-js/remove-scroll@0.14.0
  - @zag-js/tabbable@0.14.0
  - @zag-js/anatomy@0.14.0
  - @zag-js/core@0.14.0
  - @zag-js/types@0.14.0
  - @zag-js/utils@0.14.0

## 0.13.0

### Patch Changes

- [`2e9746f4`](https://github.com/chakra-ui/zag/commit/2e9746f4e81524ea5fe80beff82924c8a0b8176b) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Set popover to be portalled by default

- [`e2cb53c7`](https://github.com/chakra-ui/zag/commit/e2cb53c7c7a9dc2b1d462ad4e85d25f7e718d848) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `sameWidth` doesn't work consistently in Vue.js
  and Solid.js during re-render.

- Updated dependencies [[`4a2d8b77`](https://github.com/chakra-ui/zag/commit/4a2d8b77d1e71ad6b6c10134bc4186db6e6c0414),
  [`e2cb53c7`](https://github.com/chakra-ui/zag/commit/e2cb53c7c7a9dc2b1d462ad4e85d25f7e718d848)]:
  - @zag-js/core@0.13.0
  - @zag-js/popper@0.13.0
  - @zag-js/anatomy@0.13.0
  - @zag-js/types@0.13.0
  - @zag-js/aria-hidden@0.13.0
  - @zag-js/utils@0.13.0
  - @zag-js/dismissable@0.13.0
  - @zag-js/dom-query@0.13.0
  - @zag-js/remove-scroll@0.13.0
  - @zag-js/tabbable@0.13.0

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
  - @zag-js/aria-hidden@0.12.0
  - @zag-js/utils@0.12.0
  - @zag-js/dismissable@0.12.0
  - @zag-js/dom-query@0.12.0
  - @zag-js/popper@0.12.0
  - @zag-js/remove-scroll@0.12.0
  - @zag-js/tabbable@0.12.0

## 0.11.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.11.2
  - @zag-js/core@0.11.2
  - @zag-js/types@0.11.2
  - @zag-js/aria-hidden@0.11.2
  - @zag-js/utils@0.11.2
  - @zag-js/dismissable@0.11.2
  - @zag-js/dom-query@0.11.2
  - @zag-js/popper@0.11.2
  - @zag-js/remove-scroll@0.11.2
  - @zag-js/tabbable@0.11.2

## 0.11.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.11.1
  - @zag-js/core@0.11.1
  - @zag-js/types@0.11.1
  - @zag-js/aria-hidden@0.11.1
  - @zag-js/utils@0.11.1
  - @zag-js/dismissable@0.11.1
  - @zag-js/dom-query@0.11.1
  - @zag-js/popper@0.11.1
  - @zag-js/remove-scroll@0.11.1
  - @zag-js/tabbable@0.11.1

## 0.11.0

### Patch Changes

- [`4f371874`](https://github.com/chakra-ui/zag/commit/4f3718742dc88a2cd8726bdd889c9bbde94f5bce) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rebuild all packages using tsup

- Updated dependencies [[`4f371874`](https://github.com/chakra-ui/zag/commit/4f3718742dc88a2cd8726bdd889c9bbde94f5bce)]:
  - @zag-js/remove-scroll@0.11.0
  - @zag-js/aria-hidden@0.11.0
  - @zag-js/dismissable@0.11.0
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
  - @zag-js/aria-hidden@0.10.5
  - @zag-js/utils@0.10.5
  - @zag-js/dismissable@0.10.5
  - @zag-js/dom-query@0.10.5
  - @zag-js/popper@0.10.5
  - @zag-js/remove-scroll@0.10.5
  - @zag-js/tabbable@0.10.5

## 0.10.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.10.4
  - @zag-js/core@0.10.4
  - @zag-js/types@0.10.4
  - @zag-js/aria-hidden@0.10.4
  - @zag-js/utils@0.10.4
  - @zag-js/dismissable@0.10.4
  - @zag-js/dom-query@0.10.4
  - @zag-js/popper@0.10.4
  - @zag-js/remove-scroll@0.10.4
  - @zag-js/tabbable@0.10.4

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
  - @zag-js/aria-hidden@0.10.3
  - @zag-js/utils@0.10.3
  - @zag-js/dismissable@0.10.3
  - @zag-js/dom-query@0.10.3
  - @zag-js/remove-scroll@0.10.3
  - @zag-js/tabbable@0.10.3

## 0.10.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.10.2
  - @zag-js/core@0.10.2
  - @zag-js/types@0.10.2
  - @zag-js/aria-hidden@0.10.2
  - @zag-js/utils@0.10.2
  - @zag-js/dismissable@0.10.2
  - @zag-js/dom-query@0.10.2
  - @zag-js/popper@0.10.2
  - @zag-js/remove-scroll@0.10.2
  - @zag-js/tabbable@0.10.2

## 0.10.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.10.1
  - @zag-js/core@0.10.1
  - @zag-js/types@0.10.1
  - @zag-js/aria-hidden@0.10.1
  - @zag-js/utils@0.10.1
  - @zag-js/dismissable@0.10.1
  - @zag-js/dom-query@0.10.1
  - @zag-js/popper@0.10.1
  - @zag-js/remove-scroll@0.10.1
  - @zag-js/tabbable@0.10.1

## 0.10.0

### Patch Changes

- [`cca48d7a`](https://github.com/chakra-ui/zag/commit/cca48d7a9e0d87e85669fc2c2788b4b630d62774) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Upgrade `focus-trap` package to ensure that trap works when the
  active element within the content is removed

- [`b54e658d`](https://github.com/chakra-ui/zag/commit/b54e658d1eb007479deb8a34b48672b92507d0ba) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix scroll hijacking issue during initial and return focus

- Updated dependencies [[`e8ac03ef`](https://github.com/chakra-ui/zag/commit/e8ac03ef4b820773a5875db861735e2aac8f29da),
  [`d2838286`](https://github.com/chakra-ui/zag/commit/d2838286fc13acae3f0818653d5feee982703f23),
  [`2a1fb4a0`](https://github.com/chakra-ui/zag/commit/2a1fb4a0740e6ad8e2902265e14597f087007675),
  [`a30258e8`](https://github.com/chakra-ui/zag/commit/a30258e8137bfba5811471919e463b79039848b6)]:
  - @zag-js/dom-query@0.10.0
  - @zag-js/anatomy@0.10.0
  - @zag-js/types@0.10.0
  - @zag-js/dismissable@0.10.0
  - @zag-js/aria-hidden@0.10.0
  - @zag-js/popper@0.10.0
  - @zag-js/remove-scroll@0.10.0
  - @zag-js/tabbable@0.10.0
  - @zag-js/core@0.10.0
  - @zag-js/utils@0.10.0

## 0.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dismissable@0.9.2
  - @zag-js/anatomy@0.9.2
  - @zag-js/core@0.9.2
  - @zag-js/types@0.9.2
  - @zag-js/aria-hidden@0.9.2
  - @zag-js/utils@0.9.2
  - @zag-js/dom-query@0.9.2
  - @zag-js/popper@0.9.2
  - @zag-js/remove-scroll@0.9.2
  - @zag-js/tabbable@0.9.2

## 0.9.1

### Patch Changes

- [`8469daa1`](https://github.com/chakra-ui/zag/commit/8469daa15fd7f2c0a80869a8715b0342bd3c355f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Force release every package to fix regression

- Updated dependencies [[`8469daa1`](https://github.com/chakra-ui/zag/commit/8469daa15fd7f2c0a80869a8715b0342bd3c355f)]:
  - @zag-js/anatomy@0.9.1
  - @zag-js/core@0.9.1
  - @zag-js/types@0.9.1
  - @zag-js/aria-hidden@0.9.1
  - @zag-js/utils@0.9.1
  - @zag-js/dismissable@0.9.1
  - @zag-js/dom-query@0.9.1
  - @zag-js/popper@0.9.1
  - @zag-js/remove-scroll@0.9.1
  - @zag-js/tabbable@0.9.1

## 0.9.0

### Patch Changes

- Updated dependencies [[`6274ed5e`](https://github.com/chakra-ui/zag/commit/6274ed5e460400ef7038d2b3b6c1f0ce679ca649)]:
  - @zag-js/anatomy@0.9.0

## 0.8.0

### Patch Changes

- [`8e317083`](https://github.com/chakra-ui/zag/commit/8e3170830a54a7e51854b08c319325598c7bb566) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor machines to use new defer option

- Updated dependencies [[`fb4fb42d`](https://github.com/chakra-ui/zag/commit/fb4fb42d8aacc5844945dd7b1bd27b94c978ca4e)]:
  - @zag-js/aria-hidden@0.8.0
  - @zag-js/dismissable@0.8.0
  - @zag-js/tabbable@0.8.0
  - @zag-js/popper@0.8.0

## 0.7.0

### Patch Changes

- [`b912582c`](https://github.com/chakra-ui/zag/commit/b912582c0198c6fdd9362709ba943c145c4e3719) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Update the `setPositioning` api method to allow empty arguments

- [`d3c11c51`](https://github.com/chakra-ui/zag/commit/d3c11c510dedda6d86159ed7e5736d9e7083c028) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Ensure ids of underlying elements can customized based on `ids`
  context property.

- Updated dependencies [[`413cdf18`](https://github.com/chakra-ui/zag/commit/413cdf180f718469c9c8b879a43aa4501d1ae59c)]:
  - @zag-js/core@0.7.0

## 0.6.0

### Patch Changes

- [`ba2a631b`](https://github.com/chakra-ui/zag/commit/ba2a631b062a607ab66f6ff498140f5e5294cd89) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - [BREAKING] Rename `onOpenChange` to `onOpen` and `onClose`

- Updated dependencies []:
  - @zag-js/dismissable@0.6.0

## 0.5.0

### Minor Changes

- [`4603295e`](https://github.com/chakra-ui/zag/commit/4603295e9e57115240cdd97de04e105836908c54) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove the `defaultOpen` property in favor of the `open` property
  that can now be controlled.

  ```jsx
  // this is will open the dialog initially
  const [state, send] = useMachine(dialog.machine({ id: "1", open: true }))

  // this will open the dialog when the `open` value changes
  const [state, send] = useMachine(dialog.machine({ id: "1" }), {
    context: {
      // when this value changes, the dialog will open/close
      open: true,
    },
  })
  ```

### Patch Changes

- Updated dependencies [[`ec07ff35`](https://github.com/chakra-ui/zag/commit/ec07ff3590916ebcb4450b64207370ee2af9d3d1),
  [`54377b1c`](https://github.com/chakra-ui/zag/commit/54377b1c4ed85deb06453a00648b7c2c1f0c72df)]:
  - @zag-js/core@0.5.0
  - @zag-js/types@0.5.0
  - @zag-js/dismissable@0.5.0

## 0.2.15

### Patch Changes

- [`fa2ecc8e`](https://github.com/chakra-ui/zag/commit/fa2ecc8ea235b824f45deda10070c321f896886c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Refactor machine to use the `proxyTabFocus` helper for better
  keyboard accessibility when portalled.
  - Add `api.setPositioning` to allow for programmatic re-positioning of the popover. This API supports all the
    positioning options.

  ```js
  api.setPositioning({ placement: "top" })
  ```

- Updated dependencies [[`fa2ecc8e`](https://github.com/chakra-ui/zag/commit/fa2ecc8ea235b824f45deda10070c321f896886c),
  [`33d96b0d`](https://github.com/chakra-ui/zag/commit/33d96b0d927868a17d0e8e0298d5b34e82eed540),
  [`30dbeb28`](https://github.com/chakra-ui/zag/commit/30dbeb282f7901c33518097a0e1dd9a857f7efb0)]:
  - @zag-js/popper@0.2.7
  - @zag-js/tabbable@0.1.1
  - @zag-js/utils@0.3.4
  - @zag-js/core@0.2.12
  - @zag-js/dismissable@0.2.6

## 0.2.14

### Patch Changes

- [`5fbb3e80`](https://github.com/chakra-ui/zag/commit/5fbb3e8048280537da1ffdc822753f6bcb01d292) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Bump `focus-trap` package to latest

- Updated dependencies [[`316eea98`](https://github.com/chakra-ui/zag/commit/316eea980af3a276ec3b0bd900b9e705f59f7c35),
  [`1e10b1f4`](https://github.com/chakra-ui/zag/commit/1e10b1f40016f5c9bdf0924a3470b9383c0dbce2),
  [`fefa5098`](https://github.com/chakra-ui/zag/commit/fefa5098f400ee6b04e5636c8b0b016dca5b2360),
  [`9d4db09e`](https://github.com/chakra-ui/zag/commit/9d4db09e1b31b4f5bd85a04622359b3312171741)]:
  - @zag-js/tabbable@0.1.0
  - @zag-js/core@0.2.11
  - @zag-js/popper@0.2.6
  - @zag-js/dismissable@0.2.5

## 0.2.13

### Patch Changes

- Updated dependencies [[`1446d88b`](https://github.com/chakra-ui/zag/commit/1446d88bff3848f2a2ec0a793ee83281cda966e8)]:
  - @zag-js/dom-query@0.1.4
  - @zag-js/dismissable@0.2.4
  - @zag-js/popper@0.2.5
  - @zag-js/remove-scroll@0.2.4

## 0.2.12

### Patch Changes

- [#536](https://github.com/chakra-ui/zag/pull/536)
  [`aabc9aed`](https://github.com/chakra-ui/zag/commit/aabc9aed93ae3f49e2cec8d8b28edd23a337ce99) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor all packages to have proper dependency structure and
  bundle size.

- Updated dependencies [[`aabc9aed`](https://github.com/chakra-ui/zag/commit/aabc9aed93ae3f49e2cec8d8b28edd23a337ce99),
  [`5277f653`](https://github.com/chakra-ui/zag/commit/5277f65311c46e5792f605021d58b3b7e7dc3eaa)]:
  - @zag-js/remove-scroll@0.2.3
  - @zag-js/dismissable@0.2.3
  - @zag-js/dom-event@0.0.1
  - @zag-js/dom-query@0.1.3
  - @zag-js/tabbable@0.0.1
  - @zag-js/popper@0.2.4
  - @zag-js/core@0.2.10

## 0.2.11

### Patch Changes

- Updated dependencies [[`df27f257`](https://github.com/chakra-ui/zag/commit/df27f257f53d194013b528342d3d9aef994d0d5c)]:
  - @zag-js/core@0.2.9

## 0.2.10

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.2.8

## 0.2.9

### Patch Changes

- [`6957678d`](https://github.com/chakra-ui/zag/commit/6957678d2f00f4d219e791dffed91446e64211e7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Switch to `es2020` to support `import.meta.env`

- Updated dependencies [[`f7bb988a`](https://github.com/chakra-ui/zag/commit/f7bb988aaeda6c6caebe95823f4cd44baa0d5e78),
  [`6957678d`](https://github.com/chakra-ui/zag/commit/6957678d2f00f4d219e791dffed91446e64211e7),
  [`fef822b9`](https://github.com/chakra-ui/zag/commit/fef822b91a4a9dbfc3c1e8f88a89727a3231326a)]:
  - @zag-js/core@0.2.7
  - @zag-js/anatomy@0.1.4
  - @zag-js/types@0.3.4
  - @zag-js/aria-hidden@0.2.2
  - @zag-js/dismissable@0.2.2
  - @zag-js/popper@0.2.3
  - @zag-js/remove-scroll@0.2.2

## 0.2.8

### Patch Changes

- Updated dependencies [[`80de0b7c`](https://github.com/chakra-ui/zag/commit/80de0b7c7f888a254a3e1fec2da5338e235bc699)]:
  - @zag-js/core@0.2.6

## 0.2.7

### Patch Changes

- Updated dependencies [[`c1f609df`](https://github.com/chakra-ui/zag/commit/c1f609dfabbc31c296ebdc1e89480313130f832b),
  [`c7e85e20`](https://github.com/chakra-ui/zag/commit/c7e85e20d4d08b56852768becf2fc5f7f4275dcc)]:
  - @zag-js/types@0.3.3
  - @zag-js/core@0.2.5
  - @zag-js/dismissable@0.2.1
  - @zag-js/popper@0.2.2
  - @zag-js/remove-scroll@0.2.1

## 0.2.6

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
  - @zag-js/aria-hidden@0.2.1
  - @zag-js/dismissable@0.2.1
  - @zag-js/popper@0.2.2
  - @zag-js/remove-scroll@0.2.1

## 0.2.5

### Patch Changes

- Updated dependencies [[`5bd24f02`](https://github.com/chakra-ui/zag/commit/5bd24f02fcab355f7df8a2d5cea3b155155380f8)]:
  - @zag-js/anatomy@0.1.2

## 0.2.4

### Patch Changes

- [`af4ab9bb`](https://github.com/chakra-ui/zag/commit/af4ab9bb7cd599c53e47ca7ed2ea90a4ff742499) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Update anatomy of components

- Updated dependencies [[`9d936614`](https://github.com/chakra-ui/zag/commit/9d93661439f10a550c154e9f290905d32e8f509b),
  [`9332f1ca`](https://github.com/chakra-ui/zag/commit/9332f1caf5122c16a3edb48e20664b04714d226c)]:
  - @zag-js/core@0.2.3
  - @zag-js/popper@0.2.1

## 0.2.3

### Patch Changes

- [#416](https://github.com/chakra-ui/zag/pull/416)
  [`5e0e0ff5`](https://github.com/chakra-ui/zag/commit/5e0e0ff57c15c173bbf5f38e4e0dac117b47739b) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Describe the anatomy of a machine and use it to generate data-scope
  and data-part

- Updated dependencies [[`5e0e0ff5`](https://github.com/chakra-ui/zag/commit/5e0e0ff57c15c173bbf5f38e4e0dac117b47739b)]:
  - @zag-js/anatomy@0.1.1

## 0.2.2

### Patch Changes

- Updated dependencies [[`44feef0b`](https://github.com/chakra-ui/zag/commit/44feef0bdf312e27d6faf1aa8ab0ecff0281108c),
  [`810e7d85`](https://github.com/chakra-ui/zag/commit/810e7d85274a26e0fe76dbdb2829fd7ab7f982a6),
  [`e328b306`](https://github.com/chakra-ui/zag/commit/e328b306bf06d151fff4907a7e8e1160f07af855),
  [`65976dd5`](https://github.com/chakra-ui/zag/commit/65976dd51902b1c4a4460cd196467156a705a999)]:
  - @zag-js/core@0.2.2
  - @zag-js/types@0.3.1
  - @zag-js/dismissable@0.2.0
  - @zag-js/popper@0.2.0
  - @zag-js/remove-scroll@0.2.0

## 0.2.1

### Patch Changes

- [#381](https://github.com/chakra-ui/zag/pull/381)
  [`21775db5`](https://github.com/chakra-ui/zag/commit/21775db5ac318b095f603e7030ec7645e104f663) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Omit undefined values passed in machine's context

- Updated dependencies [[`4aa6955f`](https://github.com/chakra-ui/zag/commit/4aa6955fab7ff6fee8545dcf491576640c69c64e)]:
  - @zag-js/core@0.2.1
  - @zag-js/dismissable@0.2.0
  - @zag-js/popper@0.2.0

## 0.2.0

### Minor Changes

- [#375](https://github.com/chakra-ui/zag/pull/375)
  [`9cb4e9de`](https://github.com/chakra-ui/zag/commit/9cb4e9de28a3c6666860bc068c86be67a3b1a2ca) Thanks
  [@darrylblake](https://github.com/darrylblake)! - Ensures code is transpiled with `es2019` target for environments
  that don't support `es2020` and up, i.e. Cypress.

### Patch Changes

- Updated dependencies [[`9cb4e9de`](https://github.com/chakra-ui/zag/commit/9cb4e9de28a3c6666860bc068c86be67a3b1a2ca),
  [`f70dd580`](https://github.com/chakra-ui/zag/commit/f70dd5808ab576d33649e4497e0553c9eef12868)]:
  - @zag-js/core@0.2.0
  - @zag-js/types@0.3.0
  - @zag-js/aria-hidden@0.2.0
  - @zag-js/dismissable@0.2.0
  - @zag-js/popper@0.2.0
  - @zag-js/remove-scroll@0.2.0

## 0.1.16

### Patch Changes

- [`52552156`](https://github.com/chakra-ui/zag/commit/52552156ded1b00f873576f52b11d0414f5dfee7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Force new release

- Updated dependencies [[`52552156`](https://github.com/chakra-ui/zag/commit/52552156ded1b00f873576f52b11d0414f5dfee7)]:
  - @zag-js/core@0.1.12
  - @zag-js/types@0.2.7
  - @zag-js/aria-hidden@0.1.4
  - @zag-js/dismissable@0.1.6
  - @zag-js/popper@0.1.13
  - @zag-js/remove-scroll@0.1.6

## 0.1.15

### Patch Changes

- [#325](https://github.com/chakra-ui/zag/pull/325)
  [`c0cc303e`](https://github.com/chakra-ui/zag/commit/c0cc303e9824ea395c06d9faa699d23e19ef6538) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Switch packages to use ESM and `type=module`

- Updated dependencies [[`61c11646`](https://github.com/chakra-ui/zag/commit/61c116467c1758bdda7efe1f27d4ed26e7d44624),
  [`c0cc303e`](https://github.com/chakra-ui/zag/commit/c0cc303e9824ea395c06d9faa699d23e19ef6538)]:
  - @zag-js/core@0.1.11
  - @zag-js/types@0.2.6
  - @zag-js/aria-hidden@0.1.3
  - @zag-js/dismissable@0.1.5
  - @zag-js/popper@0.1.12
  - @zag-js/remove-scroll@0.1.5

## 0.1.14

### Patch Changes

- [`55e6a55c`](https://github.com/chakra-ui/zag/commit/55e6a55c37a60eea5caa446270cd1f6012d7363d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Bump all packages

- Updated dependencies [[`ce97956c`](https://github.com/chakra-ui/zag/commit/ce97956c0586ce842f7b082dd71cc6d68909ad58),
  [`55e6a55c`](https://github.com/chakra-ui/zag/commit/55e6a55c37a60eea5caa446270cd1f6012d7363d)]:
  - @zag-js/core@0.1.10
  - @zag-js/types@0.2.5
  - @zag-js/aria-hidden@0.1.2
  - @zag-js/dismissable@0.1.4
  - @zag-js/popper@0.1.11
  - @zag-js/remove-scroll@0.1.4

## 0.1.13

### Patch Changes

- Updated dependencies [[`1d30333e`](https://github.com/chakra-ui/zag/commit/1d30333e0d3011707950adab26878cde9ed1c242)]:
  - @zag-js/types@0.2.4
  - @zag-js/dismissable@0.1.3
  - @zag-js/popper@0.1.10
  - @zag-js/remove-scroll@0.1.3

## 0.1.12

### Patch Changes

- Updated dependencies [[`33258f92`](https://github.com/chakra-ui/zag/commit/33258f92e3e1c9943a7507f252b40af2fd085788)]:
  - @zag-js/popper@0.1.10
  - @zag-js/dismissable@0.1.3
  - @zag-js/remove-scroll@0.1.3

## 0.1.11

### Patch Changes

- [`2a2566b8`](https://github.com/chakra-ui/zag/commit/2a2566b8be1441ae98215bec594e4c996f3b8aaf) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Trigger new version due to changes in build chain

- Updated dependencies [[`2a2566b8`](https://github.com/chakra-ui/zag/commit/2a2566b8be1441ae98215bec594e4c996f3b8aaf)]:
  - @zag-js/core@0.1.9
  - @zag-js/types@0.2.3
  - @zag-js/aria-hidden@0.1.1
  - @zag-js/dismissable@0.1.3
  - @zag-js/popper@0.1.9
  - @zag-js/remove-scroll@0.1.3

## 0.1.10

### Patch Changes

- [#202](https://github.com/chakra-ui/zag/pull/202)
  [`ef8a7386`](https://github.com/chakra-ui/zag/commit/ef8a7386ccf4de3431c785b310670da105788597) Thanks
  [@anubra266](https://github.com/anubra266)! - Refactor machine dom to use `getById`

* [#191](https://github.com/chakra-ui/zag/pull/191)
  [`66cb9c99`](https://github.com/chakra-ui/zag/commit/66cb9c998662fd049590d51cfdcd79f03e2f582b) Thanks
  [@anubra266](https://github.com/anubra266)! - Improve SSR by omitting the setup step.

* Updated dependencies [[`0e750fa1`](https://github.com/chakra-ui/zag/commit/0e750fa1e8d17f495f7d9fda10385819ac762c7b),
  [`569d98e1`](https://github.com/chakra-ui/zag/commit/569d98e186dc95c97b1b897b6cc0183065646031),
  [`66cb9c99`](https://github.com/chakra-ui/zag/commit/66cb9c998662fd049590d51cfdcd79f03e2f582b),
  [`c5872be2`](https://github.com/chakra-ui/zag/commit/c5872be2fe057675fb8c7c64ed2c10b99daf697e)]:
  - @zag-js/types@0.2.2
  - @zag-js/dismissable@0.1.2
  - @zag-js/core@0.1.8
  - @zag-js/popper@0.1.8
  - @zag-js/remove-scroll@0.1.2

## 0.1.9

### Patch Changes

- [#181](https://github.com/chakra-ui/zag/pull/181)
  [`b91a3a5c`](https://github.com/chakra-ui/zag/commit/b91a3a5cb56f4e25c46fdfcf8ff0fe0a41d75e66) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for nested popovers by leveraging the layer stack
  approach

* [#178](https://github.com/chakra-ui/zag/pull/178)
  [`1abed11b`](https://github.com/chakra-ui/zag/commit/1abed11bda7fc56fd3f77c3b842e89a934ee3253) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - BREAKING 💥: Refactor connect function in favor of uniform APIs
  across frameworks

  Due to the fact that we tried to make "React" the baseline, there was a lot of inherent complexity in how we managed
  types in the codebase.

  We've now removed the `PropTypes` export in favor of passing `normalizeProps` in the `api.connect` function. This is
  now required for React as well.

  You can remove the `<PropTypes>` generic and Zag will auto-infer the types from `normalizeProps`.

  **For Vue and Solid**

  ```diff
  -api.connect<PropTypes>(state, send, normalizeProps)
  +api.connect(state, send, normalizeProps)
  ```

  **For React**

  ```diff
  -api.connect(state, send)
  +api.connect(state, send, normalizeProps)
  ```

- [`dd547f51`](https://github.com/chakra-ui/zag/commit/dd547f512f503c8e68e178aca91ed27fd9c82b46) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Update naming convention for initial state property

* [`664e61f9`](https://github.com/chakra-ui/zag/commit/664e61f94844f0405b7e646e4a30b8f0f737f21c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Pin dependency versions

* Updated dependencies [[`1abed11b`](https://github.com/chakra-ui/zag/commit/1abed11bda7fc56fd3f77c3b842e89a934ee3253),
  [`ef0c29cf`](https://github.com/chakra-ui/zag/commit/ef0c29cfa874f2fc990872f319affae023bb7cd4),
  [`86155fc0`](https://github.com/chakra-ui/zag/commit/86155fc039cc90fc05c9ce024f8c799e03fde11d),
  [`664e61f9`](https://github.com/chakra-ui/zag/commit/664e61f94844f0405b7e646e4a30b8f0f737f21c),
  [`3a53a1e9`](https://github.com/chakra-ui/zag/commit/3a53a1e97306a9fedf1706b95f8e38b03750c2f3),
  [`664e61f9`](https://github.com/chakra-ui/zag/commit/664e61f94844f0405b7e646e4a30b8f0f737f21c),
  [`b91a3a5c`](https://github.com/chakra-ui/zag/commit/b91a3a5cb56f4e25c46fdfcf8ff0fe0a41d75e66)]:
  - @zag-js/core@0.1.7
  - @zag-js/types@0.2.1
  - @zag-js/dom-utils@0.1.6
  - @zag-js/popper@0.1.7
  - @zag-js/remove-scroll@0.1.1

## 0.1.8

### Patch Changes

- Updated dependencies [[`2cc4185f`](https://github.com/chakra-ui/zag/commit/2cc4185f25fffc2d20a2376e5b905ace80aa585a),
  [`01a4a520`](https://github.com/chakra-ui/zag/commit/01a4a520abdc2ec88b205acee6d1b25265d5fd3f),
  [`0d2911af`](https://github.com/chakra-ui/zag/commit/0d2911af381bacc9151845e5312f62a5aa2999b2)]:
  - @zag-js/popper@0.1.6
  - @zag-js/dom-utils@0.1.5
  - @zag-js/types@0.2.0

## 0.1.7

### Patch Changes

- [`e2f62c7a`](https://github.com/chakra-ui/zag/commit/e2f62c7a30266e7e2c8b1b10b55a22fb979199ed) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Update to use local remove scroll package

* [`dfae8e35`](https://github.com/chakra-ui/zag/commit/dfae8e351f1851d91a2d5508bd1a875be180c73d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Cleanup types

- [`f0fb09f9`](https://github.com/chakra-ui/zag/commit/f0fb09f9bfa6a7919d078c66cf14930acab6bdfd) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where focus doesn't get set on the content when the
  popover includes non-focusable descendants

* [#114](https://github.com/chakra-ui/zag/pull/114)
  [`86b8600e`](https://github.com/chakra-ui/zag/commit/86b8600e4996386a21700deb5b04d9b82e8525eb) Thanks
  [@alexluong](https://github.com/alexluong)! - Add `open` to dialog context to allow user open dialog initially

* Updated dependencies [[`f0fb09f9`](https://github.com/chakra-ui/zag/commit/f0fb09f9bfa6a7919d078c66cf14930acab6bdfd),
  [`5982d826`](https://github.com/chakra-ui/zag/commit/5982d826126a7b83252fcd0b0479079fccb62189),
  [`e2f62c7a`](https://github.com/chakra-ui/zag/commit/e2f62c7a30266e7e2c8b1b10b55a22fb979199ed),
  [`ef2872d7`](https://github.com/chakra-ui/zag/commit/ef2872d7b291fa39c6b6293ae12f522d811a2190),
  [`63c1e3a9`](https://github.com/chakra-ui/zag/commit/63c1e3a996832ccf55e9a3cc1015d05b6ba927e2),
  [`e2f62c7a`](https://github.com/chakra-ui/zag/commit/e2f62c7a30266e7e2c8b1b10b55a22fb979199ed)]:
  - @zag-js/dom-utils@0.1.4
  - @zag-js/core@0.1.6
  - @zag-js/utils@0.1.2
  - @zag-js/remove-scroll@0.1.0
  - @zag-js/popper@0.1.5

## 0.1.6

### Patch Changes

- Updated dependencies [[`cf14f6e9`](https://github.com/chakra-ui/zag/commit/cf14f6e971460bed8a65ae061492446cd47d41c0),
  [`0d3065e9`](https://github.com/chakra-ui/zag/commit/0d3065e94d707d3161d901576421beae66c32aba),
  [`eafec246`](https://github.com/chakra-ui/zag/commit/eafec246b5dfb0c9f4cc421974a8bfa651fe81f0),
  [`587cbec9`](https://github.com/chakra-ui/zag/commit/587cbec9b32ee9e8faef5ceeefb779231b152018)]:
  - @zag-js/types@0.1.2
  - @zag-js/core@0.1.5
  - @zag-js/dom-utils@0.1.3
  - @zag-js/popper@0.1.4

## 0.1.5

### Patch Changes

- [#100](https://github.com/chakra-ui/zag/pull/100)
  [`3fe2db54`](https://github.com/chakra-ui/zag/commit/3fe2db5482de26cfa0406e32f9a1c768f56b0002) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `data-expanded` to popover content props

- Updated dependencies [[`3fe2db54`](https://github.com/chakra-ui/zag/commit/3fe2db5482de26cfa0406e32f9a1c768f56b0002),
  [`1274891d`](https://github.com/chakra-ui/zag/commit/1274891dc06ea869dd2db78685aab252b7baec91)]:
  - @zag-js/popper@0.1.3
  - @zag-js/dom-utils@0.1.2

## 0.1.4

### Patch Changes

- [#88](https://github.com/chakra-ui/zag/pull/88)
  [`f19a0f0b`](https://github.com/chakra-ui/zag/commit/f19a0f0b2917525f114d305a8e83196a2fc56003) Thanks
  [@xylophonehero](https://github.com/xylophonehero)! - Improve popper arrow rotation based on placement

* [#89](https://github.com/chakra-ui/zag/pull/89)
  [`a71d5d2a`](https://github.com/chakra-ui/zag/commit/a71d5d2a984e4293ebeb55944e27df20492ad1c0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add incremental support for shadow root in machines

* Updated dependencies [[`f19a0f0b`](https://github.com/chakra-ui/zag/commit/f19a0f0b2917525f114d305a8e83196a2fc56003),
  [`bcf247f1`](https://github.com/chakra-ui/zag/commit/bcf247f18afa5413a7b008f5ab5cbd3665350cb9),
  [`a71d5d2a`](https://github.com/chakra-ui/zag/commit/a71d5d2a984e4293ebeb55944e27df20492ad1c0)]:
  - @zag-js/popper@0.1.2
  - @zag-js/core@0.1.4
  - @zag-js/types@0.1.1

## 0.1.3

### Patch Changes

- Updated dependencies [[`c1a1d41`](https://github.com/chakra-ui/zag/commit/c1a1d4121b5add1b0195633261e9f6b1aca0ff2f),
  [`6e175c6`](https://github.com/chakra-ui/zag/commit/6e175c6a69bb70fb78ccdd77a25d83a164298888),
  [`46ef565`](https://github.com/chakra-ui/zag/commit/46ef5659a855a382af1e5b0e24d35d03466cfb22)]:
  - @zag-js/dom-utils@0.1.1
  - @zag-js/utils@0.1.1
  - @zag-js/core@0.1.3
  - @zag-js/popper@0.1.1

## 0.1.2

### Patch Changes

- [#70](https://github.com/chakra-ui/zag/pull/70)
  [`29691a7`](https://github.com/chakra-ui/zag/commit/29691a7151047bf4a62474c2be64acfc18d827ce) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Prefer `raf` over `nextTick` for focus management

- Updated dependencies [[`3f715bd`](https://github.com/chakra-ui/zag/commit/3f715bdc4f52cdbf71ce9a22a3fc20d31c5fea89)]:
  - @zag-js/core@0.1.2

## 0.1.1

### Patch Changes

- Updated dependencies [[`8ef855e`](https://github.com/chakra-ui/zag/commit/8ef855efdf8aaca4355c816cc446bc745e34ec54)]:
  - @zag-js/core@0.1.1

## 0.1.0

### Minor Changes

- [`157aadc`](https://github.com/chakra-ui/zag/commit/157aadc3ac572d2289432efe32ae3f15a2be4ad1) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Initial release

### Patch Changes

- Updated dependencies [[`157aadc`](https://github.com/chakra-ui/zag/commit/157aadc3ac572d2289432efe32ae3f15a2be4ad1)]:
  - @zag-js/core@0.1.0
  - @zag-js/types@0.1.0
  - @zag-js/aria-hidden@0.1.0
  - @zag-js/utils@0.1.0
  - @zag-js/dom-utils@0.1.0
  - @zag-js/popper@0.1.0
