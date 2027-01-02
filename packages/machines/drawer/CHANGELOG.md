# @zag-js/drawer

## 2.0.0-next.10

### Patch Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`14f9a5b`](https://github.com/chakra-ui/zag/commit/14f9a5bfb3d8d9e638948db1847d4ce24de698da) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix `api.setTriggerValue` opening the drawer, and doing
  nothing while it's open. It now only changes the active trigger. To open the drawer as well, call `api.setOpen(true)`
  after it.

  - Fix a controlled drawer staying out of place when its owner refuses a swipe. If `open` hasn't changed by the next
    frame, the drawer goes back to where it was.

  - Fix the drawer closing before it's dragged halfway after `swipeDirection` changes to another axis while it's open.

  - Fix the wheel and scrollbar not working beside a drawer whose positioner scrolls.

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`e40b871`](https://github.com/chakra-ui/zag/commit/e40b8711fd831be740c291b2895e3adebbd1b6e6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix focus, scrolling and keyboard navigation breaking
  when merged props replace an element's `id`.

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix popups rendered into another window not being
  placed, focused or dismissed while the main page is hidden.

  - Run their open and close delays on time in that window.

- Updated dependencies [[`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4),
  [`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929),
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4)]:
  - @zag-js/dom-query@2.0.0-next.10
  - @zag-js/utils@2.0.0-next.10
  - @zag-js/core@2.0.0-next.10
  - @zag-js/types@2.0.0-next.10

## 2.0.0-next.9

### Patch Changes

