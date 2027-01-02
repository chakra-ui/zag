# @zag-js/tour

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
  [`792c2ab`](https://github.com/chakra-ui/zag/commit/792c2ab3c8ab6a4d92b9b8f6c0db07642b2b874a) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `positioning` to tooltip steps, with `gutter`,
  `overflowPadding`, `arrowPadding`, `boundary`, `flip`, `slide`, `shift` and `overlap`. It replaces the step's
  `offset`.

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
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Replace `closeOnEscape`,
  `closeOnInteractOutside`, `onInteractOutside`, `onPointerDownOutside` and `onFocusOutside` with `dismissable`: a
  boolean, or a function asked on each attempt with its `reason` and `target`.

  - **Breaking:** Remove the `stepId` prop, which never moved the tour. Use `api.start(stepId)` to open at a step, and
    `onStepChange` to track it.

  - Add `targetTimeout` to set how long the tour waits for a step's target before ending with `not-found` (default
    3000ms).

  - Add `data-align` next to `data-side`, and `align` to the part states that have `side`.

  - Jump to the given step when `api.start(id)` is called while the tour is open, and start at it when `api.setStep(id)`
    is called while it's closed.

  - Fix `api.next()` and `api.previous()` wrapping between the last and first step.

  - Fix `onStepChange` counting wait steps in `progress` and `complete`, so `progress` can't exceed 1.

  - Fix dismissing on the last step reporting `completed` after `dismissed`.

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

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`1e1f6da`](https://github.com/chakra-ui/zag/commit/1e1f6da67fb6fb4682a9982a9243eec8f06fb7ae) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - **Breaking:** Spell out "Prev" as "Previous" across the
  API.

  The `prevTrigger` part is now `previousTrigger` in carousel, date picker, pagination, scheduler and steps, including
  its prop getter, data attribute, `ids` key and translation key.

  ```diff
  - <button {...api.getPrevTriggerProps()} />
  + <button {...api.getPreviousTriggerProps()} />

  - [data-carousel-prev-trigger] { ... }
  + [data-carousel-previous-trigger] { ... }

    carousel.machine({
  -   ids: { prevTrigger: "prev" },
  -   translations: { prevTrigger: "Previous slide" },
  +   ids: { previousTrigger: "prev" },
  +   translations: { previousTrigger: "Previous slide" },
    })
  ```

  Pagination and scheduler rename `translations.prevTriggerLabel` to `translations.previousTriggerLabel`.

  | Component              | Before                          | After                                   |
  | ---------------------- | ------------------------------- | --------------------------------------- |
  | Carousel               | `scrollPrev()`, `canScrollPrev` | `scrollPrevious()`, `canScrollPrevious` |
  | Date picker, Scheduler | `goToPrev()`                    | `goToPrevious()`                        |
  | Pagination             | `goToPrevPage()`                | `goToPreviousPage()`                    |
  | Steps                  | `goToPrevStep()`, `hasPrevStep` | `goToPreviousStep()`, `hasPreviousStep` |
  | Tabs                   | `selectPrev()`                  | `selectPrevious()`                      |
  | Tour                   | `prev()`, `hasPrevStep`         | `previous()`, `hasPreviousStep`         |

  The tour's `"prev"` action is now `"previous"`, and its trigger renders `data-type="previous"`.

  ```diff
  - actions: [{ label: "Prev", action: "prev" }],
  + actions: [{ label: "Previous", action: "previous" }],
  - action: (actions) => actions.prev()
  + action: (actions) => actions.previous()
  - translations: { prevStep: "Previous step" }
  + translations: { previousStep: "Previous step" }
  ```

### Patch Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`730ea29`](https://github.com/chakra-ui/zag/commit/730ea29dd3fff5005687020bc73d9f75962e2b5c) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix focus, scroll and sync work scheduled for the next
  frame running after the component unmounts.

- [#3632](https://github.com/chakra-ui/zag/pull/3632)
  [`f489493`](https://github.com/chakra-ui/zag/commit/f489493436b323f227f8cd8c0b9d57d4eaafedf4) Thanks
  [@Adebesin-Cell](https://github.com/Adebesin-Cell)! - - Fix the target losing its highlight when consecutive steps
  point at the same element.
  - Restore the target's own `inert` and `data-tour-highlighted` state when the tour leaves it, instead of clearing
    them.
  - Apply `preventInteraction` when the step changes from outside the tour, and when the prop changes while a step is
    open.
- Updated dependencies [[`a87b07c`](https://github.com/chakra-ui/zag/commit/a87b07cd7b52ffd9083cd61ea1f135b927e98109),
  [`cb8e73d`](https://github.com/chakra-ui/zag/commit/cb8e73dce228eb9eafb768e3e744fe35e9dac7f9),
  [`a80b307`](https://github.com/chakra-ui/zag/commit/a80b307d3d81c1b1ee22cd1049343dbc2f877633),
  [`4f28f36`](https://github.com/chakra-ui/zag/commit/4f28f36c533f12c4a9b5ec0eaad7a77dc8c5faf2),
  [`08ea850`](https://github.com/chakra-ui/zag/commit/08ea8502ec357db6f528c71e9f2124dcdb96ca06)]:
  - @zag-js/dismissable@2.0.0-next.4
  - @zag-js/interact-outside@2.0.0-next.4
  - @zag-js/dom-query@2.0.0-next.4
  - @zag-js/popper@2.0.0-next.4
  - @zag-js/core@2.0.0-next.4
  - @zag-js/focus-trap@2.0.0-next.4
  - @zag-js/anatomy@2.0.0-next.4
  - @zag-js/types@2.0.0-next.4
  - @zag-js/utils@2.0.0-next.4

## 2.0.0-next.3

### Patch Changes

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
  - @zag-js/utils@2.0.0-next.3
  - @zag-js/dom-query@2.0.0-next.3
  - @zag-js/focus-trap@2.0.0-next.3
  - @zag-js/interact-outside@2.0.0-next.3

## 2.0.0-next.2

### Patch Changes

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
  - @zag-js/interact-outside@2.0.0-next.2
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
  - @zag-js/utils@2.0.0-next.1
  - @zag-js/dom-query@2.0.0-next.1
  - @zag-js/focus-trap@2.0.0-next.1
  - @zag-js/interact-outside@2.0.0-next.1

## 2.0.0-next.0

## 1.49.1

### Patch Changes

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
  - @zag-js/utils@1.49.1
  - @zag-js/dom-query@1.49.1
  - @zag-js/interact-outside@1.49.1
  - @zag-js/popper@1.49.1

## 1.49.0

### Minor Changes

- [#3636](https://github.com/chakra-ui/zag/pull/3636)
  [`f6f33ea`](https://github.com/chakra-ui/zag/commit/f6f33ea8dc5017baec830f71c2b835a36db196ed) Thanks
  [@Adebesin-Cell](https://github.com/Adebesin-Cell)! - - Add `targetTimeout` to control how long the tour waits for a
  step's target before ending with `not-found` (defaults to 3000ms).

### Patch Changes

- Updated dependencies [[`23e2c35`](https://github.com/chakra-ui/zag/commit/23e2c35b773702c0209e09f14db1280286c97826),
  [`e9254a1`](https://github.com/chakra-ui/zag/commit/e9254a1b7d0f86b95b33c25c1488abd5f36b477c)]:
  - @zag-js/dom-query@1.49.0
  - @zag-js/types@1.49.0
  - @zag-js/core@1.49.0
  - @zag-js/dismissable@1.49.0
  - @zag-js/focus-trap@1.49.0
  - @zag-js/interact-outside@1.49.0
  - @zag-js/popper@1.49.0
  - @zag-js/anatomy@1.49.0
  - @zag-js/utils@1.49.0

## 1.48.0

### Patch Changes

- Updated dependencies [[`fbd42d3`](https://github.com/chakra-ui/zag/commit/fbd42d37fd2d0b6f8fe5031451e1dc02615b93eb),
  [`fbd42d3`](https://github.com/chakra-ui/zag/commit/fbd42d37fd2d0b6f8fe5031451e1dc02615b93eb),
  [`10b5bad`](https://github.com/chakra-ui/zag/commit/10b5bad00ee09c1cdc93dd9c1a7633eb88082690)]:
  - @zag-js/dismissable@1.48.0
  - @zag-js/dom-query@1.48.0
  - @zag-js/interact-outside@1.48.0
  - @zag-js/utils@1.48.0
  - @zag-js/core@1.48.0
  - @zag-js/focus-trap@1.48.0
  - @zag-js/popper@1.48.0
  - @zag-js/anatomy@1.48.0
  - @zag-js/types@1.48.0

## 1.47.0

### Minor Changes

- [`94fbd51`](https://github.com/chakra-ui/zag/commit/94fbd51c20586f78c5df2db4811bb252ba099bf1) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add `scrollToTargetFn` to customize how a step's target is
  scrolled into view.
  - Add `data-instant` to the backdrop, spotlight and positioner when they should snap into place instead of animating.
  - Use the `dialog` role for the content instead of `alertdialog`.
  - Fix focus moving to the page body when the tour is dismissed, skipped or ends because a step target is missing.
  - Fix arrow keys changing steps while typing in an input inside the tour content.
  - Fix the content shifting by half the arrow's size right after a step opens.

### Patch Changes

- Updated dependencies [[`d597306`](https://github.com/chakra-ui/zag/commit/d5973062d830ea2128c27f5eb1807f5807e076e8),
  [`94fbd51`](https://github.com/chakra-ui/zag/commit/94fbd51c20586f78c5df2db4811bb252ba099bf1),
  [`4f463ba`](https://github.com/chakra-ui/zag/commit/4f463bafa0b501a4060808a18a695d8118223c46),
  [`b8c35b6`](https://github.com/chakra-ui/zag/commit/b8c35b69b03bf094fe99fe2df67abbaa72dabcbb)]:
  - @zag-js/dismissable@1.47.0
  - @zag-js/dom-query@1.47.0
  - @zag-js/interact-outside@1.47.0
  - @zag-js/popper@1.47.0
  - @zag-js/core@1.47.0
  - @zag-js/focus-trap@1.47.0
  - @zag-js/anatomy@1.47.0
  - @zag-js/types@1.47.0
  - @zag-js/utils@1.47.0

## 1.46.0

### Patch Changes

- [#3355](https://github.com/chakra-ui/zag/pull/3355)
  [`df32b45`](https://github.com/chakra-ui/zag/commit/df32b45f689ec41113f50ee2c606df4fcb7167c6) Thanks
  [@moczolaszlo](https://github.com/moczolaszlo)! - Fix action triggers being announced by the translation instead of
  their visible label (e.g. "Got it" read as "close tour"). Pass `attrs: { "aria-label": ... }` on an action to name an
  icon-only trigger.
- Updated dependencies [[`656f677`](https://github.com/chakra-ui/zag/commit/656f6770c719f447427f583ca924f954a6e47d93)]:
  - @zag-js/dismissable@1.46.0
  - @zag-js/anatomy@1.46.0
  - @zag-js/core@1.46.0
  - @zag-js/types@1.46.0
  - @zag-js/utils@1.46.0
  - @zag-js/dom-query@1.46.0
  - @zag-js/focus-trap@1.46.0
  - @zag-js/interact-outside@1.46.0
  - @zag-js/popper@1.46.0

## 1.45.0

### Patch Changes

- [#3341](https://github.com/chakra-ui/zag/pull/3341)
  [`dae9054`](https://github.com/chakra-ui/zag/commit/dae9054ab698fb7034e574aa3ac02cff0df7c7ce) Thanks
  [@moczolaszlo](https://github.com/moczolaszlo)! - Fix the step card, spotlight and backdrop collapsing into the
  top-left corner when the element a step points at is replaced while the tour is running.

- [#3340](https://github.com/chakra-ui/zag/pull/3340)
  [`a34b233`](https://github.com/chakra-ui/zag/commit/a34b233d37047019140d2c7c4ad08615e05ffa84) Thanks
  [@moczolaszlo](https://github.com/moczolaszlo)! - - Fix the backdrop leaving part of the page undimmed, and the
  spotlight sliding to its new position, when the window resizes or content loads in. The spotlight now only animates
  between steps.
  - Fix tours in an iframe or custom root measuring the outer page, and crashing on mount in environments without
    `visualViewport`, such as jsdom.
- Updated dependencies [[`cfb5874`](https://github.com/chakra-ui/zag/commit/cfb5874ed6b1b3128f308ba47aa445d13fe5c631),
  [`a125167`](https://github.com/chakra-ui/zag/commit/a1251671fcee3e2d3f61ec7cb661dff7cc8ba51c),
  [`647e225`](https://github.com/chakra-ui/zag/commit/647e225e087f3646a1dffdb02594ca6a11548641),
  [`6688282`](https://github.com/chakra-ui/zag/commit/668828229eb47730be2a9da78956ff3fd01317fb)]:
  - @zag-js/dom-query@1.45.0
  - @zag-js/utils@1.45.0
  - @zag-js/core@1.45.0
  - @zag-js/popper@1.45.0
  - @zag-js/dismissable@1.45.0
  - @zag-js/focus-trap@1.45.0
  - @zag-js/interact-outside@1.45.0
  - @zag-js/anatomy@1.45.0
  - @zag-js/types@1.45.0

## 1.44.0

### Patch Changes

- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`de9aeaa`](https://github.com/chakra-ui/zag/commit/de9aeaaf89ab8a6cc8e693fb068870a6f3d55205),
  [`06be915`](https://github.com/chakra-ui/zag/commit/06be9152837570cfed4037985fb285e30ffef2c5)]:
  - @zag-js/dom-query@1.44.0
  - @zag-js/dismissable@1.44.0
  - @zag-js/core@1.44.0
  - @zag-js/focus-trap@1.44.0
  - @zag-js/interact-outside@1.44.0
  - @zag-js/popper@1.44.0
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
  - @zag-js/dismissable@1.43.3
  - @zag-js/focus-trap@1.43.3
  - @zag-js/interact-outside@1.43.3
  - @zag-js/popper@1.43.3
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
  - @zag-js/interact-outside@1.43.2
  - @zag-js/popper@1.43.2
  - @zag-js/focus-trap@1.43.2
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
  - @zag-js/focus-trap@1.43.1
  - @zag-js/interact-outside@1.43.1
  - @zag-js/popper@1.43.1
  - @zag-js/anatomy@1.43.1
  - @zag-js/types@1.43.1
  - @zag-js/utils@1.43.1

## 1.43.0

### Patch Changes

- [`5b2117e`](https://github.com/chakra-ui/zag/commit/5b2117e2cc10555768e668cf614b7e3599c87901) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fixed issue where dismissing a tour from a step's `effect`
  skipped cleanup and could miss firing the "completed" status.
  - Fixed issue where a tooltip step's position could reset unexpectedly when the tour closed.

- [`7e43667`](https://github.com/chakra-ui/zag/commit/7e436671b3aebaf4cd74ee02709a56986e63eaad) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fixed issue where a step action with `action: "skip"` did nothing
  when clicked.

- Updated dependencies [[`2b19978`](https://github.com/chakra-ui/zag/commit/2b199781b1a8d9b8a57b03dff443cf5dbf55c912),
  [`0d23ef3`](https://github.com/chakra-ui/zag/commit/0d23ef3b607dc0954de9158db30d18ad236c80d2),
  [`5b2117e`](https://github.com/chakra-ui/zag/commit/5b2117e2cc10555768e668cf614b7e3599c87901),
  [`4e06700`](https://github.com/chakra-ui/zag/commit/4e067000907a18d0c77295bf29acf59ff424ca71),
  [`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04)]:
  - @zag-js/focus-trap@1.43.0
  - @zag-js/dom-query@1.43.0
  - @zag-js/popper@1.43.0
  - @zag-js/core@1.43.0
  - @zag-js/dismissable@1.43.0
  - @zag-js/interact-outside@1.43.0
  - @zag-js/anatomy@1.43.0
  - @zag-js/types@1.43.0
  - @zag-js/utils@1.43.0

## 1.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.42.0
  - @zag-js/core@1.42.0
  - @zag-js/types@1.42.0
  - @zag-js/utils@1.42.0
  - @zag-js/dismissable@1.42.0
  - @zag-js/dom-query@1.42.0
  - @zag-js/focus-trap@1.42.0
  - @zag-js/interact-outside@1.42.0
  - @zag-js/popper@1.42.0

## 1.41.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.41.2
  - @zag-js/core@1.41.2
  - @zag-js/types@1.41.2
  - @zag-js/utils@1.41.2
  - @zag-js/dismissable@1.41.2
  - @zag-js/dom-query@1.41.2
  - @zag-js/focus-trap@1.41.2
  - @zag-js/interact-outside@1.41.2
  - @zag-js/popper@1.41.2

## 1.41.1

### Patch Changes

- Updated dependencies [[`b39524c`](https://github.com/chakra-ui/zag/commit/b39524c181ca435e304a02f146a121d0184baf1f)]:
  - @zag-js/dismissable@1.41.1
  - @zag-js/anatomy@1.41.1
  - @zag-js/core@1.41.1
  - @zag-js/types@1.41.1
  - @zag-js/utils@1.41.1
  - @zag-js/dom-query@1.41.1
  - @zag-js/focus-trap@1.41.1
  - @zag-js/interact-outside@1.41.1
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
  - @zag-js/focus-trap@1.41.0
  - @zag-js/interact-outside@1.41.0
  - @zag-js/anatomy@1.41.0
  - @zag-js/types@1.41.0
  - @zag-js/utils@1.41.0

## 1.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.40.0
  - @zag-js/core@1.40.0
  - @zag-js/types@1.40.0
  - @zag-js/utils@1.40.0
  - @zag-js/dismissable@1.40.0
  - @zag-js/dom-query@1.40.0
  - @zag-js/focus-trap@1.40.0
  - @zag-js/interact-outside@1.40.0
  - @zag-js/popper@1.40.0

## 1.39.1

### Patch Changes

- Updated dependencies [[`44367ff`](https://github.com/chakra-ui/zag/commit/44367ffcf11d76953cae1eb4be5ebbaaf9439b82)]:
  - @zag-js/popper@1.39.1
  - @zag-js/anatomy@1.39.1
  - @zag-js/core@1.39.1
  - @zag-js/types@1.39.1
  - @zag-js/utils@1.39.1
  - @zag-js/dismissable@1.39.1
  - @zag-js/dom-query@1.39.1
  - @zag-js/focus-trap@1.39.1
  - @zag-js/interact-outside@1.39.1

## 1.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.39.0
  - @zag-js/core@1.39.0
  - @zag-js/types@1.39.0
  - @zag-js/utils@1.39.0
  - @zag-js/dismissable@1.39.0
  - @zag-js/dom-query@1.39.0
  - @zag-js/focus-trap@1.39.0
  - @zag-js/interact-outside@1.39.0
  - @zag-js/popper@1.39.0

## 1.38.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.38.2
  - @zag-js/core@1.38.2
  - @zag-js/types@1.38.2
  - @zag-js/utils@1.38.2
  - @zag-js/dismissable@1.38.2
  - @zag-js/dom-query@1.38.2
  - @zag-js/focus-trap@1.38.2
  - @zag-js/interact-outside@1.38.2
  - @zag-js/popper@1.38.2

## 1.38.1

### Patch Changes

- [`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix step navigation events (`next`, `prev`, `setStep`) firing
  when the tour is inactive, bypassing the `start` flow
  - Fix popper styles not being cleaned up when transitioning from a tooltip step to a dialog/non-tooltip step
  - Rename `cleanupStyles` option to `restoreStyles` in the popper package
- Updated dependencies [[`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6),
  [`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6)]:
  - @zag-js/core@1.38.1
  - @zag-js/popper@1.38.1
  - @zag-js/anatomy@1.38.1
  - @zag-js/types@1.38.1
  - @zag-js/utils@1.38.1
  - @zag-js/dismissable@1.38.1
  - @zag-js/dom-query@1.38.1
  - @zag-js/focus-trap@1.38.1
  - @zag-js/interact-outside@1.38.1

## 1.38.0

### Patch Changes

- Updated dependencies [[`4a395ad`](https://github.com/chakra-ui/zag/commit/4a395adb51b4ef1516acc7d5b03f78fa5130267c),
  [`3007b2a`](https://github.com/chakra-ui/zag/commit/3007b2a7b37f56359a664f37724507dc240d80e0)]:
  - @zag-js/dom-query@1.38.0
  - @zag-js/focus-trap@1.38.0
  - @zag-js/interact-outside@1.38.0
  - @zag-js/core@1.38.0
  - @zag-js/dismissable@1.38.0
  - @zag-js/popper@1.38.0
  - @zag-js/anatomy@1.38.0
  - @zag-js/types@1.38.0
  - @zag-js/utils@1.38.0

## 1.37.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.37.0
  - @zag-js/core@1.37.0
  - @zag-js/types@1.37.0
  - @zag-js/utils@1.37.0
  - @zag-js/dismissable@1.37.0
  - @zag-js/dom-query@1.37.0
  - @zag-js/focus-trap@1.37.0
  - @zag-js/interact-outside@1.37.0
  - @zag-js/popper@1.37.0

## 1.36.0

### Patch Changes

- Updated dependencies [[`7edfd5e`](https://github.com/chakra-ui/zag/commit/7edfd5e6ffa0bddde524c9bd43aa157f3fb76b72)]:
  - @zag-js/dom-query@1.36.0
  - @zag-js/core@1.36.0
  - @zag-js/dismissable@1.36.0
  - @zag-js/focus-trap@1.36.0
  - @zag-js/interact-outside@1.36.0
  - @zag-js/popper@1.36.0
  - @zag-js/anatomy@1.36.0
  - @zag-js/types@1.36.0
  - @zag-js/utils@1.36.0

## 1.35.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.35.3
  - @zag-js/core@1.35.3
  - @zag-js/types@1.35.3
  - @zag-js/utils@1.35.3
  - @zag-js/dismissable@1.35.3
  - @zag-js/dom-query@1.35.3
  - @zag-js/focus-trap@1.35.3
  - @zag-js/interact-outside@1.35.3
  - @zag-js/popper@1.35.3

## 1.35.2

### Patch Changes

- Updated dependencies [[`01840ee`](https://github.com/chakra-ui/zag/commit/01840ee6f9672bedc784a2c434b84e8741e2dc25)]:
  - @zag-js/utils@1.35.2
  - @zag-js/core@1.35.2
  - @zag-js/dismissable@1.35.2
  - @zag-js/interact-outside@1.35.2
  - @zag-js/popper@1.35.2
  - @zag-js/anatomy@1.35.2
  - @zag-js/types@1.35.2
  - @zag-js/dom-query@1.35.2
  - @zag-js/focus-trap@1.35.2

## 1.35.1

### Patch Changes

- Updated dependencies [[`2ab725f`](https://github.com/chakra-ui/zag/commit/2ab725f6cb4631dc8d790a3da53f8fb7713e7ec1)]:
  - @zag-js/core@1.35.1
  - @zag-js/anatomy@1.35.1
  - @zag-js/types@1.35.1
  - @zag-js/utils@1.35.1
  - @zag-js/dismissable@1.35.1
  - @zag-js/dom-query@1.35.1
  - @zag-js/focus-trap@1.35.1
  - @zag-js/interact-outside@1.35.1
  - @zag-js/popper@1.35.1

## 1.35.0

### Patch Changes

- Updated dependencies [[`b0149ce`](https://github.com/chakra-ui/zag/commit/b0149cea73d2d975d0920d1a69561b6a85c9baa0)]:
  - @zag-js/core@1.35.0
  - @zag-js/anatomy@1.35.0
  - @zag-js/types@1.35.0
  - @zag-js/utils@1.35.0
  - @zag-js/dismissable@1.35.0
  - @zag-js/dom-query@1.35.0
  - @zag-js/focus-trap@1.35.0
  - @zag-js/interact-outside@1.35.0
  - @zag-js/popper@1.35.0

## 1.34.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.34.1
  - @zag-js/core@1.34.1
  - @zag-js/types@1.34.1
  - @zag-js/utils@1.34.1
  - @zag-js/dismissable@1.34.1
  - @zag-js/dom-query@1.34.1
  - @zag-js/focus-trap@1.34.1
  - @zag-js/interact-outside@1.34.1
  - @zag-js/popper@1.34.1

## 1.34.0

### Patch Changes

- Updated dependencies [[`a20094f`](https://github.com/chakra-ui/zag/commit/a20094f6816a8a7899c82f7c866c632bb922b53c)]:
  - @zag-js/popper@1.34.0
  - @zag-js/anatomy@1.34.0
  - @zag-js/core@1.34.0
  - @zag-js/types@1.34.0
  - @zag-js/utils@1.34.0
  - @zag-js/dismissable@1.34.0
  - @zag-js/dom-query@1.34.0
  - @zag-js/focus-trap@1.34.0
  - @zag-js/interact-outside@1.34.0

## 1.33.1

### Patch Changes

- Updated dependencies [[`9817e4c`](https://github.com/chakra-ui/zag/commit/9817e4cb3b18d93408b95e7c827d35801b01a267)]:
  - @zag-js/dismissable@1.33.1
  - @zag-js/anatomy@1.33.1
  - @zag-js/core@1.33.1
  - @zag-js/types@1.33.1
  - @zag-js/utils@1.33.1
  - @zag-js/dom-query@1.33.1
  - @zag-js/focus-trap@1.33.1
  - @zag-js/interact-outside@1.33.1
  - @zag-js/popper@1.33.1

## 1.33.0

### Patch Changes

- [`1e2abab`](https://github.com/chakra-ui/zag/commit/1e2abab021f9d5ed3ab89fac3536ba5c40b89afd) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix janky scroll behavior when navigating between tour steps.
  Changed `scrollIntoView` to use `block: "nearest"` instead of `block: "center"` so the page only scrolls when the
  target element is not already visible.

- Updated dependencies []:
  - @zag-js/anatomy@1.33.0
  - @zag-js/core@1.33.0
  - @zag-js/types@1.33.0
  - @zag-js/utils@1.33.0
  - @zag-js/dismissable@1.33.0
  - @zag-js/dom-query@1.33.0
  - @zag-js/focus-trap@1.33.0
  - @zag-js/interact-outside@1.33.0
  - @zag-js/popper@1.33.0

## 1.32.0

### Patch Changes

- [`f824bea`](https://github.com/chakra-ui/zag/commit/f824beac2dcb4c21bdad7520a678d3ae8d208923) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where input elements inside the spotlight target were
  not interactive. The focus trap now includes both the tour content and the spotlight target as containers, allowing
  users to interact with elements inside the highlighted area.

- Updated dependencies [[`99e18ef`](https://github.com/chakra-ui/zag/commit/99e18ef42866febf205c226ecad3d9210081cdbb),
  [`f824bea`](https://github.com/chakra-ui/zag/commit/f824beac2dcb4c21bdad7520a678d3ae8d208923)]:
  - @zag-js/focus-trap@1.32.0
  - @zag-js/anatomy@1.32.0
  - @zag-js/core@1.32.0
  - @zag-js/types@1.32.0
  - @zag-js/utils@1.32.0
  - @zag-js/dismissable@1.32.0
  - @zag-js/dom-query@1.32.0
  - @zag-js/interact-outside@1.32.0
  - @zag-js/popper@1.32.0

## 1.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.31.1
  - @zag-js/core@1.31.1
  - @zag-js/types@1.31.1
  - @zag-js/utils@1.31.1
  - @zag-js/dismissable@1.31.1
  - @zag-js/dom-query@1.31.1
  - @zag-js/focus-trap@1.31.1
  - @zag-js/interact-outside@1.31.1
  - @zag-js/popper@1.31.1

## 1.31.0

### Patch Changes

- [`3dbfe4a`](https://github.com/chakra-ui/zag/commit/3dbfe4ab5d2eaa9756f2897c92b9b560da9ef9ae) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix machines setting reactive state in exit actions.

  > **Affected machines:** Presence, Collapsible, and Tour.

- Updated dependencies []:
  - @zag-js/anatomy@1.31.0
  - @zag-js/core@1.31.0
  - @zag-js/types@1.31.0
  - @zag-js/utils@1.31.0
  - @zag-js/dismissable@1.31.0
  - @zag-js/dom-query@1.31.0
  - @zag-js/focus-trap@1.31.0
  - @zag-js/interact-outside@1.31.0
  - @zag-js/popper@1.31.0

## 1.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.30.0
  - @zag-js/core@1.30.0
  - @zag-js/types@1.30.0
  - @zag-js/utils@1.30.0
  - @zag-js/dismissable@1.30.0
  - @zag-js/dom-query@1.30.0
  - @zag-js/focus-trap@1.30.0
  - @zag-js/interact-outside@1.30.0
  - @zag-js/popper@1.30.0

## 1.29.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.29.1
  - @zag-js/core@1.29.1
  - @zag-js/types@1.29.1
  - @zag-js/utils@1.29.1
  - @zag-js/dismissable@1.29.1
  - @zag-js/dom-query@1.29.1
  - @zag-js/focus-trap@1.29.1
  - @zag-js/interact-outside@1.29.1
  - @zag-js/popper@1.29.1

## 1.29.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.29.0
  - @zag-js/core@1.29.0
  - @zag-js/types@1.29.0
  - @zag-js/utils@1.29.0
  - @zag-js/dismissable@1.29.0
  - @zag-js/dom-query@1.29.0
  - @zag-js/focus-trap@1.29.0
  - @zag-js/interact-outside@1.29.0
  - @zag-js/popper@1.29.0

## 1.28.0

### Patch Changes

- Updated dependencies [[`c59e4f5`](https://github.com/chakra-ui/zag/commit/c59e4f5b9bc43de85649d4de95e8bf270c16acab),
  [`c656df8`](https://github.com/chakra-ui/zag/commit/c656df8846733f7b6241d152d76b515a95d6841a)]:
  - @zag-js/dom-query@1.28.0
  - @zag-js/core@1.28.0
  - @zag-js/dismissable@1.28.0
  - @zag-js/focus-trap@1.28.0
  - @zag-js/interact-outside@1.28.0
  - @zag-js/popper@1.28.0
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
  - @zag-js/utils@1.27.1
  - @zag-js/dismissable@1.27.1
  - @zag-js/dom-query@1.27.1
  - @zag-js/focus-trap@1.27.1
  - @zag-js/interact-outside@1.27.1
  - @zag-js/popper@1.27.1

## 1.27.0

### Patch Changes

- [`cf6fb09`](https://github.com/chakra-ui/zag/commit/cf6fb0956aeacc236531ee90de9169a39cdde3a5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve support for shadow DOM in all focus trap components
  (dialog, popover, tour, etc.)

- Updated dependencies [[`cf6fb09`](https://github.com/chakra-ui/zag/commit/cf6fb0956aeacc236531ee90de9169a39cdde3a5),
  [`920e727`](https://github.com/chakra-ui/zag/commit/920e727f73940aed3c6d2b886c64200a4a5702d0)]:
  - @zag-js/focus-trap@1.27.0
  - @zag-js/dom-query@1.27.0
  - @zag-js/interact-outside@1.27.0
  - @zag-js/utils@1.27.0
  - @zag-js/core@1.27.0
  - @zag-js/dismissable@1.27.0
  - @zag-js/popper@1.27.0
  - @zag-js/anatomy@1.27.0
  - @zag-js/types@1.27.0

## 1.26.5

### Patch Changes

- [`71f8a73`](https://github.com/chakra-ui/zag/commit/71f8a73ea284d6f863557bec1f3ff8bc4a3f9cd0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue where effects were not cleanup correct.
  - Fix issue where wait step doesn't work correctly.
  - Validate the configured steps on mount to ensure they are valid.
- Updated dependencies []:
  - @zag-js/anatomy@1.26.5
  - @zag-js/core@1.26.5
  - @zag-js/types@1.26.5
  - @zag-js/utils@1.26.5
  - @zag-js/dismissable@1.26.5
  - @zag-js/dom-query@1.26.5
  - @zag-js/focus-trap@1.26.5
  - @zag-js/interact-outside@1.26.5
  - @zag-js/popper@1.26.5

## 1.26.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.4
  - @zag-js/core@1.26.4
  - @zag-js/types@1.26.4
  - @zag-js/utils@1.26.4
  - @zag-js/dismissable@1.26.4
  - @zag-js/dom-query@1.26.4
  - @zag-js/focus-trap@1.26.4
  - @zag-js/interact-outside@1.26.4
  - @zag-js/popper@1.26.4

## 1.26.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.3
  - @zag-js/core@1.26.3
  - @zag-js/types@1.26.3
  - @zag-js/utils@1.26.3
  - @zag-js/dismissable@1.26.3
  - @zag-js/dom-query@1.26.3
  - @zag-js/focus-trap@1.26.3
  - @zag-js/interact-outside@1.26.3
  - @zag-js/popper@1.26.3

## 1.26.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.2
  - @zag-js/core@1.26.2
  - @zag-js/types@1.26.2
  - @zag-js/utils@1.26.2
  - @zag-js/dismissable@1.26.2
  - @zag-js/dom-query@1.26.2
  - @zag-js/focus-trap@1.26.2
  - @zag-js/interact-outside@1.26.2
  - @zag-js/popper@1.26.2

## 1.26.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.1
  - @zag-js/core@1.26.1
  - @zag-js/types@1.26.1
  - @zag-js/utils@1.26.1
  - @zag-js/dismissable@1.26.1
  - @zag-js/dom-query@1.26.1
  - @zag-js/focus-trap@1.26.1
  - @zag-js/interact-outside@1.26.1
  - @zag-js/popper@1.26.1

## 1.26.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.0
  - @zag-js/core@1.26.0
  - @zag-js/types@1.26.0
  - @zag-js/utils@1.26.0
  - @zag-js/dismissable@1.26.0
  - @zag-js/dom-query@1.26.0
  - @zag-js/focus-trap@1.26.0
  - @zag-js/interact-outside@1.26.0
  - @zag-js/popper@1.26.0

## 1.25.0

### Patch Changes

- Updated dependencies [[`b5460d3`](https://github.com/chakra-ui/zag/commit/b5460d3659635c692e9a0e5ae77b0db32af65d46)]:
  - @zag-js/focus-trap@1.25.0
  - @zag-js/anatomy@1.25.0
  - @zag-js/core@1.25.0
  - @zag-js/types@1.25.0
  - @zag-js/utils@1.25.0
  - @zag-js/dismissable@1.25.0
  - @zag-js/dom-query@1.25.0
  - @zag-js/interact-outside@1.25.0
  - @zag-js/popper@1.25.0

## 1.24.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.24.2
  - @zag-js/core@1.24.2
  - @zag-js/types@1.24.2
  - @zag-js/utils@1.24.2
  - @zag-js/dismissable@1.24.2
  - @zag-js/dom-query@1.24.2
  - @zag-js/focus-trap@1.24.2
  - @zag-js/interact-outside@1.24.2
  - @zag-js/popper@1.24.2

## 1.24.1

### Patch Changes

- Updated dependencies [[`ab0d4f7`](https://github.com/chakra-ui/zag/commit/ab0d4f73d6ca0571cb09ebad5bf724fe81e94ef8)]:
  - @zag-js/core@1.24.1
  - @zag-js/anatomy@1.24.1
  - @zag-js/types@1.24.1
  - @zag-js/utils@1.24.1
  - @zag-js/dismissable@1.24.1
  - @zag-js/dom-query@1.24.1
  - @zag-js/focus-trap@1.24.1
  - @zag-js/interact-outside@1.24.1
  - @zag-js/popper@1.24.1

## 1.24.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.24.0
  - @zag-js/core@1.24.0
  - @zag-js/types@1.24.0
  - @zag-js/utils@1.24.0
  - @zag-js/dismissable@1.24.0
  - @zag-js/dom-query@1.24.0
  - @zag-js/focus-trap@1.24.0
  - @zag-js/interact-outside@1.24.0
  - @zag-js/popper@1.24.0

## 1.23.0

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
  - @zag-js/interact-outside@1.23.0
  - @zag-js/popper@1.23.0
  - @zag-js/anatomy@1.23.0
  - @zag-js/types@1.23.0
  - @zag-js/utils@1.23.0

## 1.22.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.22.1
  - @zag-js/core@1.22.1
  - @zag-js/types@1.22.1
  - @zag-js/utils@1.22.1
  - @zag-js/dismissable@1.22.1
  - @zag-js/dom-query@1.22.1
  - @zag-js/focus-trap@1.22.1
  - @zag-js/interact-outside@1.22.1
  - @zag-js/popper@1.22.1

## 1.22.0

### Patch Changes

- Updated dependencies [[`c1f9b45`](https://github.com/chakra-ui/zag/commit/c1f9b45cf71308b1376fc70d0c5b785fd0a8e275)]:
  - @zag-js/dismissable@1.22.0
  - @zag-js/anatomy@1.22.0
  - @zag-js/core@1.22.0
  - @zag-js/types@1.22.0
  - @zag-js/utils@1.22.0
  - @zag-js/dom-query@1.22.0
  - @zag-js/focus-trap@1.22.0
  - @zag-js/interact-outside@1.22.0
  - @zag-js/popper@1.22.0

## 1.21.9

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.9
  - @zag-js/core@1.21.9
  - @zag-js/types@1.21.9
  - @zag-js/utils@1.21.9
  - @zag-js/dismissable@1.21.9
  - @zag-js/dom-query@1.21.9
  - @zag-js/focus-trap@1.21.9
  - @zag-js/interact-outside@1.21.9
  - @zag-js/popper@1.21.9

## 1.21.8

### Patch Changes

- Updated dependencies [[`dd1519a`](https://github.com/chakra-ui/zag/commit/dd1519a668f315e2feab7aed51007f3380880229)]:
  - @zag-js/dom-query@1.21.8
  - @zag-js/core@1.21.8
  - @zag-js/dismissable@1.21.8
  - @zag-js/focus-trap@1.21.8
  - @zag-js/interact-outside@1.21.8
  - @zag-js/popper@1.21.8
  - @zag-js/anatomy@1.21.8
  - @zag-js/types@1.21.8
  - @zag-js/utils@1.21.8

## 1.21.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.7
  - @zag-js/core@1.21.7
  - @zag-js/types@1.21.7
  - @zag-js/utils@1.21.7
  - @zag-js/dismissable@1.21.7
  - @zag-js/dom-query@1.21.7
  - @zag-js/focus-trap@1.21.7
  - @zag-js/interact-outside@1.21.7
  - @zag-js/popper@1.21.7

## 1.21.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.6
  - @zag-js/core@1.21.6
  - @zag-js/types@1.21.6
  - @zag-js/utils@1.21.6
  - @zag-js/dismissable@1.21.6
  - @zag-js/dom-query@1.21.6
  - @zag-js/focus-trap@1.21.6
  - @zag-js/interact-outside@1.21.6
  - @zag-js/popper@1.21.6

## 1.21.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.5
  - @zag-js/core@1.21.5
  - @zag-js/types@1.21.5
  - @zag-js/utils@1.21.5
  - @zag-js/dismissable@1.21.5
  - @zag-js/dom-query@1.21.5
  - @zag-js/focus-trap@1.21.5
  - @zag-js/interact-outside@1.21.5
  - @zag-js/popper@1.21.5

## 1.21.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.4
  - @zag-js/core@1.21.4
  - @zag-js/types@1.21.4
  - @zag-js/utils@1.21.4
  - @zag-js/dismissable@1.21.4
  - @zag-js/dom-query@1.21.4
  - @zag-js/focus-trap@1.21.4
  - @zag-js/interact-outside@1.21.4
  - @zag-js/popper@1.21.4

## 1.21.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.3
  - @zag-js/core@1.21.3
  - @zag-js/types@1.21.3
  - @zag-js/utils@1.21.3
  - @zag-js/dismissable@1.21.3
  - @zag-js/dom-query@1.21.3
  - @zag-js/focus-trap@1.21.3
  - @zag-js/interact-outside@1.21.3
  - @zag-js/popper@1.21.3

## 1.21.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.2
  - @zag-js/core@1.21.2
  - @zag-js/types@1.21.2
  - @zag-js/utils@1.21.2
  - @zag-js/dismissable@1.21.2
  - @zag-js/dom-query@1.21.2
  - @zag-js/focus-trap@1.21.2
  - @zag-js/interact-outside@1.21.2
  - @zag-js/popper@1.21.2

## 1.21.1

### Patch Changes

- [`aecf900`](https://github.com/chakra-ui/zag/commit/aecf9006294ba179e74e6eb755f3be1ac69967bb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Re-expose `WaitOptions`

- Updated dependencies []:
  - @zag-js/anatomy@1.21.1
  - @zag-js/core@1.21.1
  - @zag-js/types@1.21.1
  - @zag-js/utils@1.21.1
  - @zag-js/dismissable@1.21.1
  - @zag-js/dom-query@1.21.1
  - @zag-js/focus-trap@1.21.1
  - @zag-js/interact-outside@1.21.1
  - @zag-js/popper@1.21.1

## 1.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.0
  - @zag-js/core@1.21.0
  - @zag-js/types@1.21.0
  - @zag-js/utils@1.21.0
  - @zag-js/dismissable@1.21.0
  - @zag-js/dom-query@1.21.0
  - @zag-js/focus-trap@1.21.0
  - @zag-js/interact-outside@1.21.0
  - @zag-js/popper@1.21.0

## 1.20.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.20.1
  - @zag-js/core@1.20.1
  - @zag-js/types@1.20.1
  - @zag-js/utils@1.20.1
  - @zag-js/dismissable@1.20.1
  - @zag-js/dom-query@1.20.1
  - @zag-js/focus-trap@1.20.1
  - @zag-js/interact-outside@1.20.1
  - @zag-js/popper@1.20.1

## 1.20.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.20.0
  - @zag-js/core@1.20.0
  - @zag-js/types@1.20.0
  - @zag-js/utils@1.20.0
  - @zag-js/dismissable@1.20.0
  - @zag-js/dom-query@1.20.0
  - @zag-js/focus-trap@1.20.0
  - @zag-js/interact-outside@1.20.0
  - @zag-js/popper@1.20.0

## 1.19.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.19.0
  - @zag-js/core@1.19.0
  - @zag-js/types@1.19.0
  - @zag-js/utils@1.19.0
  - @zag-js/dismissable@1.19.0
  - @zag-js/dom-query@1.19.0
  - @zag-js/focus-trap@1.19.0
  - @zag-js/interact-outside@1.19.0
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
  - @zag-js/utils@1.18.5
  - @zag-js/dismissable@1.18.5
  - @zag-js/dom-query@1.18.5
  - @zag-js/focus-trap@1.18.5
  - @zag-js/interact-outside@1.18.5

## 1.18.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.4
  - @zag-js/core@1.18.4
  - @zag-js/types@1.18.4
  - @zag-js/utils@1.18.4
  - @zag-js/dismissable@1.18.4
  - @zag-js/dom-query@1.18.4
  - @zag-js/focus-trap@1.18.4
  - @zag-js/interact-outside@1.18.4
  - @zag-js/popper@1.18.4

## 1.18.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.3
  - @zag-js/core@1.18.3
  - @zag-js/types@1.18.3
  - @zag-js/utils@1.18.3
  - @zag-js/dismissable@1.18.3
  - @zag-js/dom-query@1.18.3
  - @zag-js/focus-trap@1.18.3
  - @zag-js/interact-outside@1.18.3
  - @zag-js/popper@1.18.3

## 1.18.2

### Patch Changes

- Updated dependencies [[`11843e6`](https://github.com/chakra-ui/zag/commit/11843e6adf62b906006890c8003b38da2850c8ee)]:
  - @zag-js/utils@1.18.2
  - @zag-js/core@1.18.2
  - @zag-js/dismissable@1.18.2
  - @zag-js/interact-outside@1.18.2
  - @zag-js/popper@1.18.2
  - @zag-js/anatomy@1.18.2
  - @zag-js/types@1.18.2
  - @zag-js/dom-query@1.18.2
  - @zag-js/focus-trap@1.18.2

## 1.18.1

### Patch Changes

- [`7143ff7`](https://github.com/chakra-ui/zag/commit/7143ff770e9e6c45de2be4a13e9f2b1c8333e055) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix an issue where the `goto` function in `StepActionMap` doesn't
  work when passing step IDs (string).

- Updated dependencies []:
  - @zag-js/anatomy@1.18.1
  - @zag-js/core@1.18.1
  - @zag-js/types@1.18.1
  - @zag-js/utils@1.18.1
  - @zag-js/dismissable@1.18.1
  - @zag-js/dom-query@1.18.1
  - @zag-js/focus-trap@1.18.1
  - @zag-js/interact-outside@1.18.1
  - @zag-js/popper@1.18.1

## 1.18.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.0
  - @zag-js/core@1.18.0
  - @zag-js/types@1.18.0
  - @zag-js/utils@1.18.0
  - @zag-js/dismissable@1.18.0
  - @zag-js/dom-query@1.18.0
  - @zag-js/focus-trap@1.18.0
  - @zag-js/interact-outside@1.18.0
  - @zag-js/popper@1.18.0

## 1.17.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.4
  - @zag-js/core@1.17.4
  - @zag-js/types@1.17.4
  - @zag-js/utils@1.17.4
  - @zag-js/dismissable@1.17.4
  - @zag-js/dom-query@1.17.4
  - @zag-js/focus-trap@1.17.4
  - @zag-js/interact-outside@1.17.4
  - @zag-js/popper@1.17.4

## 1.17.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.3
  - @zag-js/core@1.17.3
  - @zag-js/types@1.17.3
  - @zag-js/utils@1.17.3
  - @zag-js/dismissable@1.17.3
  - @zag-js/dom-query@1.17.3
  - @zag-js/focus-trap@1.17.3
  - @zag-js/interact-outside@1.17.3
  - @zag-js/popper@1.17.3

## 1.17.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.2
  - @zag-js/core@1.17.2
  - @zag-js/types@1.17.2
  - @zag-js/utils@1.17.2
  - @zag-js/dismissable@1.17.2
  - @zag-js/dom-query@1.17.2
  - @zag-js/focus-trap@1.17.2
  - @zag-js/interact-outside@1.17.2
  - @zag-js/popper@1.17.2

## 1.17.1

### Patch Changes

- Updated dependencies [[`4b6302f`](https://github.com/chakra-ui/zag/commit/4b6302fc9104f1ae8cd89a0f0157884fb775a65a)]:
  - @zag-js/anatomy@1.17.1
  - @zag-js/core@1.17.1
  - @zag-js/types@1.17.1
  - @zag-js/utils@1.17.1
  - @zag-js/dismissable@1.17.1
  - @zag-js/dom-query@1.17.1
  - @zag-js/focus-trap@1.17.1
  - @zag-js/interact-outside@1.17.1
  - @zag-js/popper@1.17.1

## 1.17.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.0
  - @zag-js/core@1.17.0
  - @zag-js/types@1.17.0
  - @zag-js/utils@1.17.0
  - @zag-js/dismissable@1.17.0
  - @zag-js/dom-query@1.17.0
  - @zag-js/focus-trap@1.17.0
  - @zag-js/interact-outside@1.17.0
  - @zag-js/popper@1.17.0

## 1.16.0

### Patch Changes

- Updated dependencies [[`6f6c8f3`](https://github.com/chakra-ui/zag/commit/6f6c8f329d9eb9d9889eff4317c84a4f41d4bfb2)]:
  - @zag-js/types@1.16.0
  - @zag-js/dom-query@1.16.0
  - @zag-js/core@1.16.0
  - @zag-js/dismissable@1.16.0
  - @zag-js/focus-trap@1.16.0
  - @zag-js/interact-outside@1.16.0
  - @zag-js/popper@1.16.0
  - @zag-js/anatomy@1.16.0
  - @zag-js/utils@1.16.0

## 1.15.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.7
  - @zag-js/core@1.15.7
  - @zag-js/types@1.15.7
  - @zag-js/utils@1.15.7
  - @zag-js/dismissable@1.15.7
  - @zag-js/dom-query@1.15.7
  - @zag-js/focus-trap@1.15.7
  - @zag-js/interact-outside@1.15.7
  - @zag-js/popper@1.15.7

## 1.15.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.6
  - @zag-js/core@1.15.6
  - @zag-js/types@1.15.6
  - @zag-js/utils@1.15.6
  - @zag-js/dismissable@1.15.6
  - @zag-js/dom-query@1.15.6
  - @zag-js/focus-trap@1.15.6
  - @zag-js/interact-outside@1.15.6
  - @zag-js/popper@1.15.6

## 1.15.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.5
  - @zag-js/core@1.15.5
  - @zag-js/types@1.15.5
  - @zag-js/utils@1.15.5
  - @zag-js/dismissable@1.15.5
  - @zag-js/dom-query@1.15.5
  - @zag-js/focus-trap@1.15.5
  - @zag-js/interact-outside@1.15.5
  - @zag-js/popper@1.15.5

## 1.15.4

### Patch Changes

- Updated dependencies [[`e5f698d`](https://github.com/chakra-ui/zag/commit/e5f698d082ea8ae7f9f45958c4e319de7c7b6107)]:
  - @zag-js/dom-query@1.15.4
  - @zag-js/core@1.15.4
  - @zag-js/dismissable@1.15.4
  - @zag-js/focus-trap@1.15.4
  - @zag-js/interact-outside@1.15.4
  - @zag-js/popper@1.15.4
  - @zag-js/anatomy@1.15.4
  - @zag-js/types@1.15.4
  - @zag-js/utils@1.15.4

## 1.15.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.3
  - @zag-js/core@1.15.3
  - @zag-js/types@1.15.3
  - @zag-js/utils@1.15.3
  - @zag-js/dismissable@1.15.3
  - @zag-js/dom-query@1.15.3
  - @zag-js/focus-trap@1.15.3
  - @zag-js/interact-outside@1.15.3
  - @zag-js/popper@1.15.3

## 1.15.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.2
  - @zag-js/core@1.15.2
  - @zag-js/types@1.15.2
  - @zag-js/utils@1.15.2
  - @zag-js/dismissable@1.15.2
  - @zag-js/dom-query@1.15.2
  - @zag-js/focus-trap@1.15.2
  - @zag-js/interact-outside@1.15.2
  - @zag-js/popper@1.15.2

## 1.15.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.1
  - @zag-js/core@1.15.1
  - @zag-js/types@1.15.1
  - @zag-js/utils@1.15.1
  - @zag-js/dismissable@1.15.1
  - @zag-js/dom-query@1.15.1
  - @zag-js/focus-trap@1.15.1
  - @zag-js/interact-outside@1.15.1
  - @zag-js/popper@1.15.1

## 1.15.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.0
  - @zag-js/core@1.15.0
  - @zag-js/types@1.15.0
  - @zag-js/utils@1.15.0
  - @zag-js/dismissable@1.15.0
  - @zag-js/dom-query@1.15.0
  - @zag-js/focus-trap@1.15.0
  - @zag-js/interact-outside@1.15.0
  - @zag-js/popper@1.15.0

## 1.14.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.14.0
  - @zag-js/core@1.14.0
  - @zag-js/types@1.14.0
  - @zag-js/utils@1.14.0
  - @zag-js/dismissable@1.14.0
  - @zag-js/dom-query@1.14.0
  - @zag-js/focus-trap@1.14.0
  - @zag-js/interact-outside@1.14.0
  - @zag-js/popper@1.14.0

## 1.13.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.13.1
  - @zag-js/core@1.13.1
  - @zag-js/types@1.13.1
  - @zag-js/utils@1.13.1
  - @zag-js/dismissable@1.13.1
  - @zag-js/dom-query@1.13.1
  - @zag-js/focus-trap@1.13.1
  - @zag-js/interact-outside@1.13.1
  - @zag-js/popper@1.13.1

## 1.13.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.13.0
  - @zag-js/core@1.13.0
  - @zag-js/types@1.13.0
  - @zag-js/utils@1.13.0
  - @zag-js/dismissable@1.13.0
  - @zag-js/dom-query@1.13.0
  - @zag-js/focus-trap@1.13.0
  - @zag-js/interact-outside@1.13.0
  - @zag-js/popper@1.13.0

## 1.12.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.4
  - @zag-js/core@1.12.4
  - @zag-js/types@1.12.4
  - @zag-js/utils@1.12.4
  - @zag-js/dismissable@1.12.4
  - @zag-js/dom-query@1.12.4
  - @zag-js/focus-trap@1.12.4
  - @zag-js/interact-outside@1.12.4
  - @zag-js/popper@1.12.4

## 1.12.3

### Patch Changes

- [`3572061`](https://github.com/chakra-ui/zag/commit/35720612e65bd58b7dd0cbcda0ffbce17d754641) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where calling `api.start(<id>)` with a step id doesn't
  work as expected

- Updated dependencies []:
  - @zag-js/anatomy@1.12.3
  - @zag-js/core@1.12.3
  - @zag-js/types@1.12.3
  - @zag-js/utils@1.12.3
  - @zag-js/dismissable@1.12.3
  - @zag-js/dom-query@1.12.3
  - @zag-js/focus-trap@1.12.3
  - @zag-js/interact-outside@1.12.3
  - @zag-js/popper@1.12.3

## 1.12.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.2
  - @zag-js/core@1.12.2
  - @zag-js/types@1.12.2
  - @zag-js/utils@1.12.2
  - @zag-js/dismissable@1.12.2
  - @zag-js/dom-query@1.12.2
  - @zag-js/focus-trap@1.12.2
  - @zag-js/interact-outside@1.12.2
  - @zag-js/popper@1.12.2

## 1.12.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.1
  - @zag-js/core@1.12.1
  - @zag-js/types@1.12.1
  - @zag-js/utils@1.12.1
  - @zag-js/dismissable@1.12.1
  - @zag-js/dom-query@1.12.1
  - @zag-js/focus-trap@1.12.1
  - @zag-js/interact-outside@1.12.1
  - @zag-js/popper@1.12.1

## 1.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.0
  - @zag-js/core@1.12.0
  - @zag-js/types@1.12.0
  - @zag-js/utils@1.12.0
  - @zag-js/dismissable@1.12.0
  - @zag-js/dom-query@1.12.0
  - @zag-js/focus-trap@1.12.0
  - @zag-js/interact-outside@1.12.0
  - @zag-js/popper@1.12.0

## 1.11.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.11.0
  - @zag-js/core@1.11.0
  - @zag-js/types@1.11.0
  - @zag-js/utils@1.11.0
  - @zag-js/dismissable@1.11.0
  - @zag-js/dom-query@1.11.0
  - @zag-js/focus-trap@1.11.0
  - @zag-js/interact-outside@1.11.0
  - @zag-js/popper@1.11.0

## 1.10.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.10.0
  - @zag-js/core@1.10.0
  - @zag-js/types@1.10.0
  - @zag-js/utils@1.10.0
  - @zag-js/dismissable@1.10.0
  - @zag-js/dom-query@1.10.0
  - @zag-js/focus-trap@1.10.0
  - @zag-js/interact-outside@1.10.0
  - @zag-js/popper@1.10.0

## 1.9.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.3
  - @zag-js/core@1.9.3
  - @zag-js/types@1.9.3
  - @zag-js/utils@1.9.3
  - @zag-js/dismissable@1.9.3
  - @zag-js/dom-query@1.9.3
  - @zag-js/focus-trap@1.9.3
  - @zag-js/interact-outside@1.9.3
  - @zag-js/popper@1.9.3

## 1.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.2
  - @zag-js/core@1.9.2
  - @zag-js/types@1.9.2
  - @zag-js/utils@1.9.2
  - @zag-js/dismissable@1.9.2
  - @zag-js/dom-query@1.9.2
  - @zag-js/focus-trap@1.9.2
  - @zag-js/interact-outside@1.9.2
  - @zag-js/popper@1.9.2

## 1.9.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.1
  - @zag-js/core@1.9.1
  - @zag-js/types@1.9.1
  - @zag-js/utils@1.9.1
  - @zag-js/dismissable@1.9.1
  - @zag-js/dom-query@1.9.1
  - @zag-js/focus-trap@1.9.1
  - @zag-js/interact-outside@1.9.1
  - @zag-js/popper@1.9.1

## 1.9.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.0
  - @zag-js/core@1.9.0
  - @zag-js/types@1.9.0
  - @zag-js/utils@1.9.0
  - @zag-js/dismissable@1.9.0
  - @zag-js/dom-query@1.9.0
  - @zag-js/focus-trap@1.9.0
  - @zag-js/interact-outside@1.9.0
  - @zag-js/popper@1.9.0

## 1.8.2

### Patch Changes

- Updated dependencies [[`25d93b8`](https://github.com/chakra-ui/zag/commit/25d93b8be12e8df26ed04c5d298c66f54910fe85)]:
  - @zag-js/dom-query@1.8.2
  - @zag-js/core@1.8.2
  - @zag-js/dismissable@1.8.2
  - @zag-js/focus-trap@1.8.2
  - @zag-js/interact-outside@1.8.2
  - @zag-js/popper@1.8.2
  - @zag-js/anatomy@1.8.2
  - @zag-js/types@1.8.2
  - @zag-js/utils@1.8.2

## 1.8.1

### Patch Changes

- Updated dependencies [[`c3c1642`](https://github.com/chakra-ui/zag/commit/c3c164296cd643f2fb7c12c0d1fe9c406eba352f)]:
  - @zag-js/dom-query@1.8.1
  - @zag-js/core@1.8.1
  - @zag-js/dismissable@1.8.1
  - @zag-js/focus-trap@1.8.1
  - @zag-js/interact-outside@1.8.1
  - @zag-js/popper@1.8.1
  - @zag-js/anatomy@1.8.1
  - @zag-js/types@1.8.1
  - @zag-js/utils@1.8.1

## 1.8.0

### Patch Changes

- Updated dependencies [[`66f7828`](https://github.com/chakra-ui/zag/commit/66f7828541102fcf4f0fba05bb241e20a5ed45cb),
  [`860a36d`](https://github.com/chakra-ui/zag/commit/860a36df9122aa892138e2439af2398c01e07442)]:
  - @zag-js/core@1.8.0
  - @zag-js/interact-outside@1.8.0
  - @zag-js/dismissable@1.8.0
  - @zag-js/anatomy@1.8.0
  - @zag-js/types@1.8.0
  - @zag-js/utils@1.8.0
  - @zag-js/dom-query@1.8.0
  - @zag-js/focus-trap@1.8.0
  - @zag-js/popper@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.7.0
  - @zag-js/core@1.7.0
  - @zag-js/types@1.7.0
  - @zag-js/utils@1.7.0
  - @zag-js/dismissable@1.7.0
  - @zag-js/dom-query@1.7.0
  - @zag-js/focus-trap@1.7.0
  - @zag-js/interact-outside@1.7.0
  - @zag-js/popper@1.7.0

## 1.6.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.2
  - @zag-js/core@1.6.2
  - @zag-js/types@1.6.2
  - @zag-js/utils@1.6.2
  - @zag-js/dismissable@1.6.2
  - @zag-js/dom-query@1.6.2
  - @zag-js/focus-trap@1.6.2
  - @zag-js/interact-outside@1.6.2
  - @zag-js/popper@1.6.2

## 1.6.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.1
  - @zag-js/core@1.6.1
  - @zag-js/types@1.6.1
  - @zag-js/utils@1.6.1
  - @zag-js/dismissable@1.6.1
  - @zag-js/dom-query@1.6.1
  - @zag-js/focus-trap@1.6.1
  - @zag-js/interact-outside@1.6.1
  - @zag-js/popper@1.6.1

## 1.6.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.0
  - @zag-js/core@1.6.0
  - @zag-js/types@1.6.0
  - @zag-js/utils@1.6.0
  - @zag-js/dismissable@1.6.0
  - @zag-js/dom-query@1.6.0
  - @zag-js/focus-trap@1.6.0
  - @zag-js/interact-outside@1.6.0
  - @zag-js/popper@1.6.0

## 1.5.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.5.0
  - @zag-js/core@1.5.0
  - @zag-js/types@1.5.0
  - @zag-js/utils@1.5.0
  - @zag-js/dismissable@1.5.0
  - @zag-js/dom-query@1.5.0
  - @zag-js/focus-trap@1.5.0
  - @zag-js/interact-outside@1.5.0
  - @zag-js/popper@1.5.0

## 1.4.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.2
  - @zag-js/core@1.4.2
  - @zag-js/types@1.4.2
  - @zag-js/utils@1.4.2
  - @zag-js/dismissable@1.4.2
  - @zag-js/dom-query@1.4.2
  - @zag-js/focus-trap@1.4.2
  - @zag-js/interact-outside@1.4.2
  - @zag-js/popper@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.1
  - @zag-js/core@1.4.1
  - @zag-js/types@1.4.1
  - @zag-js/utils@1.4.1
  - @zag-js/dismissable@1.4.1
  - @zag-js/dom-query@1.4.1
  - @zag-js/focus-trap@1.4.1
  - @zag-js/interact-outside@1.4.1
  - @zag-js/popper@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.0
  - @zag-js/core@1.4.0
  - @zag-js/types@1.4.0
  - @zag-js/utils@1.4.0
  - @zag-js/dismissable@1.4.0
  - @zag-js/dom-query@1.4.0
  - @zag-js/focus-trap@1.4.0
  - @zag-js/interact-outside@1.4.0
  - @zag-js/popper@1.4.0

## 1.3.3

### Patch Changes

- Updated dependencies [[`66ba41b`](https://github.com/chakra-ui/zag/commit/66ba41bb10b232ff08e3cfbfc6cbf2a1c7449e21)]:
  - @zag-js/utils@1.3.3
  - @zag-js/core@1.3.3
  - @zag-js/dismissable@1.3.3
  - @zag-js/interact-outside@1.3.3
  - @zag-js/popper@1.3.3
  - @zag-js/anatomy@1.3.3
  - @zag-js/types@1.3.3
  - @zag-js/dom-query@1.3.3
  - @zag-js/focus-trap@1.3.3

## 1.3.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.3.2
  - @zag-js/core@1.3.2
  - @zag-js/types@1.3.2
  - @zag-js/utils@1.3.2
  - @zag-js/dismissable@1.3.2
  - @zag-js/dom-query@1.3.2
  - @zag-js/focus-trap@1.3.2
  - @zag-js/interact-outside@1.3.2
  - @zag-js/popper@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.3.1
  - @zag-js/core@1.3.1
  - @zag-js/types@1.3.1
  - @zag-js/utils@1.3.1
  - @zag-js/dismissable@1.3.1
  - @zag-js/dom-query@1.3.1
  - @zag-js/focus-trap@1.3.1
  - @zag-js/interact-outside@1.3.1
  - @zag-js/popper@1.3.1

## 1.3.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.3.0
  - @zag-js/core@1.3.0
  - @zag-js/types@1.3.0
  - @zag-js/utils@1.3.0
  - @zag-js/dismissable@1.3.0
  - @zag-js/dom-query@1.3.0
  - @zag-js/focus-trap@1.3.0
  - @zag-js/interact-outside@1.3.0
  - @zag-js/popper@1.3.0

## 1.2.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.2.1
  - @zag-js/core@1.2.1
  - @zag-js/types@1.2.1
  - @zag-js/utils@1.2.1
  - @zag-js/dismissable@1.2.1
  - @zag-js/dom-query@1.2.1
  - @zag-js/focus-trap@1.2.1
  - @zag-js/interact-outside@1.2.1
  - @zag-js/popper@1.2.1

## 1.2.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.2.0
  - @zag-js/core@1.2.0
  - @zag-js/types@1.2.0
  - @zag-js/utils@1.2.0
  - @zag-js/dismissable@1.2.0
  - @zag-js/dom-query@1.2.0
  - @zag-js/focus-trap@1.2.0
  - @zag-js/interact-outside@1.2.0
  - @zag-js/popper@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.1.0
  - @zag-js/core@1.1.0
  - @zag-js/types@1.1.0
  - @zag-js/utils@1.1.0
  - @zag-js/dismissable@1.1.0
  - @zag-js/dom-query@1.1.0
  - @zag-js/focus-trap@1.1.0
  - @zag-js/interact-outside@1.1.0
  - @zag-js/popper@1.1.0

## 1.0.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.0.2
  - @zag-js/core@1.0.2
  - @zag-js/types@1.0.2
  - @zag-js/utils@1.0.2
  - @zag-js/dismissable@1.0.2
  - @zag-js/dom-query@1.0.2
  - @zag-js/focus-trap@1.0.2
  - @zag-js/interact-outside@1.0.2
  - @zag-js/popper@1.0.2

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
  - @zag-js/utils@1.0.1
  - @zag-js/dismissable@1.0.1
  - @zag-js/dom-query@1.0.1
  - @zag-js/focus-trap@1.0.1
  - @zag-js/interact-outside@1.0.1
  - @zag-js/popper@1.0.1

## 1.0.0

### Patch Changes

- Updated dependencies [[`b1caa44`](https://github.com/chakra-ui/zag/commit/b1caa44085e7f1da0ad24fc7b25178081811646c)]:
  - @zag-js/core@1.0.0
  - @zag-js/anatomy@1.0.0
  - @zag-js/types@1.0.0
  - @zag-js/utils@1.0.0
  - @zag-js/dismissable@1.0.0
  - @zag-js/dom-query@1.0.0
  - @zag-js/focus-trap@1.0.0
  - @zag-js/interact-outside@1.0.0
  - @zag-js/popper@1.0.0

## 0.82.2

### Patch Changes

- Updated dependencies [[`7519355`](https://github.com/chakra-ui/zag/commit/7519355cca15c10c90f47c30aaa3e8041b7089e8)]:
  - @zag-js/dismissable@0.82.2
  - @zag-js/anatomy@0.82.2
  - @zag-js/core@0.82.2
  - @zag-js/types@0.82.2
  - @zag-js/utils@0.82.2
  - @zag-js/dom-query@0.82.2
  - @zag-js/focus-trap@0.82.2
  - @zag-js/interact-outside@0.82.2
  - @zag-js/popper@0.82.2

## 0.82.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.82.1
  - @zag-js/core@0.82.1
  - @zag-js/types@0.82.1
  - @zag-js/utils@0.82.1
  - @zag-js/dismissable@0.82.1
  - @zag-js/dom-query@0.82.1
  - @zag-js/focus-trap@0.82.1
  - @zag-js/interact-outside@0.82.1
  - @zag-js/popper@0.82.1

## 0.82.0

### Patch Changes

- [`674ddb0`](https://github.com/chakra-ui/zag/commit/674ddb054afd38f6ac416a2b30cb5c507bc2d4f1) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where dialog tour step doesn't sync its z-index with the
  content.

- Updated dependencies []:
  - @zag-js/anatomy@0.82.0
  - @zag-js/core@0.82.0
  - @zag-js/types@0.82.0
  - @zag-js/utils@0.82.0
  - @zag-js/dismissable@0.82.0
  - @zag-js/dom-query@0.82.0
  - @zag-js/focus-trap@0.82.0
  - @zag-js/interact-outside@0.82.0
  - @zag-js/popper@0.82.0

## 0.81.2

### Patch Changes

- Updated dependencies [[`e9313a3`](https://github.com/chakra-ui/zag/commit/e9313a3663285a05c9ac9ac92f1c09fcb27ac818)]:
  - @zag-js/dom-query@0.81.2
  - @zag-js/dismissable@0.81.2
  - @zag-js/focus-trap@0.81.2
  - @zag-js/interact-outside@0.81.2
  - @zag-js/popper@0.81.2
  - @zag-js/anatomy@0.81.2
  - @zag-js/core@0.81.2
  - @zag-js/types@0.81.2
  - @zag-js/utils@0.81.2

## 0.81.1

### Patch Changes

- [`656b39f`](https://github.com/chakra-ui/zag/commit/656b39f271702ff82cb28542a9c19e4626336b3e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove `zIndex` from your elements in favor of userland control.

- Updated dependencies []:
  - @zag-js/anatomy@0.81.1
  - @zag-js/core@0.81.1
  - @zag-js/types@0.81.1
  - @zag-js/utils@0.81.1
  - @zag-js/dismissable@0.81.1
  - @zag-js/dom-query@0.81.1
  - @zag-js/focus-trap@0.81.1
  - @zag-js/interact-outside@0.81.1
  - @zag-js/popper@0.81.1

## 0.81.0

### Patch Changes

- Updated dependencies [[`792939f`](https://github.com/chakra-ui/zag/commit/792939f9d9eac5a97cc46f1b0ab286666ba1edd8),
  [`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68)]:
  - @zag-js/dom-query@0.81.0
  - @zag-js/interact-outside@0.81.0
  - @zag-js/dismissable@0.81.0
  - @zag-js/types@0.81.0
  - @zag-js/focus-trap@0.81.0
  - @zag-js/popper@0.81.0
  - @zag-js/anatomy@0.81.0
  - @zag-js/core@0.81.0
  - @zag-js/utils@0.81.0

## 0.80.0

### Patch Changes

- Updated dependencies [[`d7617d1`](https://github.com/chakra-ui/zag/commit/d7617d1d95f93b3557eb88ba879737894da42d51)]:
  - @zag-js/dom-query@0.80.0
  - @zag-js/dismissable@0.80.0
  - @zag-js/focus-trap@0.80.0
  - @zag-js/interact-outside@0.80.0
  - @zag-js/popper@0.80.0
  - @zag-js/anatomy@0.80.0
  - @zag-js/core@0.80.0
  - @zag-js/types@0.80.0
  - @zag-js/utils@0.80.0

## 0.79.3

### Patch Changes

- Updated dependencies [[`f73edb3`](https://github.com/chakra-ui/zag/commit/f73edb38edc263e9e162110bdab39110888837fc),
  [`5fa08c5`](https://github.com/chakra-ui/zag/commit/5fa08c5f8894d6b23570fcd9e2c7bc1ca3d50f01)]:
  - @zag-js/interact-outside@0.79.3
  - @zag-js/popper@0.79.3
  - @zag-js/dismissable@0.79.3
  - @zag-js/anatomy@0.79.3
  - @zag-js/core@0.79.3
  - @zag-js/types@0.79.3
  - @zag-js/utils@0.79.3
  - @zag-js/dom-query@0.79.3
  - @zag-js/focus-trap@0.79.3

## 0.79.2

### Patch Changes

- [`56f0ea6`](https://github.com/chakra-ui/zag/commit/56f0ea6f1fe8fee4a432575799a27d1869acf148) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Re-export missing types

- Updated dependencies [[`525e645`](https://github.com/chakra-ui/zag/commit/525e645404f56c10919cc9d36279044dff253a08),
  [`5bfca99`](https://github.com/chakra-ui/zag/commit/5bfca9934030eac6b25dd1fd78db2371a74c3b33)]:
  - @zag-js/interact-outside@0.79.2
  - @zag-js/focus-trap@0.79.2
  - @zag-js/dom-query@0.79.2
  - @zag-js/dismissable@0.79.2
  - @zag-js/popper@0.79.2
  - @zag-js/anatomy@0.79.2
  - @zag-js/core@0.79.2
  - @zag-js/types@0.79.2
  - @zag-js/utils@0.79.2

## 0.79.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.79.1
  - @zag-js/core@0.79.1
  - @zag-js/types@0.79.1
  - @zag-js/utils@0.79.1
  - @zag-js/dismissable@0.79.1
  - @zag-js/dom-query@0.79.1
  - @zag-js/focus-trap@0.79.1
  - @zag-js/interact-outside@0.79.1
  - @zag-js/popper@0.79.1

## 0.79.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.79.0
  - @zag-js/core@0.79.0
  - @zag-js/types@0.79.0
  - @zag-js/utils@0.79.0
  - @zag-js/dismissable@0.79.0
  - @zag-js/dom-query@0.79.0
  - @zag-js/focus-trap@0.79.0
  - @zag-js/interact-outside@0.79.0
  - @zag-js/popper@0.79.0

## 0.78.3

### Patch Changes

- Updated dependencies [[`5584a83`](https://github.com/chakra-ui/zag/commit/5584a833151ee9f2c2ef9c07b6d699addfbca18e)]:
  - @zag-js/core@0.78.3
  - @zag-js/anatomy@0.78.3
  - @zag-js/types@0.78.3
  - @zag-js/utils@0.78.3
  - @zag-js/dismissable@0.78.3
  - @zag-js/dom-query@0.78.3
  - @zag-js/focus-trap@0.78.3
  - @zag-js/interact-outside@0.78.3
  - @zag-js/popper@0.78.3

## 0.78.2

### Patch Changes

- Updated dependencies [[`ce85272`](https://github.com/chakra-ui/zag/commit/ce85272c3d64dd4c7bae911ec4e4b813234850c2)]:
  - @zag-js/dom-query@0.78.2
  - @zag-js/dismissable@0.78.2
  - @zag-js/focus-trap@0.78.2
  - @zag-js/interact-outside@0.78.2
  - @zag-js/popper@0.78.2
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
  - @zag-js/utils@0.78.1
  - @zag-js/dismissable@0.78.1
  - @zag-js/dom-query@0.78.1
  - @zag-js/focus-trap@0.78.1
  - @zag-js/interact-outside@0.78.1
  - @zag-js/popper@0.78.1

## 0.78.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.78.0
  - @zag-js/core@0.78.0
  - @zag-js/types@0.78.0
  - @zag-js/utils@0.78.0
  - @zag-js/dismissable@0.78.0
  - @zag-js/dom-query@0.78.0
  - @zag-js/focus-trap@0.78.0
  - @zag-js/interact-outside@0.78.0
  - @zag-js/popper@0.78.0

## 0.77.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.77.1
  - @zag-js/core@0.77.1
  - @zag-js/types@0.77.1
  - @zag-js/utils@0.77.1
  - @zag-js/dismissable@0.77.1
  - @zag-js/dom-query@0.77.1
  - @zag-js/focus-trap@0.77.1
  - @zag-js/interact-outside@0.77.1
  - @zag-js/popper@0.77.1

## 0.77.0

### Patch Changes

- Updated dependencies [[`a2af4ad`](https://github.com/chakra-ui/zag/commit/a2af4adc6a0d9438e025eadd12eb7eb513131a90)]:
  - @zag-js/dom-query@0.77.0
  - @zag-js/utils@0.77.0
  - @zag-js/dismissable@0.77.0
  - @zag-js/focus-trap@0.77.0
  - @zag-js/interact-outside@0.77.0
  - @zag-js/popper@0.77.0
  - @zag-js/core@0.77.0
  - @zag-js/anatomy@0.77.0
  - @zag-js/types@0.77.0

## 0.76.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.76.0
  - @zag-js/core@0.76.0
  - @zag-js/types@0.76.0
  - @zag-js/utils@0.76.0
  - @zag-js/dismissable@0.76.0
  - @zag-js/dom-query@0.76.0
  - @zag-js/focus-trap@0.76.0
  - @zag-js/interact-outside@0.76.0
  - @zag-js/popper@0.76.0

## 0.75.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.75.0
  - @zag-js/core@0.75.0
  - @zag-js/types@0.75.0
  - @zag-js/utils@0.75.0
  - @zag-js/dismissable@0.75.0
  - @zag-js/dom-query@0.75.0
  - @zag-js/focus-trap@0.75.0
  - @zag-js/interact-outside@0.75.0
  - @zag-js/popper@0.75.0

## 0.74.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.2
  - @zag-js/core@0.74.2
  - @zag-js/types@0.74.2
  - @zag-js/utils@0.74.2
  - @zag-js/dismissable@0.74.2
  - @zag-js/dom-query@0.74.2
  - @zag-js/focus-trap@0.74.2
  - @zag-js/interact-outside@0.74.2
  - @zag-js/popper@0.74.2

## 0.74.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.1
  - @zag-js/core@0.74.1
  - @zag-js/types@0.74.1
  - @zag-js/utils@0.74.1
  - @zag-js/dismissable@0.74.1
  - @zag-js/dom-query@0.74.1
  - @zag-js/focus-trap@0.74.1
  - @zag-js/interact-outside@0.74.1
  - @zag-js/popper@0.74.1

## 0.74.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.0
  - @zag-js/core@0.74.0
  - @zag-js/types@0.74.0
  - @zag-js/utils@0.74.0
  - @zag-js/dismissable@0.74.0
  - @zag-js/dom-query@0.74.0
  - @zag-js/focus-trap@0.74.0
  - @zag-js/interact-outside@0.74.0
  - @zag-js/popper@0.74.0

## 0.73.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.73.1
  - @zag-js/core@0.73.1
  - @zag-js/types@0.73.1
  - @zag-js/utils@0.73.1
  - @zag-js/dismissable@0.73.1
  - @zag-js/dom-query@0.73.1
  - @zag-js/focus-trap@0.73.1
  - @zag-js/interact-outside@0.73.1
  - @zag-js/popper@0.73.1

## 0.73.0

### Patch Changes

- Updated dependencies [[`5854894`](https://github.com/chakra-ui/zag/commit/5854894bfd970b773da25f4793f10d9ffef5b14b)]:
  - @zag-js/interact-outside@0.73.0
  - @zag-js/dismissable@0.73.0
  - @zag-js/anatomy@0.73.0
  - @zag-js/core@0.73.0
  - @zag-js/types@0.73.0
  - @zag-js/utils@0.73.0
  - @zag-js/dom-query@0.73.0
  - @zag-js/focus-trap@0.73.0
  - @zag-js/popper@0.73.0

## 0.72.0

### Minor Changes

- [#1891](https://github.com/chakra-ui/zag/pull/1891)
  [`dce3e3a`](https://github.com/chakra-ui/zag/commit/dce3e3ad3021b91abb504b1c3314739a044a36ed) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Redesign tour to be more robust and support programmatic control
  in wait steps.

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.72.0
  - @zag-js/core@0.72.0
  - @zag-js/types@0.72.0
  - @zag-js/utils@0.72.0
  - @zag-js/dismissable@0.72.0
  - @zag-js/dom-query@0.72.0
  - @zag-js/focus-trap@0.72.0
  - @zag-js/interact-outside@0.72.0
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
  - @zag-js/utils@0.71.0
  - @zag-js/dismissable@0.71.0
  - @zag-js/dom-query@0.71.0
  - @zag-js/popper@0.71.0

## 0.70.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.70.0
  - @zag-js/core@0.70.0
  - @zag-js/types@0.70.0
  - @zag-js/utils@0.70.0
  - @zag-js/dismissable@0.70.0
  - @zag-js/dom-query@0.70.0
  - @zag-js/popper@0.70.0

## 0.69.0

### Patch Changes

- Updated dependencies [[`bf57d7b`](https://github.com/chakra-ui/zag/commit/bf57d7b3933daf9974eaefc443da6f3c37706bb4)]:
  - @zag-js/dom-query@0.69.0
  - @zag-js/dismissable@0.69.0
  - @zag-js/popper@0.69.0
  - @zag-js/anatomy@0.69.0
  - @zag-js/core@0.69.0
  - @zag-js/types@0.69.0
  - @zag-js/utils@0.69.0

## 0.68.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.68.1
  - @zag-js/core@0.68.1
  - @zag-js/types@0.68.1
  - @zag-js/utils@0.68.1
  - @zag-js/dismissable@0.68.1
  - @zag-js/dom-query@0.68.1
  - @zag-js/popper@0.68.1

## 0.68.0

### Patch Changes

- Updated dependencies [[`74d1848`](https://github.com/chakra-ui/zag/commit/74d18489fb64d53539fc62e5cfce7c5906720254)]:
  - @zag-js/popper@0.68.0
  - @zag-js/anatomy@0.68.0
  - @zag-js/core@0.68.0
  - @zag-js/types@0.68.0
  - @zag-js/utils@0.68.0
  - @zag-js/dismissable@0.68.0
  - @zag-js/dom-query@0.68.0

## 0.67.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.67.0
  - @zag-js/core@0.67.0
  - @zag-js/types@0.67.0
  - @zag-js/utils@0.67.0
  - @zag-js/dismissable@0.67.0
  - @zag-js/dom-query@0.67.0
  - @zag-js/popper@0.67.0

## 0.66.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.66.1
  - @zag-js/core@0.66.1
  - @zag-js/types@0.66.1
  - @zag-js/utils@0.66.1
  - @zag-js/dismissable@0.66.1
  - @zag-js/dom-query@0.66.1
  - @zag-js/popper@0.66.1

## 0.66.0

### Patch Changes

- Updated dependencies [[`54094ab`](https://github.com/chakra-ui/zag/commit/54094ab5005301b1f00ce062a7298b2399fa2b31)]:
  - @zag-js/popper@0.66.0
  - @zag-js/dismissable@0.66.0
  - @zag-js/anatomy@0.66.0
  - @zag-js/core@0.66.0
  - @zag-js/types@0.66.0
  - @zag-js/utils@0.66.0
  - @zag-js/dom-query@0.66.0

## 0.65.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.65.1
  - @zag-js/core@0.65.1
  - @zag-js/types@0.65.1
  - @zag-js/utils@0.65.1
  - @zag-js/dismissable@0.65.1
  - @zag-js/dom-query@0.65.1
  - @zag-js/popper@0.65.1

## 0.65.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.65.0
  - @zag-js/core@0.65.0
  - @zag-js/types@0.65.0
  - @zag-js/utils@0.65.0
  - @zag-js/dismissable@0.65.0
  - @zag-js/dom-query@0.65.0
  - @zag-js/popper@0.65.0

## 0.64.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.64.0
  - @zag-js/core@0.64.0
  - @zag-js/types@0.64.0
  - @zag-js/utils@0.64.0
  - @zag-js/dismissable@0.64.0
  - @zag-js/dom-query@0.64.0
  - @zag-js/popper@0.64.0

## 0.63.0

### Patch Changes

- Updated dependencies [[`ca437b9`](https://github.com/chakra-ui/zag/commit/ca437b94b49760742bad69aa57a3d6527219782a)]:
  - @zag-js/dom-query@0.63.0
  - @zag-js/dismissable@0.63.0
  - @zag-js/popper@0.63.0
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
  - @zag-js/utils@0.62.1
  - @zag-js/dismissable@0.62.1
  - @zag-js/dom-query@0.62.1
  - @zag-js/popper@0.62.1

## 0.62.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.62.0
  - @zag-js/core@0.62.0
  - @zag-js/types@0.62.0
  - @zag-js/utils@0.62.0
  - @zag-js/dismissable@0.62.0
  - @zag-js/dom-query@0.62.0
  - @zag-js/popper@0.62.0

## 0.61.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.61.1
  - @zag-js/core@0.61.1
  - @zag-js/types@0.61.1
  - @zag-js/utils@0.61.1
  - @zag-js/dismissable@0.61.1
  - @zag-js/dom-query@0.61.1
  - @zag-js/popper@0.61.1

## 0.61.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.61.0
  - @zag-js/core@0.61.0
  - @zag-js/types@0.61.0
  - @zag-js/utils@0.61.0
  - @zag-js/dismissable@0.61.0
  - @zag-js/dom-query@0.61.0
  - @zag-js/popper@0.61.0

## 0.60.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.60.0
  - @zag-js/anatomy@0.60.0
  - @zag-js/types@0.60.0
  - @zag-js/utils@0.60.0
  - @zag-js/dismissable@0.60.0
  - @zag-js/dom-query@0.60.0
  - @zag-js/popper@0.60.0

## 0.59.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.59.0
  - @zag-js/core@0.59.0
  - @zag-js/types@0.59.0
  - @zag-js/utils@0.59.0
  - @zag-js/dismissable@0.59.0
  - @zag-js/dom-query@0.59.0
  - @zag-js/popper@0.59.0

## 0.58.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.3
  - @zag-js/core@0.58.3
  - @zag-js/types@0.58.3
  - @zag-js/utils@0.58.3
  - @zag-js/dismissable@0.58.3
  - @zag-js/dom-query@0.58.3
  - @zag-js/popper@0.58.3

## 0.58.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.2
  - @zag-js/core@0.58.2
  - @zag-js/types@0.58.2
  - @zag-js/utils@0.58.2
  - @zag-js/dismissable@0.58.2
  - @zag-js/dom-query@0.58.2
  - @zag-js/popper@0.58.2

## 0.58.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.1
  - @zag-js/core@0.58.1
  - @zag-js/types@0.58.1
  - @zag-js/utils@0.58.1
  - @zag-js/dismissable@0.58.1
  - @zag-js/dom-query@0.58.1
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
  - @zag-js/popper@0.58.0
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
  - @zag-js/utils@0.57.0
  - @zag-js/dom-query@0.57.0
  - @zag-js/popper@0.57.0

## 0.56.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.56.1
  - @zag-js/core@0.56.1
  - @zag-js/types@0.56.1
  - @zag-js/utils@0.56.1
  - @zag-js/dismissable@0.56.1
  - @zag-js/dom-query@0.56.1
  - @zag-js/popper@0.56.1

## 0.56.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.56.0
  - @zag-js/core@0.56.0
  - @zag-js/types@0.56.0
  - @zag-js/utils@0.56.0
  - @zag-js/dismissable@0.56.0
  - @zag-js/dom-query@0.56.0
  - @zag-js/popper@0.56.0

## 0.55.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.55.0
  - @zag-js/core@0.55.0
  - @zag-js/types@0.55.0
  - @zag-js/utils@0.55.0
  - @zag-js/dismissable@0.55.0
  - @zag-js/dom-query@0.55.0
  - @zag-js/popper@0.55.0

## 0.54.0

### Patch Changes

- Updated dependencies [[`590c177`](https://github.com/chakra-ui/zag/commit/590c1779f5208fb99114c872175e779508f2f96d)]:
  - @zag-js/core@0.54.0
  - @zag-js/anatomy@0.54.0
  - @zag-js/types@0.54.0
  - @zag-js/utils@0.54.0
  - @zag-js/dismissable@0.54.0
  - @zag-js/dom-query@0.54.0
  - @zag-js/popper@0.54.0

## 0.53.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.53.0
  - @zag-js/core@0.53.0
  - @zag-js/types@0.53.0
  - @zag-js/utils@0.53.0
  - @zag-js/dismissable@0.53.0
  - @zag-js/dom-query@0.53.0
  - @zag-js/popper@0.53.0

## 0.52.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.52.0
  - @zag-js/core@0.52.0
  - @zag-js/types@0.52.0
  - @zag-js/utils@0.52.0
  - @zag-js/dismissable@0.52.0
  - @zag-js/dom-query@0.52.0
  - @zag-js/popper@0.52.0

## 0.51.2

### Patch Changes

- Updated dependencies [[`62eb21b`](https://github.com/chakra-ui/zag/commit/62eb21b60355dd0645936baf4692315134e7488c),
  [`70c2108`](https://github.com/chakra-ui/zag/commit/70c2108928746583687ac50ec51bc701c217ffdc)]:
  - @zag-js/core@0.51.2
  - @zag-js/dom-query@0.51.2
  - @zag-js/dismissable@0.51.2
  - @zag-js/popper@0.51.2
  - @zag-js/anatomy@0.51.2
  - @zag-js/types@0.51.2
  - @zag-js/utils@0.51.2

## 0.51.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.51.1
  - @zag-js/core@0.51.1
  - @zag-js/types@0.51.1
  - @zag-js/utils@0.51.1
  - @zag-js/dismissable@0.51.1
  - @zag-js/dom-query@0.51.1
  - @zag-js/popper@0.51.1

## 0.51.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.51.0
  - @zag-js/core@0.51.0
  - @zag-js/types@0.51.0
  - @zag-js/utils@0.51.0
  - @zag-js/dismissable@0.51.0
  - @zag-js/dom-query@0.51.0
  - @zag-js/popper@0.51.0

## 0.50.0

### Patch Changes

- Updated dependencies [[`6784564`](https://github.com/chakra-ui/zag/commit/678456443f1ae958bb93bee8448e04a4ff2ce238)]:
  - @zag-js/popper@0.50.0
  - @zag-js/anatomy@0.50.0
  - @zag-js/core@0.50.0
  - @zag-js/types@0.50.0
  - @zag-js/utils@0.50.0
  - @zag-js/dismissable@0.50.0
  - @zag-js/dom-query@0.50.0

## 0.49.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.49.0
  - @zag-js/anatomy@0.49.0
  - @zag-js/types@0.49.0
  - @zag-js/utils@0.49.0
  - @zag-js/dismissable@0.49.0
  - @zag-js/dom-query@0.49.0
  - @zag-js/popper@0.49.0

## 0.48.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.48.0
  - @zag-js/core@0.48.0
  - @zag-js/types@0.48.0
  - @zag-js/utils@0.48.0
  - @zag-js/dismissable@0.48.0
  - @zag-js/dom-query@0.48.0
  - @zag-js/popper@0.48.0

## 0.47.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.47.0
  - @zag-js/core@0.47.0
  - @zag-js/types@0.47.0
  - @zag-js/utils@0.47.0
  - @zag-js/dismissable@0.47.0
  - @zag-js/dom-query@0.47.0
  - @zag-js/popper@0.47.0

## 0.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.46.0
  - @zag-js/core@0.46.0
  - @zag-js/types@0.46.0
  - @zag-js/utils@0.46.0
  - @zag-js/dismissable@0.46.0
  - @zag-js/dom-query@0.46.0
  - @zag-js/popper@0.46.0

## 0.45.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.45.0
  - @zag-js/core@0.45.0
  - @zag-js/types@0.45.0
  - @zag-js/utils@0.45.0
  - @zag-js/dismissable@0.45.0
  - @zag-js/dom-query@0.45.0
  - @zag-js/popper@0.45.0

## 0.44.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.44.0
  - @zag-js/core@0.44.0
  - @zag-js/types@0.44.0
  - @zag-js/utils@0.44.0
  - @zag-js/dismissable@0.44.0
  - @zag-js/dom-query@0.44.0
  - @zag-js/popper@0.44.0

## 0.43.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.43.0
  - @zag-js/core@0.43.0
  - @zag-js/types@0.43.0
  - @zag-js/utils@0.43.0
  - @zag-js/dismissable@0.43.0
  - @zag-js/dom-query@0.43.0
  - @zag-js/popper@0.43.0

## 0.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dismissable@0.42.0
  - @zag-js/anatomy@0.42.0
  - @zag-js/core@0.42.0
  - @zag-js/types@0.42.0
  - @zag-js/utils@0.42.0
  - @zag-js/dom-query@0.42.0
  - @zag-js/popper@0.42.0

## 0.41.0

### Patch Changes

- Updated dependencies [[`e47d60d`](https://github.com/chakra-ui/zag/commit/e47d60d2d9357eb24331d12f330d46e2f545f45d)]:
  - @zag-js/dismissable@0.41.0
  - @zag-js/anatomy@0.41.0
  - @zag-js/core@0.41.0
  - @zag-js/types@0.41.0
  - @zag-js/utils@0.41.0
  - @zag-js/dom-query@0.41.0
  - @zag-js/popper@0.41.0

## 0.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.40.0
  - @zag-js/core@0.40.0
  - @zag-js/types@0.40.0
  - @zag-js/utils@0.40.0
  - @zag-js/dismissable@0.40.0
  - @zag-js/dom-query@0.40.0
  - @zag-js/popper@0.40.0

## 0.39.0

### Patch Changes

- Updated dependencies [[`27f9ec0`](https://github.com/chakra-ui/zag/commit/27f9ec0812f19228921158885107ed43d559544a),
  [`565a7e4`](https://github.com/chakra-ui/zag/commit/565a7e46070edb7bb2a39ed9d065dcaee418db83)]:
  - @zag-js/dismissable@0.39.0
  - @zag-js/popper@0.39.0
  - @zag-js/anatomy@0.39.0
  - @zag-js/core@0.39.0
  - @zag-js/types@0.39.0
  - @zag-js/utils@0.39.0
  - @zag-js/dom-query@0.39.0

## 0.38.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.38.1
  - @zag-js/core@0.38.1
  - @zag-js/types@0.38.1
  - @zag-js/utils@0.38.1
  - @zag-js/dismissable@0.38.1
  - @zag-js/dom-query@0.38.1
  - @zag-js/popper@0.38.1

## 0.38.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.38.0
  - @zag-js/core@0.38.0
  - @zag-js/types@0.38.0
  - @zag-js/utils@0.38.0
  - @zag-js/dismissable@0.38.0
  - @zag-js/dom-query@0.38.0
  - @zag-js/popper@0.38.0

## 0.37.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.37.3
  - @zag-js/core@0.37.3
  - @zag-js/types@0.37.3
  - @zag-js/utils@0.37.3
  - @zag-js/dismissable@0.37.3
  - @zag-js/dom-query@0.37.3
  - @zag-js/popper@0.37.3

## 0.37.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.37.2
  - @zag-js/core@0.37.2
  - @zag-js/types@0.37.2
  - @zag-js/utils@0.37.2
  - @zag-js/dismissable@0.37.2
  - @zag-js/dom-query@0.37.2
  - @zag-js/popper@0.37.2

## 0.37.1

### Patch Changes

- [`d9d5263`](https://github.com/chakra-ui/zag/commit/d9d52636fbd3a731a4764b865ac82afd4f163baf) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose `splitProps` function to improve DX of creating custom
  components on top of Zag.js

- Updated dependencies []:
  - @zag-js/anatomy@0.37.1
  - @zag-js/core@0.37.1
  - @zag-js/types@0.37.1
  - @zag-js/utils@0.37.1
  - @zag-js/dismissable@0.37.1
  - @zag-js/dom-query@0.37.1
  - @zag-js/popper@0.37.1

## 0.37.0

### Minor Changes

- [#1253](https://github.com/chakra-ui/zag/pull/1253)
  [`7a957af`](https://github.com/chakra-ui/zag/commit/7a957af150d1577cb4aab70f385ce23277d724d9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Introduce new guided tour component

### Patch Changes

- Updated dependencies [[`2a024fb`](https://github.com/chakra-ui/zag/commit/2a024fbd2e98343218d4d658e91f1d8c751e1a4d)]:
  - @zag-js/types@0.37.0
  - @zag-js/dismissable@0.37.0
  - @zag-js/anatomy@0.37.0
  - @zag-js/core@0.37.0
  - @zag-js/utils@0.37.0
  - @zag-js/dom-query@0.37.0
  - @zag-js/popper@0.37.0
