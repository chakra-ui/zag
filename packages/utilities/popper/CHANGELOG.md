# @zag-js/popper

## 2.0.0-next.10

### Patch Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Let frame and timer helpers, like `raf` and `Timeout`,
  run in a given window instead of the main page.
- Updated dependencies [[`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4),
  [`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929),
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4)]:
  - @zag-js/dom-query@2.0.0-next.10
  - @zag-js/utils@2.0.0-next.10

## 2.0.0-next.9

### Patch Changes

- Updated dependencies [[`0552537`](https://github.com/chakra-ui/zag/commit/0552537809cb2fcba8a880e02bb1c154df01c709),
  [`570be98`](https://github.com/chakra-ui/zag/commit/570be98ad8687dfbe2afb61e9e5885087b5db4cd)]:
  - @zag-js/utils@2.0.0-next.9
  - @zag-js/dom-query@2.0.0-next.9

## 2.0.0-next.8

### Patch Changes

- Updated dependencies [[`1093dd2`](https://github.com/chakra-ui/zag/commit/1093dd2487d3708006c9d02a1317272e8577b7a4),
  [`32608c0`](https://github.com/chakra-ui/zag/commit/32608c023d368a44e910027a0f8f2c29b495d07e),
  [`9b38f34`](https://github.com/chakra-ui/zag/commit/9b38f341dbb0eebed3e140f1f6c2432a132dcb19)]:
  - @zag-js/dom-query@2.0.0-next.8
  - @zag-js/utils@2.0.0-next.8

## 2.0.0-next.7

### Patch Changes

- Updated dependencies [[`738a63e`](https://github.com/chakra-ui/zag/commit/738a63ef18e3675ce0127d67b900e8722a73d184),
  [`abb83bf`](https://github.com/chakra-ui/zag/commit/abb83bfdc29472c9595b392d4700cb26301a7752)]:
  - @zag-js/dom-query@2.0.0-next.7
  - @zag-js/utils@2.0.0-next.7

## 2.0.0-next.6

### Patch Changes

- Updated dependencies [[`35088b6`](https://github.com/chakra-ui/zag/commit/35088b6c8f317d87d201bb4037972c0b51f830e6),
  [`1b22d1d`](https://github.com/chakra-ui/zag/commit/1b22d1d59260481f7475bc54a8528f3ab02e28ca)]:
  - @zag-js/dom-query@2.0.0-next.6
  - @zag-js/utils@2.0.0-next.6

## 2.0.0-next.5

### Minor Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`257839c`](https://github.com/chakra-ui/zag/commit/257839ccc00d23af27a429392f5957da105d599e) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `update` to the cleanup `getPlacement` returns,
  typed as `PlacementSession`, to recompute the position in order with automatic updates.

  - Export `getPlacementDetails`, which reads the side and alignment from a placement.

  - Fix a stale computation, resolving after a newer one or after cleanup, writing its position, arrow and middleware
    styles.

  - Fix a custom `updatePosition` that settles after cleanup reporting `placed: true`.

  - Fix an aligned placement like `bottom-start` shifting off a small or zero-size anchor when there's no arrow element.

  - Fix the arrow keeping the previous side's offset when the placement side changes.

### Patch Changes

- Updated dependencies [[`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6)]:
  - @zag-js/dom-query@2.0.0-next.5
  - @zag-js/utils@2.0.0-next.5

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

### Patch Changes

- Updated dependencies [[`a80b307`](https://github.com/chakra-ui/zag/commit/a80b307d3d81c1b1ee22cd1049343dbc2f877633)]:
  - @zag-js/dom-query@2.0.0-next.4
  - @zag-js/utils@2.0.0-next.4

## 2.0.0-next.3

### Patch Changes

- [#3308](https://github.com/chakra-ui/zag/pull/3308)
  [`5a6c68f`](https://github.com/chakra-ui/zag/commit/5a6c68f390c2535b9da0423597e32e1a5a9eb1de) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Fixed issue where the arrow was left unpositioned when it
  mounted after the popup or was swapped for another element.

  - Added a `getArrowElement` option to `@zag-js/popper` so the arrow is resolved by the machine, and the middleware
    rebuilds when it changes.

- Updated dependencies []:
  - @zag-js/utils@2.0.0-next.3
  - @zag-js/dom-query@2.0.0-next.3

## 2.0.0-next.2

### Minor Changes

- [#3252](https://github.com/chakra-ui/zag/pull/3252)
  [`afdeee4`](https://github.com/chakra-ui/zag/commit/afdeee4f44e8ffc8e05cb4a4e76a770e303086f7) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Add inline positioning for references that wrap across
  lines.

  - Fixed issue where a hover card anchored to a trigger spanning multiple lines was positioned against the box covering
    every line, landing far from the pointer instead of under the line being hovered.
  - Fixed issue where the hover card stayed over the previous trigger when the active trigger changed, showing the new
    trigger's content in the old position.
  - Added `inline` and `getInlineRectCoords` to `@zag-js/popper`, alongside a `positioning.middleware` option for
    supplying extra Floating UI middleware. The middleware is only bundled by machines that import it.

### Patch Changes

- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`06ddeb3`](https://github.com/chakra-ui/zag/commit/06ddeb3a01fb418cdfcb583b5e7e2308cc378b05),
  [`734b5e8`](https://github.com/chakra-ui/zag/commit/734b5e8e43f03402f5c3d0c283a79d4615e4868b),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb)]:
  - @zag-js/dom-query@2.0.0-next.2
  - @zag-js/utils@2.0.0-next.2

## 2.0.0-next.1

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

- Updated dependencies []:
  - @zag-js/utils@2.0.0-next.1
  - @zag-js/dom-query@2.0.0-next.1

## 2.0.0-next.0

## 1.49.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.49.1
  - @zag-js/dom-query@1.49.1

## 1.49.0

### Patch Changes

- Updated dependencies [[`23e2c35`](https://github.com/chakra-ui/zag/commit/23e2c35b773702c0209e09f14db1280286c97826)]:
  - @zag-js/dom-query@1.49.0
  - @zag-js/utils@1.49.0

## 1.48.0

### Patch Changes

- Updated dependencies [[`fbd42d3`](https://github.com/chakra-ui/zag/commit/fbd42d37fd2d0b6f8fe5031451e1dc02615b93eb),
  [`10b5bad`](https://github.com/chakra-ui/zag/commit/10b5bad00ee09c1cdc93dd9c1a7633eb88082690)]:
  - @zag-js/dom-query@1.48.0
  - @zag-js/utils@1.48.0

## 1.47.0

### Patch Changes

- [#3538](https://github.com/chakra-ui/zag/pull/3538)
  [`b8c35b6`](https://github.com/chakra-ui/zag/commit/b8c35b69b03bf094fe99fe2df67abbaa72dabcbb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix floating content flashing at the top-left corner for one
  frame when it first opens.
- Updated dependencies [[`94fbd51`](https://github.com/chakra-ui/zag/commit/94fbd51c20586f78c5df2db4811bb252ba099bf1)]:
  - @zag-js/dom-query@1.47.0
  - @zag-js/utils@1.47.0

## 1.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.46.0
  - @zag-js/dom-query@1.46.0

## 1.45.0

### Patch Changes

- [#3344](https://github.com/chakra-ui/zag/pull/3344)
  [`6688282`](https://github.com/chakra-ui/zag/commit/668828229eb47730be2a9da78956ff3fd01317fb) Thanks
  [@aaron-easygo](https://github.com/aaron-easygo)! - Fix popper-based components ignoring a stylesheet `z-index` set on
  the positioner when the content has no stacking level.
- Updated dependencies [[`cfb5874`](https://github.com/chakra-ui/zag/commit/cfb5874ed6b1b3128f308ba47aa445d13fe5c631),
  [`a125167`](https://github.com/chakra-ui/zag/commit/a1251671fcee3e2d3f61ec7cb661dff7cc8ba51c)]:
  - @zag-js/dom-query@1.45.0
  - @zag-js/utils@1.45.0

## 1.44.0

### Patch Changes

- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`de9aeaa`](https://github.com/chakra-ui/zag/commit/de9aeaaf89ab8a6cc8e693fb068870a6f3d55205)]:
  - @zag-js/dom-query@1.44.0
  - @zag-js/utils@1.44.0

## 1.43.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.43.3
  - @zag-js/utils@1.43.3

## 1.43.2

### Patch Changes

- Updated dependencies [[`3d019ee`](https://github.com/chakra-ui/zag/commit/3d019eede4ddd578be08f4d097e063b50481224f)]:
  - @zag-js/utils@1.43.2
  - @zag-js/dom-query@1.43.2

## 1.43.1

### Patch Changes

- Updated dependencies [[`9a9381d`](https://github.com/chakra-ui/zag/commit/9a9381d2dff80116623cb408a45f6622d04766b6)]:
  - @zag-js/dom-query@1.43.1
  - @zag-js/utils@1.43.1

## 1.43.0

### Patch Changes

- [`5b2117e`](https://github.com/chakra-ui/zag/commit/5b2117e2cc10555768e668cf614b7e3599c87901) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Added an `applyStyles` option to control whether computed
  position styles are written directly to the DOM.

- Updated dependencies [[`0d23ef3`](https://github.com/chakra-ui/zag/commit/0d23ef3b607dc0954de9158db30d18ad236c80d2),
  [`4e06700`](https://github.com/chakra-ui/zag/commit/4e067000907a18d0c77295bf29acf59ff424ca71),
  [`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04)]:
  - @zag-js/dom-query@1.43.0
  - @zag-js/utils@1.43.0

## 1.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.42.0
  - @zag-js/dom-query@1.42.0

## 1.41.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.41.2
  - @zag-js/dom-query@1.41.2

## 1.41.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.41.1
  - @zag-js/dom-query@1.41.1

## 1.41.0

### Patch Changes

- [`0973473`](https://github.com/chakra-ui/zag/commit/09734734e78624f13b1a2d0fcf56c94a3b3ed6a7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `flip`, `shift`, and `hide` middleware ignoring a late-mounted
  `boundary`. The boundary is now re-resolved on every `computePosition` tick, so a function-form
  `boundary: () => element` picks up the element once it mounts.

- [`020d79d`](https://github.com/chakra-ui/zag/commit/020d79d057438ba841c9fe1a88504938c23efe73) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Forward `boundary` into the `size` middleware so available
  width/height match `flip`/`shift`, with per-tick resolution for function boundaries.

- Updated dependencies [[`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`84b9e2b`](https://github.com/chakra-ui/zag/commit/84b9e2bdcbdc4e9404da94f13a663e5ff492be28)]:
  - @zag-js/dom-query@1.41.0
  - @zag-js/utils@1.41.0

## 1.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.40.0
  - @zag-js/dom-query@1.40.0

## 1.39.1

### Patch Changes

- [`44367ff`](https://github.com/chakra-ui/zag/commit/44367ffcf11d76953cae1eb4be5ebbaaf9439b82) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix incorrect positioning when the anchor or floating element
  changes while the popover is still open (e.g. switching between multiple triggers without closing first).
- Updated dependencies []:
  - @zag-js/utils@1.39.1
  - @zag-js/dom-query@1.39.1

## 1.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.39.0
  - @zag-js/dom-query@1.39.0

## 1.38.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.38.2
  - @zag-js/dom-query@1.38.2

## 1.38.1

### Patch Changes

- [`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix step navigation events (`next`, `prev`, `setStep`) firing
  when the tour is inactive, bypassing the `start` flow
  - Fix popper styles not being cleaned up when transitioning from a tooltip step to a dialog/non-tooltip step
  - Rename `cleanupStyles` option to `restoreStyles` in the popper package
- Updated dependencies []:
  - @zag-js/utils@1.38.1
  - @zag-js/dom-query@1.38.1

## 1.38.0

### Patch Changes

- Updated dependencies [[`4a395ad`](https://github.com/chakra-ui/zag/commit/4a395adb51b4ef1516acc7d5b03f78fa5130267c)]:
  - @zag-js/dom-query@1.38.0
  - @zag-js/utils@1.38.0

## 1.37.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.37.0
  - @zag-js/dom-query@1.37.0

## 1.36.0

### Patch Changes

- Updated dependencies [[`7edfd5e`](https://github.com/chakra-ui/zag/commit/7edfd5e6ffa0bddde524c9bd43aa157f3fb76b72)]:
  - @zag-js/dom-query@1.36.0
  - @zag-js/utils@1.36.0

## 1.35.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.35.3
  - @zag-js/dom-query@1.35.3

## 1.35.2

### Patch Changes

- Updated dependencies [[`01840ee`](https://github.com/chakra-ui/zag/commit/01840ee6f9672bedc784a2c434b84e8741e2dc25)]:
  - @zag-js/utils@1.35.2
  - @zag-js/dom-query@1.35.2

## 1.35.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.35.1
  - @zag-js/dom-query@1.35.1

## 1.35.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.35.0
  - @zag-js/dom-query@1.35.0

## 1.34.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.34.1
  - @zag-js/dom-query@1.34.1

## 1.34.0

### Patch Changes

- [`a20094f`](https://github.com/chakra-ui/zag/commit/a20094f6816a8a7899c82f7c866c632bb922b53c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve performance by reducing the number of style recalculations
  when scrolling with heavy content. Add `sizeMiddleware` positioning option to optionally disable the size middleware
  for better scroll performance when not using `sameWidth` or `fitViewport`.
- Updated dependencies []:
  - @zag-js/utils@1.34.0
  - @zag-js/dom-query@1.34.0

## 1.33.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.33.1
  - @zag-js/dom-query@1.33.1

## 1.33.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.33.0
  - @zag-js/dom-query@1.33.0

## 1.32.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.32.0
  - @zag-js/dom-query@1.32.0

## 1.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.31.1
  - @zag-js/dom-query@1.31.1

## 1.31.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.31.0
  - @zag-js/dom-query@1.31.0

## 1.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.30.0
  - @zag-js/dom-query@1.30.0

## 1.29.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.29.1
  - @zag-js/dom-query@1.29.1

## 1.29.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.29.0
  - @zag-js/dom-query@1.29.0

## 1.28.0

### Patch Changes

- Updated dependencies [[`c59e4f5`](https://github.com/chakra-ui/zag/commit/c59e4f5b9bc43de85649d4de95e8bf270c16acab),
  [`c656df8`](https://github.com/chakra-ui/zag/commit/c656df8846733f7b6241d152d76b515a95d6841a)]:
  - @zag-js/dom-query@1.28.0
  - @zag-js/utils@1.28.0

## 1.27.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.27.1
  - @zag-js/dom-query@1.27.1

## 1.27.0

### Patch Changes

- Updated dependencies [[`cf6fb09`](https://github.com/chakra-ui/zag/commit/cf6fb0956aeacc236531ee90de9169a39cdde3a5),
  [`920e727`](https://github.com/chakra-ui/zag/commit/920e727f73940aed3c6d2b886c64200a4a5702d0)]:
  - @zag-js/dom-query@1.27.0
  - @zag-js/utils@1.27.0

## 1.26.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.26.5
  - @zag-js/dom-query@1.26.5

## 1.26.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.26.4
  - @zag-js/dom-query@1.26.4

## 1.26.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.26.3
  - @zag-js/dom-query@1.26.3

## 1.26.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.26.2
  - @zag-js/dom-query@1.26.2

## 1.26.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.26.1
  - @zag-js/dom-query@1.26.1

## 1.26.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.26.0
  - @zag-js/dom-query@1.26.0

## 1.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.25.0
  - @zag-js/dom-query@1.25.0

## 1.24.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.24.2
  - @zag-js/dom-query@1.24.2

## 1.24.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.24.1
  - @zag-js/dom-query@1.24.1

## 1.24.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.24.0
  - @zag-js/dom-query@1.24.0

## 1.23.0

### Patch Changes

- Updated dependencies [[`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a),
  [`47011ad`](https://github.com/chakra-ui/zag/commit/47011add7c99572aaa162846cf01781ea42d35ac),
  [`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a)]:
  - @zag-js/dom-query@1.23.0
  - @zag-js/utils@1.23.0

## 1.22.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.22.1
  - @zag-js/dom-query@1.22.1

## 1.22.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.22.0
  - @zag-js/dom-query@1.22.0

## 1.21.9

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.21.9
  - @zag-js/dom-query@1.21.9

## 1.21.8

### Patch Changes

- Updated dependencies [[`dd1519a`](https://github.com/chakra-ui/zag/commit/dd1519a668f315e2feab7aed51007f3380880229)]:
  - @zag-js/dom-query@1.21.8
  - @zag-js/utils@1.21.8

## 1.21.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.21.7
  - @zag-js/dom-query@1.21.7

## 1.21.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.21.6
  - @zag-js/dom-query@1.21.6

## 1.21.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.21.5
  - @zag-js/dom-query@1.21.5

## 1.21.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.21.4
  - @zag-js/dom-query@1.21.4

## 1.21.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.21.3
  - @zag-js/dom-query@1.21.3

## 1.21.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.21.2
  - @zag-js/dom-query@1.21.2

## 1.21.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.21.1
  - @zag-js/dom-query@1.21.1

## 1.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.21.0
  - @zag-js/dom-query@1.21.0

## 1.20.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.20.1
  - @zag-js/dom-query@1.20.1

## 1.20.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.20.0
  - @zag-js/dom-query@1.20.0

## 1.19.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.19.0
  - @zag-js/dom-query@1.19.0

## 1.18.5

### Patch Changes

- [`218ab81`](https://github.com/chakra-ui/zag/commit/218ab81e6453356a3bbd5e5eb612d9b671f84323) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose floatingElement to the `updatePosition` function

- Updated dependencies []:
  - @zag-js/utils@1.18.5
  - @zag-js/dom-query@1.18.5

## 1.18.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.18.4
  - @zag-js/dom-query@1.18.4

## 1.18.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.18.3
  - @zag-js/dom-query@1.18.3

## 1.18.2

### Patch Changes

- Updated dependencies [[`11843e6`](https://github.com/chakra-ui/zag/commit/11843e6adf62b906006890c8003b38da2850c8ee)]:
  - @zag-js/utils@1.18.2
  - @zag-js/dom-query@1.18.2

## 1.18.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.18.1
  - @zag-js/dom-query@1.18.1

## 1.18.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.18.0
  - @zag-js/dom-query@1.18.0

## 1.17.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.17.4
  - @zag-js/dom-query@1.17.4

## 1.17.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.17.3
  - @zag-js/dom-query@1.17.3

## 1.17.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.17.2
  - @zag-js/dom-query@1.17.2

## 1.17.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.17.1
  - @zag-js/dom-query@1.17.1

## 1.17.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.17.0
  - @zag-js/dom-query@1.17.0

## 1.16.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.16.0
  - @zag-js/utils@1.16.0

## 1.15.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.15.7
  - @zag-js/dom-query@1.15.7

## 1.15.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.15.6
  - @zag-js/dom-query@1.15.6

## 1.15.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.15.5
  - @zag-js/dom-query@1.15.5

## 1.15.4

### Patch Changes

- Updated dependencies [[`e5f698d`](https://github.com/chakra-ui/zag/commit/e5f698d082ea8ae7f9f45958c4e319de7c7b6107)]:
  - @zag-js/dom-query@1.15.4
  - @zag-js/utils@1.15.4

## 1.15.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.15.3
  - @zag-js/dom-query@1.15.3

## 1.15.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.15.2
  - @zag-js/dom-query@1.15.2

## 1.15.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.15.1
  - @zag-js/dom-query@1.15.1

## 1.15.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.15.0
  - @zag-js/dom-query@1.15.0

## 1.14.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.14.0
  - @zag-js/dom-query@1.14.0

## 1.13.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.13.1
  - @zag-js/dom-query@1.13.1

## 1.13.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.13.0
  - @zag-js/dom-query@1.13.0

## 1.12.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.12.4
  - @zag-js/dom-query@1.12.4

## 1.12.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.12.3
  - @zag-js/dom-query@1.12.3

## 1.12.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.12.2
  - @zag-js/dom-query@1.12.2

## 1.12.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.12.1
  - @zag-js/dom-query@1.12.1

## 1.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.12.0
  - @zag-js/dom-query@1.12.0

## 1.11.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.11.0
  - @zag-js/dom-query@1.11.0

## 1.10.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.10.0
  - @zag-js/dom-query@1.10.0

## 1.9.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.9.3
  - @zag-js/dom-query@1.9.3

## 1.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.9.2
  - @zag-js/dom-query@1.9.2

## 1.9.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.9.1
  - @zag-js/dom-query@1.9.1

## 1.9.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.9.0
  - @zag-js/dom-query@1.9.0

## 1.8.2

### Patch Changes

- Updated dependencies [[`25d93b8`](https://github.com/chakra-ui/zag/commit/25d93b8be12e8df26ed04c5d298c66f54910fe85)]:
  - @zag-js/dom-query@1.8.2
  - @zag-js/utils@1.8.2

## 1.8.1

### Patch Changes

- Updated dependencies [[`c3c1642`](https://github.com/chakra-ui/zag/commit/c3c164296cd643f2fb7c12c0d1fe9c406eba352f)]:
  - @zag-js/dom-query@1.8.1
  - @zag-js/utils@1.8.1

## 1.8.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.8.0
  - @zag-js/dom-query@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.7.0
  - @zag-js/dom-query@1.7.0

## 1.6.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.6.2
  - @zag-js/dom-query@1.6.2

## 1.6.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.6.1
  - @zag-js/dom-query@1.6.1

## 1.6.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.6.0
  - @zag-js/dom-query@1.6.0

## 1.5.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.5.0
  - @zag-js/dom-query@1.5.0

## 1.4.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.4.2
  - @zag-js/dom-query@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.4.1
  - @zag-js/dom-query@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.4.0
  - @zag-js/dom-query@1.4.0

## 1.3.3

### Patch Changes

- Updated dependencies [[`66ba41b`](https://github.com/chakra-ui/zag/commit/66ba41bb10b232ff08e3cfbfc6cbf2a1c7449e21)]:
  - @zag-js/utils@1.3.3
  - @zag-js/dom-query@1.3.3

## 1.3.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.3.2
  - @zag-js/dom-query@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.3.1
  - @zag-js/dom-query@1.3.1

## 1.3.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.3.0
  - @zag-js/dom-query@1.3.0

## 1.2.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.2.1
  - @zag-js/dom-query@1.2.1

## 1.2.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.2.0
  - @zag-js/dom-query@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.1.0
  - @zag-js/dom-query@1.1.0

## 1.0.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.0.2
  - @zag-js/dom-query@1.0.2

## 1.0.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.0.1
  - @zag-js/dom-query@1.0.1

## 1.0.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.0.0
  - @zag-js/dom-query@1.0.0

## 0.82.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.82.2
  - @zag-js/dom-query@0.82.2

## 0.82.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.82.1
  - @zag-js/dom-query@0.82.1

## 0.82.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.82.0
  - @zag-js/dom-query@0.82.0

## 0.81.2

### Patch Changes

- Updated dependencies [[`e9313a3`](https://github.com/chakra-ui/zag/commit/e9313a3663285a05c9ac9ac92f1c09fcb27ac818)]:
  - @zag-js/dom-query@0.81.2
  - @zag-js/utils@0.81.2

## 0.81.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.81.1
  - @zag-js/dom-query@0.81.1

## 0.81.0

### Patch Changes

- Updated dependencies [[`792939f`](https://github.com/chakra-ui/zag/commit/792939f9d9eac5a97cc46f1b0ab286666ba1edd8),
  [`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68)]:
  - @zag-js/dom-query@0.81.0
  - @zag-js/utils@0.81.0

## 0.80.0

### Patch Changes

- Updated dependencies [[`d7617d1`](https://github.com/chakra-ui/zag/commit/d7617d1d95f93b3557eb88ba879737894da42d51)]:
  - @zag-js/dom-query@0.80.0
  - @zag-js/utils@0.80.0

## 0.79.3

### Patch Changes

- [`5fa08c5`](https://github.com/chakra-ui/zag/commit/5fa08c5f8894d6b23570fcd9e2c7bc1ca3d50f01) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `positioning.hideWhenDetached` doesn't remove the
  `visibility:hidden` attached to the positioner when reference comes back into view
- Updated dependencies []:
  - @zag-js/utils@0.79.3
  - @zag-js/dom-query@0.79.3

## 0.79.2

### Patch Changes

- Updated dependencies [[`525e645`](https://github.com/chakra-ui/zag/commit/525e645404f56c10919cc9d36279044dff253a08)]:
  - @zag-js/dom-query@0.79.2
  - @zag-js/utils@0.79.2

## 0.79.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.79.1
  - @zag-js/dom-query@0.79.1

## 0.79.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.79.0
  - @zag-js/dom-query@0.79.0

## 0.78.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.78.3
  - @zag-js/dom-query@0.78.3

## 0.78.2

### Patch Changes

- Updated dependencies [[`ce85272`](https://github.com/chakra-ui/zag/commit/ce85272c3d64dd4c7bae911ec4e4b813234850c2)]:
  - @zag-js/dom-query@0.78.2
  - @zag-js/utils@0.78.2

## 0.78.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.78.1
  - @zag-js/dom-query@0.78.1

## 0.78.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.78.0
  - @zag-js/dom-query@0.78.0

## 0.77.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.77.1
  - @zag-js/dom-query@0.77.1

## 0.77.0

### Patch Changes

- Updated dependencies [[`a2af4ad`](https://github.com/chakra-ui/zag/commit/a2af4adc6a0d9438e025eadd12eb7eb513131a90)]:
  - @zag-js/dom-query@0.77.0
  - @zag-js/utils@0.77.0

## 0.76.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.76.0
  - @zag-js/dom-query@0.76.0

## 0.75.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.75.0
  - @zag-js/dom-query@0.75.0

## 0.74.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.74.2
  - @zag-js/dom-query@0.74.2

## 0.74.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.74.1
  - @zag-js/dom-query@0.74.1

## 0.74.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.74.0
  - @zag-js/dom-query@0.74.0

## 0.73.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.73.1
  - @zag-js/dom-query@0.73.1

## 0.73.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.73.0
  - @zag-js/dom-query@0.73.0

## 0.72.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.72.0
  - @zag-js/dom-query@0.72.0

## 0.71.0

### Minor Changes

- [`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - We no longer ship `src` files in the packages.

### Patch Changes

- Updated dependencies [[`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9)]:
  - @zag-js/utils@0.71.0
  - @zag-js/dom-query@0.71.0

## 0.70.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.70.0
  - @zag-js/dom-query@0.70.0

## 0.69.0

### Patch Changes

- Updated dependencies [[`bf57d7b`](https://github.com/chakra-ui/zag/commit/bf57d7b3933daf9974eaefc443da6f3c37706bb4)]:
  - @zag-js/dom-query@0.69.0
  - @zag-js/utils@0.69.0

## 0.68.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.68.1
  - @zag-js/dom-query@0.68.1

## 0.68.0

### Minor Changes

- [`74d1848`](https://github.com/chakra-ui/zag/commit/74d18489fb64d53539fc62e5cfce7c5906720254) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for `hideWhenDetached` positioning option. This can be
  used in the `positioning` options for floating components (select, popover, dialog, etc.)

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.68.0
  - @zag-js/dom-query@0.68.0

## 0.67.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.67.0
  - @zag-js/dom-query@0.67.0

## 0.66.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.66.1
  - @zag-js/dom-query@0.66.1

## 0.66.0

### Minor Changes

- [`54094ab`](https://github.com/chakra-ui/zag/commit/54094ab5005301b1f00ce062a7298b2399fa2b31) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor `boundary` to only support function that returns an
  element.

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.66.0
  - @zag-js/dom-query@0.66.0

## 0.65.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.65.1
  - @zag-js/dom-query@0.65.1

## 0.65.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.65.0
  - @zag-js/dom-query@0.65.0

## 0.64.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.64.0
  - @zag-js/dom-query@0.64.0

## 0.63.0

### Patch Changes

- Updated dependencies [[`ca437b9`](https://github.com/chakra-ui/zag/commit/ca437b94b49760742bad69aa57a3d6527219782a)]:
  - @zag-js/dom-query@0.63.0
  - @zag-js/utils@0.63.0

## 0.62.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.62.1
  - @zag-js/dom-query@0.62.1

## 0.62.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.62.0
  - @zag-js/dom-query@0.62.0

## 0.61.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.61.1
  - @zag-js/dom-query@0.61.1

## 0.61.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.61.0
  - @zag-js/dom-query@0.61.0

## 0.60.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.60.0
  - @zag-js/dom-query@0.60.0

## 0.59.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.59.0
  - @zag-js/dom-query@0.59.0

## 0.58.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.58.3
  - @zag-js/dom-query@0.58.3

## 0.58.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.58.2
  - @zag-js/dom-query@0.58.2

## 0.58.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.58.1
  - @zag-js/dom-query@0.58.1

## 0.58.0

### Patch Changes

- Updated dependencies [[`9216a62`](https://github.com/chakra-ui/zag/commit/9216a625e1be9f7dd169501515297a8214f12b93)]:
  - @zag-js/dom-query@0.58.0
  - @zag-js/utils@0.58.0

## 0.57.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.57.0
  - @zag-js/dom-query@0.57.0

## 0.56.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.56.1
  - @zag-js/dom-query@0.56.1

## 0.56.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.56.0
  - @zag-js/dom-query@0.56.0

## 0.55.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.55.0
  - @zag-js/dom-query@0.55.0

## 0.54.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.54.0
  - @zag-js/dom-query@0.54.0

## 0.53.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.53.0
  - @zag-js/dom-query@0.53.0

## 0.52.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.52.0
  - @zag-js/dom-query@0.52.0

## 0.51.2

### Patch Changes

- Updated dependencies [[`70c2108`](https://github.com/chakra-ui/zag/commit/70c2108928746583687ac50ec51bc701c217ffdc)]:
  - @zag-js/dom-query@0.51.2
  - @zag-js/utils@0.51.2

## 0.51.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.51.1
  - @zag-js/dom-query@0.51.1

## 0.51.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.51.0
  - @zag-js/dom-query@0.51.0

## 0.50.0

### Patch Changes

- [#1489](https://github.com/chakra-ui/zag/pull/1489)
  [`6784564`](https://github.com/chakra-ui/zag/commit/678456443f1ae958bb93bee8448e04a4ff2ce238) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where positioner does not respect the `offset.crossAxis`

- Updated dependencies []:
  - @zag-js/utils@0.50.0
  - @zag-js/dom-query@0.50.0

## 0.49.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.49.0
  - @zag-js/dom-query@0.49.0

## 0.48.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.48.0
  - @zag-js/dom-query@0.48.0

## 0.47.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.47.0
  - @zag-js/dom-query@0.47.0

## 0.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.46.0
  - @zag-js/dom-query@0.46.0

## 0.45.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.45.0
  - @zag-js/dom-query@0.45.0

## 0.44.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.44.0
  - @zag-js/dom-query@0.44.0

## 0.43.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.43.0
  - @zag-js/dom-query@0.43.0

## 0.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.42.0
  - @zag-js/dom-query@0.42.0

## 0.41.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.41.0
  - @zag-js/dom-query@0.41.0

## 0.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.40.0
  - @zag-js/dom-query@0.40.0

## 0.39.0

### Patch Changes

- [`565a7e4`](https://github.com/chakra-ui/zag/commit/565a7e46070edb7bb2a39ed9d065dcaee418db83) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `crossAxis` positioning property doesn't work in
  some cases.

- Updated dependencies []:
  - @zag-js/utils@0.39.0
  - @zag-js/dom-query@0.39.0

## 0.38.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.38.1
  - @zag-js/dom-query@0.38.1

## 0.38.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.38.0
  - @zag-js/dom-query@0.38.0

## 0.37.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.37.3
  - @zag-js/dom-query@0.37.3

## 0.37.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.37.2
  - @zag-js/dom-query@0.37.2

## 0.37.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.37.1
  - @zag-js/dom-query@0.37.1

## 0.37.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.37.0
  - @zag-js/dom-query@0.37.0

## 0.36.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.36.3
  - @zag-js/dom-query@0.36.3

## 0.36.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.36.2
  - @zag-js/dom-query@0.36.2

## 0.36.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.36.1
  - @zag-js/dom-query@0.36.1

## 0.36.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.36.0
  - @zag-js/dom-query@0.36.0

## 0.35.0

### Patch Changes

- [#1213](https://github.com/chakra-ui/zag/pull/1213)
  [`d206b3a`](https://github.com/chakra-ui/zag/commit/d206b3a9df7f375da640e12590939a7994f41b9e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where positioned components don't respond to window
  resizing.

- Updated dependencies []:
  - @zag-js/utils@0.35.0
  - @zag-js/dom-query@0.35.0

## 0.34.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.34.0
  - @zag-js/dom-query@0.34.0
  - @zag-js/element-rect@0.34.0

## 0.33.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.33.2
  - @zag-js/dom-query@0.33.2
  - @zag-js/element-rect@0.33.2

## 0.33.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.33.1
  - @zag-js/dom-query@0.33.1
  - @zag-js/element-rect@0.33.1

## 0.33.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.33.0
  - @zag-js/dom-query@0.33.0
  - @zag-js/element-rect@0.33.0

## 0.32.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.32.1
  - @zag-js/dom-query@0.32.1
  - @zag-js/element-rect@0.32.1

## 0.32.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.32.0
  - @zag-js/dom-query@0.32.0
  - @zag-js/element-rect@0.32.0

## 0.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.31.1
  - @zag-js/dom-query@0.31.1
  - @zag-js/element-rect@0.31.1

## 0.31.0

### Minor Changes

- [`1b636579`](https://github.com/chakra-ui/zag/commit/1b63657923c69350e2f148e3ab9f22bc384af4a4) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add support for `getAnchorRect` to dynamically compute the
  anchor rect used for positioning
  - Add support for a custom `updatePosition` function to dynamically update the position of the popper

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.31.0
  - @zag-js/dom-query@0.31.0
  - @zag-js/element-rect@0.31.0

## 0.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.30.0
  - @zag-js/dom-query@0.30.0
  - @zag-js/element-rect@0.30.0

## 0.29.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.29.0
  - @zag-js/dom-query@0.29.0
  - @zag-js/element-rect@0.29.0

## 0.28.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.28.1
  - @zag-js/dom-query@0.28.1
  - @zag-js/element-rect@0.28.1

## 0.28.0

### Patch Changes

- Updated dependencies [[`e433b3ee`](https://github.com/chakra-ui/zag/commit/e433b3ee5b49a1099b8be2df99a4a5056fc1ecfd)]:
  - @zag-js/utils@0.28.0
  - @zag-js/dom-query@0.28.0
  - @zag-js/element-rect@0.28.0

## 0.27.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.27.1
  - @zag-js/dom-query@0.27.1
  - @zag-js/element-rect@0.27.1

## 0.27.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.27.0
  - @zag-js/dom-query@0.27.0
  - @zag-js/element-rect@0.27.0

## 0.26.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.26.0
  - @zag-js/dom-query@0.26.0
  - @zag-js/element-rect@0.26.0

## 0.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.25.0
  - @zag-js/dom-query@0.25.0
  - @zag-js/element-rect@0.25.0

## 0.24.0

### Minor Changes

- [`51712f4b`](https://github.com/chakra-ui/zag/commit/51712f4b22fe977bc02dabeda0350cdce5772619) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rename `api.setPositioning` to `api.reposition`

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.24.0
  - @zag-js/dom-query@0.24.0
  - @zag-js/element-rect@0.24.0

## 0.23.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.23.0
  - @zag-js/dom-query@0.23.0
  - @zag-js/element-rect@0.23.0

## 0.22.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.22.0
  - @zag-js/dom-query@0.22.0
  - @zag-js/element-rect@0.22.0

## 0.21.0

### Patch Changes

- [`e9d425c4`](https://github.com/chakra-ui/zag/commit/e9d425c427e0b9386680c8e7906f71a8c9a45978) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Sync floating element `zIndex` with the positioner element
  `zIndex`.

- Updated dependencies []:
  - @zag-js/utils@0.21.0
  - @zag-js/dom-query@0.21.0
  - @zag-js/element-rect@0.21.0

## 0.20.0

### Patch Changes

- [`942db6ca`](https://github.com/chakra-ui/zag/commit/942db6caf9f699d6af56929c835b10ae80cfbc85) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove toggle machine

- Updated dependencies [[`942db6ca`](https://github.com/chakra-ui/zag/commit/942db6caf9f699d6af56929c835b10ae80cfbc85)]:
  - @zag-js/utils@0.20.0
  - @zag-js/dom-query@0.20.0
  - @zag-js/element-rect@0.20.0

## 0.19.1

### Patch Changes

- Updated dependencies [[`f5dff3f4`](https://github.com/chakra-ui/zag/commit/f5dff3f4e1a13d5315d3bcfcc1295952b46e4016)]:
  - @zag-js/utils@0.19.1
  - @zag-js/dom-query@0.19.1
  - @zag-js/element-rect@0.19.1

## 0.19.0

### Patch Changes

- [`8845d75a`](https://github.com/chakra-ui/zag/commit/8845d75a72f6d082e1566fe7e65e76e343b60971) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where offset data mutation causes undesired placement in
  each render cycle.

- Updated dependencies []:
  - @zag-js/utils@0.19.0
  - @zag-js/dom-query@0.19.0
  - @zag-js/element-rect@0.19.0

## 0.18.0

### Patch Changes

- Updated dependencies [[`224cbbb0`](https://github.com/chakra-ui/zag/commit/224cbbb02eef713d81acbee627dd9a0ed745c7fa)]:
  - @zag-js/utils@0.18.0
  - @zag-js/dom-query@0.18.0
  - @zag-js/element-rect@0.18.0

## 0.17.0

### Patch Changes

- Updated dependencies [[`db81eaab`](https://github.com/chakra-ui/zag/commit/db81eaab8c8b06d74cf81d46fa145f4b480b7e82)]:
  - @zag-js/dom-query@0.17.0
  - @zag-js/utils@0.17.0
  - @zag-js/element-rect@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.16.0
  - @zag-js/dom-query@0.16.0
  - @zag-js/element-rect@0.16.0

## 0.15.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.15.0
  - @zag-js/dom-query@0.15.0
  - @zag-js/element-rect@0.15.0

## 0.14.0

### Patch Changes

- Updated dependencies [[`7cf380b0`](https://github.com/chakra-ui/zag/commit/7cf380b0d3019507181b79e0fe99e894d9e83030)]:
  - @zag-js/dom-query@0.14.0
  - @zag-js/utils@0.14.0
  - @zag-js/element-rect@0.14.0

## 0.13.0

### Patch Changes

- [`e2cb53c7`](https://github.com/chakra-ui/zag/commit/e2cb53c7c7a9dc2b1d462ad4e85d25f7e718d848) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `sameWidth` doesn't work consistently in Vue.js
  and Solid.js during re-render.

- Updated dependencies []:
  - @zag-js/utils@0.13.0
  - @zag-js/dom-query@0.13.0
  - @zag-js/element-rect@0.13.0

## 0.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.12.0
  - @zag-js/dom-query@0.12.0
  - @zag-js/element-rect@0.12.0

## 0.11.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.11.2
  - @zag-js/dom-query@0.11.2
  - @zag-js/element-rect@0.11.2

## 0.11.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.11.1
  - @zag-js/dom-query@0.11.1
  - @zag-js/element-rect@0.11.1

## 0.11.0

### Patch Changes

- [`4f371874`](https://github.com/chakra-ui/zag/commit/4f3718742dc88a2cd8726bdd889c9bbde94f5bce) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rebuild all packages using tsup

- Updated dependencies [[`4f371874`](https://github.com/chakra-ui/zag/commit/4f3718742dc88a2cd8726bdd889c9bbde94f5bce)]:
  - @zag-js/element-rect@0.11.0
  - @zag-js/dom-query@0.11.0
  - @zag-js/utils@0.11.0

## 0.10.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.10.5
  - @zag-js/dom-query@0.10.5
  - @zag-js/element-rect@0.10.5

## 0.10.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.10.4
  - @zag-js/dom-query@0.10.4
  - @zag-js/element-rect@0.10.4

## 0.10.3

### Patch Changes

- [#695](https://github.com/chakra-ui/zag/pull/695)
  [`6344f8a1`](https://github.com/chakra-ui/zag/commit/6344f8a11aa0f6d5f633431ce47519d74e35b62b) Thanks
  [@malangcat](https://github.com/malangcat)! - fix(popper): offset is ignored from default gutter

- [`c59a8dec`](https://github.com/chakra-ui/zag/commit/c59a8dec15ab57d218823bfe7af6d723972be6c7) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Use vite to build packages

- Updated dependencies [[`c59a8dec`](https://github.com/chakra-ui/zag/commit/c59a8dec15ab57d218823bfe7af6d723972be6c7),
  [`775f11c9`](https://github.com/chakra-ui/zag/commit/775f11c96759197fcbad14b5b8a0fbde095efc55)]:
  - @zag-js/utils@0.10.3
  - @zag-js/dom-query@0.10.3
  - @zag-js/element-rect@0.10.3

## 0.10.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.10.2
  - @zag-js/dom-query@0.10.2
  - @zag-js/element-rect@0.10.2

## 0.10.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.10.1
  - @zag-js/dom-query@0.10.1
  - @zag-js/element-rect@0.10.1

## 0.10.0

### Patch Changes

- Updated dependencies [[`e8ac03ef`](https://github.com/chakra-ui/zag/commit/e8ac03ef4b820773a5875db861735e2aac8f29da)]:
  - @zag-js/dom-query@0.10.0
  - @zag-js/utils@0.10.0
  - @zag-js/element-rect@0.10.0

## 0.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@0.9.2
  - @zag-js/dom-query@0.9.2
  - @zag-js/element-rect@0.9.2

## 0.9.1

### Patch Changes

- [`8469daa1`](https://github.com/chakra-ui/zag/commit/8469daa15fd7f2c0a80869a8715b0342bd3c355f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Force release every package to fix regression

- Updated dependencies [[`8469daa1`](https://github.com/chakra-ui/zag/commit/8469daa15fd7f2c0a80869a8715b0342bd3c355f)]:
  - @zag-js/utils@0.9.1
  - @zag-js/dom-query@0.9.1
  - @zag-js/element-rect@0.9.1

## 0.8.0

### Patch Changes

- [`fb4fb42d`](https://github.com/chakra-ui/zag/commit/fb4fb42d8aacc5844945dd7b1bd27b94c978ca4e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for `defer` option to allow defering the execution of
  a function to the next tick

- Updated dependencies [[`bf136f6e`](https://github.com/chakra-ui/zag/commit/bf136f6ef8c9499bd0fbc4be057d02697e97a010)]:
  - @zag-js/element-rect@0.8.0

## 0.2.7

### Patch Changes

- [`fa2ecc8e`](https://github.com/chakra-ui/zag/commit/fa2ecc8ea235b824f45deda10070c321f896886c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Simplify `getPlacementStyles` logic
  - Fix issue where `autoUpdate` prevented manual positioning updates from working due to rect tracking.
- Updated dependencies [[`30dbeb28`](https://github.com/chakra-ui/zag/commit/30dbeb282f7901c33518097a0e1dd9a857f7efb0),
  [`fa2ecc8e`](https://github.com/chakra-ui/zag/commit/fa2ecc8ea235b824f45deda10070c321f896886c)]:
  - @zag-js/utils@0.3.4
  - @zag-js/element-rect@0.3.0

## 0.2.6

### Patch Changes

- [`fefa5098`](https://github.com/chakra-ui/zag/commit/fefa5098f400ee6b04e5636c8b0b016dca5b2360) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Bump `@floating-ui/dom` dependency

## 0.2.5

### Patch Changes

- Updated dependencies [[`1446d88b`](https://github.com/chakra-ui/zag/commit/1446d88bff3848f2a2ec0a793ee83281cda966e8)]:
  - @zag-js/dom-query@0.1.4

## 0.2.4

### Patch Changes

- [#536](https://github.com/chakra-ui/zag/pull/536)
  [`aabc9aed`](https://github.com/chakra-ui/zag/commit/aabc9aed93ae3f49e2cec8d8b28edd23a337ce99) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor all packages to have proper dependency structure and
  bundle size.

- [`5277f653`](https://github.com/chakra-ui/zag/commit/5277f65311c46e5792f605021d58b3b7e7dc3eaa) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Update dependencies to latest versions

- Updated dependencies [[`aabc9aed`](https://github.com/chakra-ui/zag/commit/aabc9aed93ae3f49e2cec8d8b28edd23a337ce99)]:
  - @zag-js/dom-query@0.1.3

## 0.2.3

### Patch Changes

- [`6957678d`](https://github.com/chakra-ui/zag/commit/6957678d2f00f4d219e791dffed91446e64211e7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Switch to `es2020` to support `import.meta.env`

## 0.2.2

### Patch Changes

- [#462](https://github.com/chakra-ui/zag/pull/462)
  [`f8c47a2b`](https://github.com/chakra-ui/zag/commit/f8c47a2b4442bfadc4d98315a8c1ac4aa4020822) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Update packages to use explicit `exports` field in `package.json`

## 0.2.1

### Patch Changes

- [`9332f1ca`](https://github.com/chakra-ui/zag/commit/9332f1caf5122c16a3edb48e20664b04714d226c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Bump dependencies

## 0.2.0

### Minor Changes

- [#375](https://github.com/chakra-ui/zag/pull/375)
  [`9cb4e9de`](https://github.com/chakra-ui/zag/commit/9cb4e9de28a3c6666860bc068c86be67a3b1a2ca) Thanks
  [@darrylblake](https://github.com/darrylblake)! - Ensures code is transpiled with `es2019` target for environments
  that don't support `es2020` and up, i.e. Cypress.

### Patch Changes

- [`f70dd580`](https://github.com/chakra-ui/zag/commit/f70dd5808ab576d33649e4497e0553c9eef12868) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Allow `boundary` option to support functions for better
  portability with JS frameworks

## 0.1.13

### Patch Changes

- [`52552156`](https://github.com/chakra-ui/zag/commit/52552156ded1b00f873576f52b11d0414f5dfee7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Force new release

## 0.1.12

### Patch Changes

- [#325](https://github.com/chakra-ui/zag/pull/325)
  [`c0cc303e`](https://github.com/chakra-ui/zag/commit/c0cc303e9824ea395c06d9faa699d23e19ef6538) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Switch packages to use ESM and `type=module`

## 0.1.11

### Patch Changes

- [`55e6a55c`](https://github.com/chakra-ui/zag/commit/55e6a55c37a60eea5caa446270cd1f6012d7363d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Bump all packages

## 0.1.10

### Patch Changes

- [#232](https://github.com/chakra-ui/zag/pull/232)
  [`33258f92`](https://github.com/chakra-ui/zag/commit/33258f92e3e1c9943a7507f252b40af2fd085788) Thanks
  [@renovate](https://github.com/apps/renovate)! - Update dependency `@floating-ui/dom` to `v1`

## 0.1.9

### Patch Changes

- [`2a2566b8`](https://github.com/chakra-ui/zag/commit/2a2566b8be1441ae98215bec594e4c996f3b8aaf) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Trigger new version due to changes in build chain

## 0.1.8

### Patch Changes

- Updated dependencies [[`248a6a03`](https://github.com/chakra-ui/zag/commit/248a6a03d88cedb1f24b6b6cb4ac96444595878f),
  [`0288c362`](https://github.com/chakra-ui/zag/commit/0288c36265fedb9aa77f52817d068bc6ad5723ce),
  [`66cb9c99`](https://github.com/chakra-ui/zag/commit/66cb9c998662fd049590d51cfdcd79f03e2f582b)]:
  - @zag-js/dom-utils@0.1.7

## 0.1.7

### Patch Changes

- [`664e61f9`](https://github.com/chakra-ui/zag/commit/664e61f94844f0405b7e646e4a30b8f0f737f21c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Pin dependency versions

- Updated dependencies [[`1abed11b`](https://github.com/chakra-ui/zag/commit/1abed11bda7fc56fd3f77c3b842e89a934ee3253),
  [`ef0c29cf`](https://github.com/chakra-ui/zag/commit/ef0c29cfa874f2fc990872f319affae023bb7cd4),
  [`86155fc0`](https://github.com/chakra-ui/zag/commit/86155fc039cc90fc05c9ce024f8c799e03fde11d),
  [`664e61f9`](https://github.com/chakra-ui/zag/commit/664e61f94844f0405b7e646e4a30b8f0f737f21c),
  [`b91a3a5c`](https://github.com/chakra-ui/zag/commit/b91a3a5cb56f4e25c46fdfcf8ff0fe0a41d75e66)]:
  - @zag-js/dom-utils@0.1.6

## 0.1.6

### Patch Changes

- [#145](https://github.com/chakra-ui/zag/pull/145)
  [`2cc4185f`](https://github.com/chakra-ui/zag/commit/2cc4185f25fffc2d20a2376e5b905ace80aa585a) Thanks
  [@renovate](https://github.com/apps/renovate)! - fix(deps): update dependency @floating-ui/dom to ^0.5.0

- Updated dependencies [[`01a4a520`](https://github.com/chakra-ui/zag/commit/01a4a520abdc2ec88b205acee6d1b25265d5fd3f)]:
  - @zag-js/dom-utils@0.1.5

## 0.1.5

### Patch Changes

- Updated dependencies [[`f0fb09f9`](https://github.com/chakra-ui/zag/commit/f0fb09f9bfa6a7919d078c66cf14930acab6bdfd),
  [`e2f62c7a`](https://github.com/chakra-ui/zag/commit/e2f62c7a30266e7e2c8b1b10b55a22fb979199ed),
  [`ef2872d7`](https://github.com/chakra-ui/zag/commit/ef2872d7b291fa39c6b6293ae12f522d811a2190),
  [`63c1e3a9`](https://github.com/chakra-ui/zag/commit/63c1e3a996832ccf55e9a3cc1015d05b6ba927e2)]:
  - @zag-js/dom-utils@0.1.4
  - @zag-js/utils@0.1.2

## 0.1.4

### Patch Changes

- Updated dependencies [[`eafec246`](https://github.com/chakra-ui/zag/commit/eafec246b5dfb0c9f4cc421974a8bfa651fe81f0)]:
  - @zag-js/dom-utils@0.1.3

## 0.1.3

### Patch Changes

- [#100](https://github.com/chakra-ui/zag/pull/100)
  [`3fe2db54`](https://github.com/chakra-ui/zag/commit/3fe2db5482de26cfa0406e32f9a1c768f56b0002) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Compute transform origin based on arrow position if needed

- Updated dependencies [[`1274891d`](https://github.com/chakra-ui/zag/commit/1274891dc06ea869dd2db78685aab252b7baec91)]:
  - @zag-js/dom-utils@0.1.2

## 0.1.2

### Patch Changes

- [#88](https://github.com/chakra-ui/zag/pull/88)
  [`f19a0f0b`](https://github.com/chakra-ui/zag/commit/f19a0f0b2917525f114d305a8e83196a2fc56003) Thanks
  [@xylophonehero](https://github.com/xylophonehero)! - Improve popper arrow rotation based on placement

## 0.1.1

### Patch Changes

- Updated dependencies [[`c1a1d41`](https://github.com/chakra-ui/zag/commit/c1a1d4121b5add1b0195633261e9f6b1aca0ff2f),
  [`6e175c6`](https://github.com/chakra-ui/zag/commit/6e175c6a69bb70fb78ccdd77a25d83a164298888)]:
  - @zag-js/dom-utils@0.1.1
  - @zag-js/utils@0.1.1

## 0.1.0

### Minor Changes

- [`157aadc`](https://github.com/chakra-ui/zag/commit/157aadc3ac572d2289432efe32ae3f15a2be4ad1) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Initial release

### Patch Changes

- Updated dependencies [[`157aadc`](https://github.com/chakra-ui/zag/commit/157aadc3ac572d2289432efe32ae3f15a2be4ad1)]:
  - @zag-js/utils@0.1.0
  - @zag-js/dom-utils@0.1.0