- [#3892](https://github.com/chakra-ui/zag/pull/3892)
  [`787c731`](https://github.com/chakra-ui/zag/commit/787c731bc25931df425a32a6fc0c95aab09ed5dd) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix stacked drawers finishing their resize late when
  the drawer in front closes.
- Updated dependencies [[`0552537`](https://github.com/chakra-ui/zag/commit/0552537809cb2fcba8a880e02bb1c154df01c709),
  [`570be98`](https://github.com/chakra-ui/zag/commit/570be98ad8687dfbe2afb61e9e5885087b5db4cd)]:
  - @zag-js/utils@2.0.0-next.9
  - @zag-js/core@2.0.0-next.9
  - @zag-js/dom-query@2.0.0-next.9
  - @zag-js/types@2.0.0-next.9

## 2.0.0-next.8

### Patch Changes

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`21c69f8`](https://github.com/chakra-ui/zag/commit/21c69f8731cb50b0651933c425dc2a22cf03bf80) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Let nested content finish scrolling before the drawer
  takes over a swipe in RTL and reversed layouts.

  - Let the drawer take over a swipe at a fractional-pixel scroll edge, such as at 125% zoom.

  - Close the drawer on Android's Back. Set `dismissable: false` to let Back navigate.

  - Fix focus falling to the page when the focused element in the popup is removed, hidden, disabled or made inert.

  - Add `--drawer-swipe-progress` to the content, so stacked drawers can follow a drag on the drawer in front.

  - Add `data-nested-drawer-present` to the content while a drawer is in front of it, and until it's back to its own
    height.

  - Keep `--drawer-height` at the drawer's own height while it's stacked, so it can animate back to it.

- Updated dependencies [[`1093dd2`](https://github.com/chakra-ui/zag/commit/1093dd2487d3708006c9d02a1317272e8577b7a4),
  [`9a7177c`](https://github.com/chakra-ui/zag/commit/9a7177cc8d647525ce75573e20be8eb65c9ac715),
  [`32608c0`](https://github.com/chakra-ui/zag/commit/32608c023d368a44e910027a0f8f2c29b495d07e),
  [`9b38f34`](https://github.com/chakra-ui/zag/commit/9b38f341dbb0eebed3e140f1f6c2432a132dcb19)]:
  - @zag-js/dom-query@2.0.0-next.8
  - @zag-js/types@2.0.0-next.8
  - @zag-js/utils@2.0.0-next.8
  - @zag-js/core@2.0.0-next.8

## 2.0.0-next.7

### Patch Changes

- Updated dependencies [[`738a63e`](https://github.com/chakra-ui/zag/commit/738a63ef18e3675ce0127d67b900e8722a73d184),
  [`abb83bf`](https://github.com/chakra-ui/zag/commit/abb83bfdc29472c9595b392d4700cb26301a7752)]:
  - @zag-js/dom-query@2.0.0-next.7
  - @zag-js/utils@2.0.0-next.7
  - @zag-js/core@2.0.0-next.7
  - @zag-js/anatomy@2.0.0-next.7
  - @zag-js/types@2.0.0-next.7

## 2.0.0-next.6

### Patch Changes

- Updated dependencies [[`35088b6`](https://github.com/chakra-ui/zag/commit/35088b6c8f317d87d201bb4037972c0b51f830e6),
  [`1b22d1d`](https://github.com/chakra-ui/zag/commit/1b22d1d59260481f7475bc54a8528f3ab02e28ca)]:
  - @zag-js/dom-query@2.0.0-next.6
  - @zag-js/core@2.0.0-next.6
  - @zag-js/anatomy@2.0.0-next.6
  - @zag-js/types@2.0.0-next.6
  - @zag-js/utils@2.0.0-next.6

## 2.0.0-next.5

### Major Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Replace `trapFocus` and `preventScroll`
  with `modal`. `modal: "trap-focus"` traps focus without locking scroll or blocking the page.

  ```diff
  - trapFocus: true, preventScroll: false
  + modal: "trap-focus"
  ```

  - **Breaking:** Replace `closeOnEscape`, `closeOnInteractOutside`, `onEscapeKeyDown`, `onInteractOutside`,
    `onPointerDownOutside`, `onFocusOutside` and `onRequestDismiss` with `dismissable`: a boolean, or a function given
    the `reason` and `target`. Return `false` to keep it open. `isDismissedFromInside` lets only Escape and swipe
    through.

    ```diff
    - closeOnInteractOutside: false,
    - onEscapeKeyDown(event) { if (dirty) event.preventDefault() },
    + dismissable: (details) => !dirty && details.reason !== "interact-outside",
    ```

  - **Breaking:** Remove `restoreFocus`. Use `finalFocusEl: false` instead.

  - **Breaking:** Focus the content when `initialFocusEl` returns `false` on a modal drawer, since the page behind is
    inert.

  - **Breaking:** Remove `ids.closeTrigger`, which had no effect.

  - Add keyboard support to the grabber when there are several snap points: press to step, arrow keys, Home and End,
    with a `translations.grabber` label.

  - Add CSS variables to the content and backdrop, and `data-snap-point` on the content and grabber.

    | Variable            | Value                                                          |
    | ------------------- | -------------------------------------------------------------- |
    | `--drawer-progress` | 0 to 1 as the drawer opens                                     |
    | `--drawer-dim`      | 0 to 1 for the backdrop, easing off during a swipe to close    |
    | `--drawer-expand`   | 0 to 1 as the drawer moves between its two largest snap points |
    | `--drawer-stack`    | how many drawers are open on top of this one                   |

  - Add `parentId` to name the popup this one belongs to, or `null` to keep it top-level.

  - Add `persistentElements`: elements that don't count as outside and stay usable while the drawer is modal.

  - Add `reason` to `onSnapPointChange` details: `swipe`, `grabber-click`, `keyboard` or `script`.

  - Add `parent-close` as the `onOpenChange` reason when the popup it belongs to closes it.

  - Add `"agent"` to the change reasons, for a change an agent makes on the user's behalf.

  - Allow `false` for `initialFocusEl` and `finalFocusEl` to leave focus where it is.

  - Let `data-swipe-ignore` keep a drawer from swiping, alongside `data-no-drag`.

  - Keep a non-modal drawer open on outside click by default.

  - Make the page outside a modal drawer `inert` instead of `aria-hidden`, where supported.

  - Focus the content instead of its first control when a tap opens it, so the on-screen keyboard stays closed.

  - Fix the backdrop clearing at once when a swipe closes the drawer, and lightening when pulled further open.

  - Fix a fast swipe's speed carrying over to the next open or snap.

  - Fix the documented defaults of `swipeVelocityThreshold` (500) and `closeThreshold` (0.5).

  - Fix `getContentProps({ draggable: undefined })` turning off content dragging; only `false` does.

  - Fix touch scrolling in the content when `preventDragOnScroll` is `false`.

  - Fix the content and backdrop keeping `will-change` while idle.

### Patch Changes

- Updated dependencies [[`d2eea73`](https://github.com/chakra-ui/zag/commit/d2eea73a92378e76e6202d1464610dc47e3419e5),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6)]:
  - @zag-js/core@2.0.0-next.5
  - @zag-js/dom-query@2.0.0-next.5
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

### Patch Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`730ea29`](https://github.com/chakra-ui/zag/commit/730ea29dd3fff5005687020bc73d9f75962e2b5c) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix focus, scroll and sync work scheduled for the next
  frame running after the component unmounts.

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`4f28f36`](https://github.com/chakra-ui/zag/commit/4f28f36c533f12c4a9b5ec0eaad7a77dc8c5faf2) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix `onOpenChange` firing twice when the drawer closes,
  and once more after a controlled close.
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
  - @zag-js/core@2.0.0-next.4
  - @zag-js/focus-trap@2.0.0-next.4
  - @zag-js/anatomy@2.0.0-next.4
  - @zag-js/types@2.0.0-next.4
  - @zag-js/utils@2.0.0-next.4

## 2.0.0-next.3

### Patch Changes

- Updated dependencies [[`f2f2900`](https://github.com/chakra-ui/zag/commit/f2f290078da5058947f020f17311a475abf6cbd5)]:
  - @zag-js/dismissable@2.0.0-next.3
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
  [`6d57458`](https://github.com/chakra-ui/zag/commit/6d57458038a2e05a93a162948c0260d423560f17),
  [`734b5e8`](https://github.com/chakra-ui/zag/commit/734b5e8e43f03402f5c3d0c283a79d4615e4868b),
  [`e8b99d2`](https://github.com/chakra-ui/zag/commit/e8b99d2af940821a1ff34d086d5f0910c187ec4f),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb)]:
  - @zag-js/dom-query@2.0.0-next.2
  - @zag-js/focus-trap@2.0.0-next.2
  - @zag-js/dismissable@2.0.0-next.2
  - @zag-js/core@2.0.0-next.2
  - @zag-js/types@2.0.0-next.2
  - @zag-js/utils@2.0.0-next.2
  - @zag-js/aria-hidden@2.0.0-next.2
  - @zag-js/remove-scroll@2.0.0-next.2
  - @zag-js/anatomy@2.0.0-next.2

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

- Updated dependencies [[`037af89`](https://github.com/chakra-ui/zag/commit/037af89695fa2459fe496c419cbf56ed56510d78)]:
  - @zag-js/dismissable@2.0.0-next.1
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

- [#3721](https://github.com/chakra-ui/zag/pull/3721)
  [`4a92a57`](https://github.com/chakra-ui/zag/commit/4a92a575f9f26897d539311e9aa1efcf34d3e3a0) Thanks
  [@abu-tahir-0](https://github.com/abu-tahir-0)! - - Fix the drawer content and backdrop keeping `will-change` while
  idle, so an open drawer is no longer pinned to its own layer or skipped in full-page screenshots.

- [#3696](https://github.com/chakra-ui/zag/pull/3696)
  [`c58de07`](https://github.com/chakra-ui/zag/commit/c58de070c4c9f35a4064fdd3a67d34e7c1ff2cbc) Thanks
  [@alexpuertasr](https://github.com/alexpuertasr)! - - Fix the iOS keyboard not opening for the initially focused field
  when a dialog, drawer, popover or tour mounts its content through presence.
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
  - @zag-js/remove-scroll@1.48.0
  - @zag-js/anatomy@1.48.0
  - @zag-js/types@1.48.0

## 1.47.0

### Minor Changes

- [`94fbd51`](https://github.com/chakra-ui/zag/commit/94fbd51c20586f78c5df2db4811bb252ba099bf1) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add axis support to `data-no-drag`. Set it to `x` or `y` to
  block drags only along that axis.
  - Fix focus not returning to the trigger when a non-modal drawer closes.
  - Fix mouse drags that start on the grabber not moving the drawer when the pointer passes over a scrolled list.
  - Fix text in an open drawer not being selectable with the mouse after the pointer moved over it.
  - Fix size tracking starting after the drawer content was removed.
  - Fix Escape not closing the drawer right after it opens.

### Patch Changes

- Updated dependencies [[`d597306`](https://github.com/chakra-ui/zag/commit/d5973062d830ea2128c27f5eb1807f5807e076e8),
  [`94fbd51`](https://github.com/chakra-ui/zag/commit/94fbd51c20586f78c5df2db4811bb252ba099bf1)]:
  - @zag-js/dismissable@1.47.0
  - @zag-js/dom-query@1.47.0
  - @zag-js/core@1.47.0
  - @zag-js/aria-hidden@1.47.0
  - @zag-js/focus-trap@1.47.0
  - @zag-js/remove-scroll@1.47.0
  - @zag-js/anatomy@1.47.0
  - @zag-js/types@1.47.0
  - @zag-js/utils@1.47.0

## 1.46.0

### Patch Changes

- [#3415](https://github.com/chakra-ui/zag/pull/3415)
  [`127617b`](https://github.com/chakra-ui/zag/commit/127617bc7459288ac3c53d6fe0a0a9b838809657) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `api.modal` to read whether the dialog or drawer is modal.
  Useful for skipping the backdrop in non-modal mode.

  ```tsx
  {
    api.modal && <div {...api.getBackdropProps()} />
  }
  ```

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
  [`647e225`](https://github.com/chakra-ui/zag/commit/647e225e087f3646a1dffdb02594ca6a11548641)]:
  - @zag-js/dom-query@1.45.0
  - @zag-js/utils@1.45.0
  - @zag-js/core@1.45.0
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
  - @zag-js/aria-hidden@1.43.2
  - @zag-js/focus-trap@1.43.2
  - @zag-js/remove-scroll@1.43.2
  - @zag-js/anatomy@1.43.2

## 1.43.1

### Patch Changes

- [`f9d9318`](https://github.com/chakra-ui/zag/commit/f9d93187212fde4bbd90e5d77c1fe0ef576fae8f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `type="button"` to `getTriggerProps()` (steps,
  navigation-menu) and `getCloseTriggerProps()` (drawer, tour). Without it these buttons defaulted to `type="submit"`
  and submitted an ancestor form on click.
- Updated dependencies [[`c42b1d9`](https://github.com/chakra-ui/zag/commit/c42b1d99f22207f9d1958b58a073e79025a0ca21),
  [`9a9381d`](https://github.com/chakra-ui/zag/commit/9a9381d2dff80116623cb408a45f6622d04766b6)]:
  - @zag-js/core@1.43.1
  - @zag-js/dom-query@1.43.1
  - @zag-js/dismissable@1.43.1
  - @zag-js/aria-hidden@1.43.1
  - @zag-js/focus-trap@1.43.1
  - @zag-js/remove-scroll@1.43.1
  - @zag-js/anatomy@1.43.1
  - @zag-js/types@1.43.1
  - @zag-js/utils@1.43.1

## 1.43.0

### Patch Changes

- [`6091040`](https://github.com/chakra-ui/zag/commit/6091040e02a91b2061790778974054361bdc6c9f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix backdrop flicker on controlled close with an async `open`
  setter by clearing swipe animation overrides only when entering `closing`

- [`0d23ef3`](https://github.com/chakra-ui/zag/commit/0d23ef3b607dc0954de9158db30d18ad236c80d2) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve initial focus selection in dialogs and drawers. Mark
  chrome controls with `data-no-autofocus` to skip them, or mark the desired target with `data-autofocus`.

  ```jsx
  <div {...api.getContentProps()}>
    {/* skipped on open, still in tab order */}
    <button {...api.getCloseTriggerProps()} data-no-autofocus>
      Close
    </button>
    <button data-no-autofocus aria-label="Help">
      ?
    </button>

    {/* receives initial focus */}
    <input data-autofocus />
    <button>Save</button>
  </div>
  ```

  Priority: `initialFocusEl` → `[data-autofocus]` → first tabbable without `[data-no-autofocus]` → content root.

- [`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Compose `data-ownedby` values when merging props, match owners as
  tokens in DOM queries, and expose `isOwnedBy` for membership checks.

- Updated dependencies [[`2b19978`](https://github.com/chakra-ui/zag/commit/2b199781b1a8d9b8a57b03dff443cf5dbf55c912),
  [`0d23ef3`](https://github.com/chakra-ui/zag/commit/0d23ef3b607dc0954de9158db30d18ad236c80d2),
  [`4e06700`](https://github.com/chakra-ui/zag/commit/4e067000907a18d0c77295bf29acf59ff424ca71),
  [`9ccb894`](https://github.com/chakra-ui/zag/commit/9ccb89426e9d48483bd95739800322c4865ecacc),
  [`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04)]:
  - @zag-js/focus-trap@1.43.0
  - @zag-js/dom-query@1.43.0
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
  - @zag-js/remove-scroll@1.42.0

## 1.41.2

### Patch Changes

- [`d5afd14`](https://github.com/chakra-ui/zag/commit/d5afd142e6ec43488109687df4dccb4bdad8fad4) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix controlled drawer flickering when swiped or backdrop-closed
  while the `open` setter is asynchronous (e.g. history API or a delayed state update).
  - Keep nested-drawer layout metrics in machine state so swipe and backdrop-close transitions stay visually stable.

- Updated dependencies []:
  - @zag-js/anatomy@1.41.2
  - @zag-js/core@1.41.2
  - @zag-js/types@1.41.2
  - @zag-js/aria-hidden@1.41.2
  - @zag-js/utils@1.41.2
  - @zag-js/dismissable@1.41.2
  - @zag-js/dom-query@1.41.2
  - @zag-js/focus-trap@1.41.2
  - @zag-js/remove-scroll@1.41.2

## 1.41.1

### Patch Changes

- [`f61de29`](https://github.com/chakra-ui/zag/commit/f61de29cdc4c04209e825fa24ebe1e1ac09513a7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix controlled drawers snapping back to open before the close
  animation when dismissed via swipe.
  - Fix indent and indent-background snapping back into place after the close animation instead of transitioning in
    sync.
  - Fix `--drawer-swipe-progress` jumping to `1` at the start of a dismiss swipe; it now goes smoothly from `0` (at
    rest) to `1` (fully dismissed).
  - Fix drawer freezing mid-drag on release when its content mounts lazily which left snap points unmeasured.

- Updated dependencies [[`b39524c`](https://github.com/chakra-ui/zag/commit/b39524c181ca435e304a02f146a121d0184baf1f)]:
  - @zag-js/dismissable@1.41.1
  - @zag-js/anatomy@1.41.1
  - @zag-js/core@1.41.1
  - @zag-js/types@1.41.1
  - @zag-js/aria-hidden@1.41.1
  - @zag-js/utils@1.41.1
  - @zag-js/dom-query@1.41.1
  - @zag-js/focus-trap@1.41.1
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

- Updated dependencies [[`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`027d513`](https://github.com/chakra-ui/zag/commit/027d5139da08fe0bf628c40e31dd488f1dde17d1),
  [`352f21e`](https://github.com/chakra-ui/zag/commit/352f21e170334a3fb50c2d9252ed45d1540ddd71),
  [`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`d729dc2`](https://github.com/chakra-ui/zag/commit/d729dc23d3bdb10aaac9e4016503bd6ea49b26b9),
  [`84b9e2b`](https://github.com/chakra-ui/zag/commit/84b9e2bdcbdc4e9404da94f13a663e5ff492be28)]:
  - @zag-js/core@1.41.0
  - @zag-js/dismissable@1.41.0
  - @zag-js/dom-query@1.41.0
  - @zag-js/remove-scroll@1.41.0
  - @zag-js/aria-hidden@1.41.0
  - @zag-js/focus-trap@1.41.0
  - @zag-js/anatomy@1.41.0
  - @zag-js/types@1.41.0
  - @zag-js/utils@1.41.0

## 1.40.0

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
  - @zag-js/remove-scroll@1.40.0

## 1.39.1

### Patch Changes

- Updated dependencies []:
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
  - @zag-js/remove-scroll@1.39.0

## 1.38.2

### Patch Changes

- [`f286f35`](https://github.com/chakra-ui/zag/commit/f286f3538e814ce8c39ae9b8c3d87098529ca067) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Avoid setting inline `pointer-events` when modal, letting the
  dismissable layer manage it instead.

- Updated dependencies []:
  - @zag-js/anatomy@1.38.2
  - @zag-js/core@1.38.2
  - @zag-js/types@1.38.2
  - @zag-js/aria-hidden@1.38.2
  - @zag-js/utils@1.38.2
  - @zag-js/dismissable@1.38.2
  - @zag-js/dom-query@1.38.2
  - @zag-js/focus-trap@1.38.2
  - @zag-js/remove-scroll@1.38.2

## 1.38.1

### Patch Changes

- Updated dependencies [[`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6)]:
  - @zag-js/core@1.38.1
  - @zag-js/anatomy@1.38.1
  - @zag-js/types@1.38.1
  - @zag-js/aria-hidden@1.38.1
  - @zag-js/utils@1.38.1
  - @zag-js/dismissable@1.38.1
  - @zag-js/dom-query@1.38.1
  - @zag-js/focus-trap@1.38.1
  - @zag-js/remove-scroll@1.38.1

## 1.38.0

### Minor Changes

- [`c906c09`](https://github.com/chakra-ui/zag/commit/c906c099997be95d15396fcc5bb5583e9431c2bf) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add `description` anatomy part with `aria-describedby` support
  on the content element
  - Add `SwipeArea` part for swipe-to-open gestures from screen edges

    ```tsx
    <div {...api.getSwipeAreaProps()} />
    ```

  - Add `getDescriptionProps()` and `getSwipeAreaProps()` to the connect API
  - Require intentional swipe movement before showing the drawer (no flash on pointer down)
  - Smooth settle animation from release point to fully open position
  - Add cross-axis scroll preservation to prevent drawer drag when scrolling horizontally
  - Fix swipe-to-dismiss in controlled mode (`open: true` without `onOpenChange` now blocks dismiss)
  - Set `pointer-events: none` on positioner in non-modal mode so the page stays interactive
  - Add initial focus management for non-modal mode

### Patch Changes

- Updated dependencies [[`4a395ad`](https://github.com/chakra-ui/zag/commit/4a395adb51b4ef1516acc7d5b03f78fa5130267c)]:
  - @zag-js/dom-query@1.38.0
  - @zag-js/focus-trap@1.38.0
  - @zag-js/core@1.38.0
  - @zag-js/aria-hidden@1.38.0
  - @zag-js/dismissable@1.38.0
  - @zag-js/remove-scroll@1.38.0
  - @zag-js/anatomy@1.38.0
  - @zag-js/types@1.38.0
  - @zag-js/utils@1.38.0

## 1.37.0

### Patch Changes

- [`67aa14b`](https://github.com/chakra-ui/zag/commit/67aa14b89dc88997fee520cfeaf6934ca45f9fb8) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve dialog and drawer focus restoration by preferring the
  trigger element as a stable fallback return target after remount cycles.
- Updated dependencies []:
  - @zag-js/anatomy@1.37.0
  - @zag-js/core@1.37.0
  - @zag-js/types@1.37.0
  - @zag-js/aria-hidden@1.37.0
  - @zag-js/utils@1.37.0
  - @zag-js/dismissable@1.37.0
  - @zag-js/dom-query@1.37.0
  - @zag-js/focus-trap@1.37.0
  - @zag-js/remove-scroll@1.37.0

## 1.36.0

### Patch Changes

- Updated dependencies [[`7edfd5e`](https://github.com/chakra-ui/zag/commit/7edfd5e6ffa0bddde524c9bd43aa157f3fb76b72)]:
  - @zag-js/dom-query@1.36.0
  - @zag-js/core@1.36.0
  - @zag-js/aria-hidden@1.36.0
  - @zag-js/dismissable@1.36.0
  - @zag-js/focus-trap@1.36.0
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
  - @zag-js/remove-scroll@1.35.3

## 1.35.2

### Patch Changes

- Updated dependencies [[`01840ee`](https://github.com/chakra-ui/zag/commit/01840ee6f9672bedc784a2c434b84e8741e2dc25)]:
  - @zag-js/utils@1.35.2
  - @zag-js/core@1.35.2
  - @zag-js/dismissable@1.35.2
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
  - @zag-js/remove-scroll@1.35.1

## 1.35.0

### Patch Changes

- Updated dependencies [[`b0149ce`](https://github.com/chakra-ui/zag/commit/b0149cea73d2d975d0920d1a69561b6a85c9baa0)]:
  - @zag-js/core@1.35.0
  - @zag-js/anatomy@1.35.0
  - @zag-js/types@1.35.0
  - @zag-js/aria-hidden@1.35.0
  - @zag-js/utils@1.35.0
  - @zag-js/dismissable@1.35.0
  - @zag-js/dom-query@1.35.0
  - @zag-js/focus-trap@1.35.0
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
  - @zag-js/remove-scroll@1.34.1

## 1.34.0

### Minor Changes

- [`76c9a83`](https://github.com/chakra-ui/zag/commit/76c9a832e249929d685659225eeab062f383a4aa) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - **Drawer [New]**: Initial release of the drawer state machine.
  This replaces the previous `bottom-sheet` implementation and API naming.

### Patch Changes

- Updated dependencies []:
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
  - @zag-js/remove-scroll@1.29.0

## 1.28.0

### Patch Changes

- [`c656df8`](https://github.com/chakra-ui/zag/commit/c656df8846733f7b6241d152d76b515a95d6841a) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor to use shared `ResizeObserver` implementation across all
  machines. This significantly improves performance by using a single observer instance with `WeakMap` based
  subscriptions instead of creating separate observers for each component instance.
- Updated dependencies [[`c59e4f5`](https://github.com/chakra-ui/zag/commit/c59e4f5b9bc43de85649d4de95e8bf270c16acab),
  [`c656df8`](https://github.com/chakra-ui/zag/commit/c656df8846733f7b6241d152d76b515a95d6841a)]:
  - @zag-js/dom-query@1.28.0
  - @zag-js/core@1.28.0
  - @zag-js/aria-hidden@1.28.0
  - @zag-js/dismissable@1.28.0
  - @zag-js/focus-trap@1.28.0
  - @zag-js/remove-scroll@1.28.0
  - @zag-js/anatomy@1.28.0
  - @zag-js/types@1.28.0
  - @zag-js/utils@1.28.0

## 1.27.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.27.1
  - @zag-js/core@1.27.1
  - @zag-js/types@1.27.1
  - @zag-js/aria-hidden@1.27.1
  - @zag-js/utils@1.27.1
  - @zag-js/dismissable@1.27.1
  - @zag-js/dom-query@1.27.1
  - @zag-js/focus-trap@1.27.1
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
  - @zag-js/remove-scroll@1.24.1

## 1.24.0

### Patch Changes

- [#2710](https://github.com/chakra-ui/zag/pull/2710)
  [`3e293ec`](https://github.com/chakra-ui/zag/commit/3e293ec84a07759d7fd969135360e3b0621bd211) Thanks
  [@nelsonlaidev](https://github.com/nelsonlaidev)! - Re-export missing types

- [#2709](https://github.com/chakra-ui/zag/pull/2709)
  [`2c2211b`](https://github.com/chakra-ui/zag/commit/2c2211bfb87df3203c89502dde2d3439ac12117d) Thanks
  [@nelsonlaidev](https://github.com/nelsonlaidev)! - Fix the issue where controlled props are not working in the bottom
  sheet

- Updated dependencies []:
  - @zag-js/anatomy@1.24.0
  - @zag-js/core@1.24.0
  - @zag-js/types@1.24.0
  - @zag-js/aria-hidden@1.24.0
  - @zag-js/utils@1.24.0
  - @zag-js/dismissable@1.24.0
  - @zag-js/dom-query@1.24.0
  - @zag-js/focus-trap@1.24.0
  - @zag-js/remove-scroll@1.24.0

## 1.23.0

### Patch Changes

- [#2548](https://github.com/chakra-ui/zag/pull/2548)
  [`47011ad`](https://github.com/chakra-ui/zag/commit/47011add7c99572aaa162846cf01781ea42d35ac) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - **[New]** Introduce drawer state machine to show secondary content
  anchored to the bottom of the screen

- Updated dependencies [[`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a),
  [`352c638`](https://github.com/chakra-ui/zag/commit/352c638b9d2bc9f603f3323a4bb18a87ae3fd9ab),
  [`47011ad`](https://github.com/chakra-ui/zag/commit/47011add7c99572aaa162846cf01781ea42d35ac),
  [`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a),
  [`50391e1`](https://github.com/chakra-ui/zag/commit/50391e11eb7f9af1f23f44661a8bc522c591175c)]:
  - @zag-js/dom-query@1.23.0
  - @zag-js/focus-trap@1.23.0
  - @zag-js/dismissable@1.23.0
  - @zag-js/core@1.23.0
  - @zag-js/remove-scroll@1.23.0
  - @zag-js/anatomy@1.23.0
  - @zag-js/types@1.23.0
  - @zag-js/aria-hidden@1.23.0
  - @zag-js/utils@1.23.0
