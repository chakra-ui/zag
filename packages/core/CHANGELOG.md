# @zag-js/core

## 2.0.0-next.10

### Patch Changes

- Updated dependencies [[`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4),
  [`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929),
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4)]:
  - @zag-js/dom-query@2.0.0-next.10
  - @zag-js/utils@2.0.0-next.10
  - @zag-js/types@2.0.0-next.10

## 2.0.0-next.9

### Patch Changes

- Updated dependencies [[`0552537`](https://github.com/chakra-ui/zag/commit/0552537809cb2fcba8a880e02bb1c154df01c709),
  [`570be98`](https://github.com/chakra-ui/zag/commit/570be98ad8687dfbe2afb61e9e5885087b5db4cd)]:
  - @zag-js/utils@2.0.0-next.9
  - @zag-js/dom-query@2.0.0-next.9
  - @zag-js/types@2.0.0-next.9

## 2.0.0-next.8

### Patch Changes

- Updated dependencies [[`1093dd2`](https://github.com/chakra-ui/zag/commit/1093dd2487d3708006c9d02a1317272e8577b7a4),
  [`9a7177c`](https://github.com/chakra-ui/zag/commit/9a7177cc8d647525ce75573e20be8eb65c9ac715),
  [`32608c0`](https://github.com/chakra-ui/zag/commit/32608c023d368a44e910027a0f8f2c29b495d07e),
  [`9b38f34`](https://github.com/chakra-ui/zag/commit/9b38f341dbb0eebed3e140f1f6c2432a132dcb19)]:
  - @zag-js/dom-query@2.0.0-next.8
  - @zag-js/types@2.0.0-next.8
  - @zag-js/utils@2.0.0-next.8

## 2.0.0-next.7

### Patch Changes

- Updated dependencies [[`738a63e`](https://github.com/chakra-ui/zag/commit/738a63ef18e3675ce0127d67b900e8722a73d184),
  [`abb83bf`](https://github.com/chakra-ui/zag/commit/abb83bfdc29472c9595b392d4700cb26301a7752)]:
  - @zag-js/dom-query@2.0.0-next.7
  - @zag-js/utils@2.0.0-next.7
  - @zag-js/types@2.0.0-next.7

## 2.0.0-next.6

### Patch Changes

- Updated dependencies [[`35088b6`](https://github.com/chakra-ui/zag/commit/35088b6c8f317d87d201bb4037972c0b51f830e6),
  [`1b22d1d`](https://github.com/chakra-ui/zag/commit/1b22d1d59260481f7475bc54a8528f3ab02e28ca)]:
  - @zag-js/dom-query@2.0.0-next.6
  - @zag-js/types@2.0.0-next.6
  - @zag-js/utils@2.0.0-next.6

## 2.0.0-next.5

### Patch Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`d2eea73`](https://github.com/chakra-ui/zag/commit/d2eea73a92378e76e6202d1464610dc47e3419e5) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Return `and`, `or` and `not` from `setup`
  directly, and remove `guards`.

  ```diff
  - const { createMachine, guards } = setup<Schema>()
  - const { and, not } = guards
  + const { createMachine, and, not } = setup<Schema>()
  ```

  - Add `subscribeMachines` to hear every machine on the page, running or starting and stopping, so tools like an agent
    bridge or devtools can read its state, send it events and `subscribe` to its changes.

  - Fix `memo` in a machine's `computed` sharing one cache across all instances of the machine.

- Updated dependencies [[`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6)]:
  - @zag-js/dom-query@2.0.0-next.5
  - @zag-js/types@2.0.0-next.5
  - @zag-js/utils@2.0.0-next.5

## 2.0.0-next.4

### Patch Changes

- Updated dependencies [[`a80b307`](https://github.com/chakra-ui/zag/commit/a80b307d3d81c1b1ee22cd1049343dbc2f877633)]:
  - @zag-js/dom-query@2.0.0-next.4
  - @zag-js/utils@2.0.0-next.4

## 2.0.0-next.3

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

- Updated dependencies [[`94fbd51`](https://github.com/chakra-ui/zag/commit/94fbd51c20586f78c5df2db4811bb252ba099bf1)]:
  - @zag-js/dom-query@1.47.0
  - @zag-js/utils@1.47.0

## 1.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@2.0.0-next.3
  - @zag-js/dom-query@2.0.0-next.3

## 2.0.0-next.2

### Minor Changes

- [#3252](https://github.com/chakra-ui/zag/pull/3252)
  [`6d57458`](https://github.com/chakra-ui/zag/commit/6d57458038a2e05a93a162948c0260d423560f17) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Separate the props you pass to `useMachine` from the
  props the machine sees after defaults are applied.

  - Fixed issue where omitting a required prop type-checked and then failed at runtime with
    `[zag-js] missing required props`. Affects `async-list`, `carousel`, `dnd`, `gridlist`, `listbox`, `pin-input`,
    `select`, `splitter`, `toast` and `toc`, whose required props were reported as optional.
  - Fixed issue where a prop listed as having a default lost `null` from its public type, so props that accept `null`
    rejected it.

  Machine schemas now declare the public props type plus a `defaultPropKey` union naming the props the machine fills in:

  ```ts
  export interface DialogSchema {
    props: DialogProps
    defaultPropKey: PropsWithDefault
  }
  ```

  Schemas that do not declare `defaultPropKey` keep the previous behaviour, so custom machines continue to work
  unchanged.

### Patch Changes

- [#3252](https://github.com/chakra-ui/zag/pull/3252)
  [`734b5e8`](https://github.com/chakra-ui/zag/commit/734b5e8e43f03402f5c3d0c283a79d4615e4868b) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Improved performance of state machine hot paths, and
  fixed an equality bug that could leave derived values stale.

  - Cached state chains and tag lookups per machine config, so nested state transitions and `hasTag` no longer rebuild
    the chain on every call.
  - Made `isEqual` cheaper by comparing arrays in place instead of copying them.
  - Fixed issue where a value that lost a key compared equal to its wider previous value. Removing a key from an object
    now correctly invalidates memoized values and restarts `watchEffect` effects that depend on it.
  - Fixed issue where the date input rebuilt its segments on every render when a `translations` object was passed
    inline.

  `isEqual` now compares functions by reference rather than by source text, and only considers an object's own
  properties. Values that relied on the previous behavior (a function recreated inline, or a property inherited from a
  prototype) now compare as unequal.

- [#3304](https://github.com/chakra-ui/zag/pull/3304)
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `watchEffect(deps, setup)` to effect implementations, so an
  effect can re-run when the props or context it depends on change, without re-entering the state that owns it. It
  mirrors `track` in `watch`, which runs an action rather than an effect.

  ```ts
  effects: {
    trapFocus({ prop, watchEffect }) {
      return watchEffect([() => prop("trapFocus")], () => {
        if (!prop("trapFocus")) return
        return trapFocus(/* ... */)
      })
    },
  }
  ```

  Only the declared effect restarts, sibling effects and entry actions are untouched, and anything outside the call runs
  once. Deps must return a primitive, the same constraint `track` has, so use `context.hash()` for anything else. Unlike
  Vue's similarly named API, they are explicit rather than auto-tracked.

- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`06ddeb3`](https://github.com/chakra-ui/zag/commit/06ddeb3a01fb418cdfcb583b5e7e2308cc378b05),
  [`734b5e8`](https://github.com/chakra-ui/zag/commit/734b5e8e43f03402f5c3d0c283a79d4615e4868b),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb)]:
  - @zag-js/dom-query@2.0.0-next.2
  - @zag-js/utils@2.0.0-next.2

## 2.0.0-next.1

- @zag-js/utils@1.46.0
- @zag-js/dom-query@1.46.0

## 1.45.0

### Patch Changes

- [#3360](https://github.com/chakra-ui/zag/pull/3360)
  [`647e225`](https://github.com/chakra-ui/zag/commit/647e225e087f3646a1dffdb02594ca6a11548641) Thanks
  [@maricastroc](https://github.com/maricastroc)! - Fix `mergeProps` truncating inline style values that contain
  semicolons, including quoted CSS custom properties and data URLs.
- Updated dependencies [[`cfb5874`](https://github.com/chakra-ui/zag/commit/cfb5874ed6b1b3128f308ba47aa445d13fe5c631),
  [`a125167`](https://github.com/chakra-ui/zag/commit/a1251671fcee3e2d3f61ec7cb661dff7cc8ba51c)]:
  - @zag-js/dom-query@1.45.0
  - @zag-js/utils@1.45.0

## 1.44.0

### Patch Changes

- [`06be915`](https://github.com/chakra-ui/zag/commit/06be9152837570cfed4037985fb285e30ffef2c5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `api.setOpen` ignoring a second call made in the same tick.
  `setOpen(true)` immediately followed by `setOpen(false)` left the component open instead of closed, and only worked if
  you awaited a microtask between the two calls.

  The last call in a tick now wins, and calling `setOpen` repeatedly with the same value still invokes `onOpenChange`
  once. Drawer's `api.setSnapPoint` had the same problem and behaves the same way now.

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

- [`c42b1d9`](https://github.com/chakra-ui/zag/commit/c42b1d99f22207f9d1958b58a073e79025a0ca21) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `getExitEnterStates()` throwing during state transitions in
  browsers without `Array.prototype.at()`, such as Safari below 15.4.
- Updated dependencies [[`9a9381d`](https://github.com/chakra-ui/zag/commit/9a9381d2dff80116623cb408a45f6622d04766b6)]:
  - @zag-js/dom-query@1.43.1
  - @zag-js/utils@1.43.1

## 1.43.0

### Patch Changes

- [`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Compose `data-ownedby` values when merging props, match owners as
  tokens in DOM queries, and expose `isOwnedBy` for membership checks.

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

- [#3127](https://github.com/chakra-ui/zag/pull/3127)
  [`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f) Thanks
  [@mbeckem](https://github.com/mbeckem)! - Change return type of Scope.getRootNode() from Node to Element to support
  querySelector / querySelectorAll.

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
  [@segunadebayo](https://github.com/segunadebayo)! - Validate compound states at machine creation: throw if a state has
  child states but no `initial`, or if `initial` references a nonexistent child.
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

- [`2ab725f`](https://github.com/chakra-ui/zag/commit/2ab725f6cb4631dc8d790a3da53f8fb7713e7ec1) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for XState-style `#id` transition targets.

  `#...` targets now resolve by state node `id`, making cross-level transitions explicit.

- Updated dependencies []:
  - @zag-js/utils@1.35.1
  - @zag-js/dom-query@1.35.1

## 1.35.0

### Patch Changes

- [#2985](https://github.com/chakra-ui/zag/pull/2985)
  [`b0149ce`](https://github.com/chakra-ui/zag/commit/b0149cea73d2d975d0920d1a69561b6a85c9baa0) Thanks
  [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Add comprehensive nested state support and
  coverage. Document hierarchical states in core README, ensure effects/entry/exit ordering for nested transitions, and
  add deep nesting smoke tests across adapters.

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

- [`ab0d4f7`](https://github.com/chakra-ui/zag/commit/ab0d4f73d6ca0571cb09ebad5bf724fe81e94ef8) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `mergeProps` throws when `props` is undefined or
  null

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

- [`50391e1`](https://github.com/chakra-ui/zag/commit/50391e11eb7f9af1f23f44661a8bc522c591175c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `mergeProps` strips symbols after merging.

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

- [`66f7828`](https://github.com/chakra-ui/zag/commit/66f7828541102fcf4f0fba05bb241e20a5ed45cb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - [Internal] Support `ref` and `cleanup` on bindable function to
  help create using state compositions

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

### Major Changes

- [#2233](https://github.com/chakra-ui/zag/pull/2233)
  [`b1caa44`](https://github.com/chakra-ui/zag/commit/b1caa44085e7f1da0ad24fc7b25178081811646c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - **Core**: Rewrite machines for increased performance and initial
  mount time. The results show roughly 1.5x - 4x performance improvements across components.
  - **[Breaking] Toast**
    - Require the creation of a toast store using `createStore`
    - Solid.js: Require the usage of `<Key>` component to render toasts

### Patch Changes

- Updated dependencies []:
  - @zag-js/utils@1.0.0
  - @zag-js/dom-query@1.0.0

## 0.82.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.82.2
  - @zag-js/utils@0.82.2

## 0.82.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.82.1
  - @zag-js/utils@0.82.1

## 0.82.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.82.0
  - @zag-js/utils@0.82.0

## 0.81.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.81.2
  - @zag-js/utils@0.81.2

## 0.81.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.81.1
  - @zag-js/utils@0.81.1

## 0.81.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.81.0
  - @zag-js/utils@0.81.0

## 0.80.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.80.0
  - @zag-js/utils@0.80.0

## 0.79.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.79.3
  - @zag-js/utils@0.79.3

## 0.79.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.79.2
  - @zag-js/utils@0.79.2

## 0.79.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.79.1
  - @zag-js/utils@0.79.1

## 0.79.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.79.0
  - @zag-js/utils@0.79.0

## 0.78.3

### Patch Changes

- [`5584a83`](https://github.com/chakra-ui/zag/commit/5584a833151ee9f2c2ef9c07b6d699addfbca18e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue where react elements could not be passed to tree view.
  In general, we've improved the entire machine to better support complex objects like react and vue elements.
  - Remove support for promises in store and snapshot. Prefer to use framework-specific hooks to manage async
    operations.

- Updated dependencies [[`5584a83`](https://github.com/chakra-ui/zag/commit/5584a833151ee9f2c2ef9c07b6d699addfbca18e)]:
  - @zag-js/store@0.78.3
  - @zag-js/utils@0.78.3

## 0.78.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.78.2
  - @zag-js/utils@0.78.2

## 0.78.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.78.1
  - @zag-js/utils@0.78.1

## 0.78.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.78.0
  - @zag-js/utils@0.78.0

## 0.77.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.77.1
  - @zag-js/utils@0.77.1

## 0.77.0

### Patch Changes

- Updated dependencies [[`a2af4ad`](https://github.com/chakra-ui/zag/commit/a2af4adc6a0d9438e025eadd12eb7eb513131a90)]:
  - @zag-js/utils@0.77.0
  - @zag-js/store@0.77.0

## 0.76.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.76.0
  - @zag-js/utils@0.76.0

## 0.75.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.75.0
  - @zag-js/utils@0.75.0

## 0.74.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.74.2
  - @zag-js/utils@0.74.2

## 0.74.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.74.1
  - @zag-js/utils@0.74.1

## 0.74.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.74.0
  - @zag-js/utils@0.74.0

## 0.73.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.73.1
  - @zag-js/utils@0.73.1

## 0.73.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.73.0
  - @zag-js/utils@0.73.0

## 0.72.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.72.0
  - @zag-js/utils@0.72.0

## 0.71.0

### Minor Changes

- [`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - We no longer ship `src` files in the packages.

### Patch Changes

- Updated dependencies [[`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9)]:
  - @zag-js/store@0.71.0
  - @zag-js/utils@0.71.0

## 0.70.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.70.0

## 0.69.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.69.0

## 0.68.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.68.1

## 0.68.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.68.0

## 0.67.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.67.0

## 0.66.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.66.1

## 0.66.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.66.0

## 0.65.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.65.1

## 0.65.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.65.0

## 0.64.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.64.0

## 0.63.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.63.0

## 0.62.1

### Patch Changes

- [`5644790`](https://github.com/chakra-ui/zag/commit/564479081d37cd06bc38043fccf9c229379a1531) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - React: Fix regression with `useMachine` where HMR could lead to
  `Maximum call stack exceeded`

- Updated dependencies []:
  - @zag-js/store@0.62.1

## 0.62.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.62.0

## 0.61.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.61.1

## 0.61.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.61.0

## 0.60.0

### Patch Changes

- Updated dependencies [[`49bf73b`](https://github.com/chakra-ui/zag/commit/49bf73b7119bdd5dfd40d33119c3543626e201f0)]:
  - @zag-js/store@0.60.0

## 0.59.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.59.0

## 0.58.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.58.3

## 0.58.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.58.2

## 0.58.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.58.1

## 0.58.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.58.0

## 0.57.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.57.0

## 0.56.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.56.1

## 0.56.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.56.0

## 0.55.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.55.0

## 0.54.0

### Minor Changes

- [#1545](https://github.com/chakra-ui/zag/pull/1545)
  [`590c177`](https://github.com/chakra-ui/zag/commit/590c1779f5208fb99114c872175e779508f2f96d) Thanks
  [@anubra266](https://github.com/anubra266)! - Update all machines to use prop getters.
  - Improves render performance due to the lazy evaluation of prop getters
  - Helps reduce breaking changes in the future

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.54.0

## 0.53.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.53.0

## 0.52.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.52.0

## 0.51.2

### Patch Changes

- [#1514](https://github.com/chakra-ui/zag/pull/1514)
  [`62eb21b`](https://github.com/chakra-ui/zag/commit/62eb21b60355dd0645936baf4692315134e7488c) Thanks
  [@anubra266](https://github.com/anubra266)! - Fix events merging in `mergeProps` utility

- Updated dependencies []:
  - @zag-js/store@0.51.2

## 0.51.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.51.1

## 0.51.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.51.0

## 0.50.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.50.0

## 0.49.0

### Patch Changes

- Updated dependencies [[`c8aeca4`](https://github.com/chakra-ui/zag/commit/c8aeca475b078806c2765659668d843037746ba6)]:
  - @zag-js/store@0.49.0

## 0.48.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.48.0

## 0.47.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.47.0

## 0.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.46.0

## 0.45.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.45.0

## 0.44.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.44.0

## 0.43.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.43.0

## 0.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.42.0

## 0.41.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.41.0

## 0.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.40.0

## 0.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.39.0

## 0.38.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.38.1

## 0.38.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.38.0

## 0.37.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.37.3

## 0.37.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.37.2

## 0.37.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.37.1

## 0.37.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.37.0

## 0.36.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.36.3

## 0.36.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.36.2

## 0.36.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.36.1

## 0.36.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.36.0

## 0.35.0

### Patch Changes

- [#1203](https://github.com/chakra-ui/zag/pull/1203)
  [`0216161`](https://github.com/chakra-ui/zag/commit/0216161fd3d429409abc96941d33a0c333ef8d36) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve runtime performance when using watchers by subscribing to
  context once.

- Updated dependencies [[`0216161`](https://github.com/chakra-ui/zag/commit/0216161fd3d429409abc96941d33a0c333ef8d36)]:
  - @zag-js/store@0.35.0

## 0.34.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.34.0

## 0.33.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.33.2

## 0.33.1

### Patch Changes

- Updated dependencies [[`80af758`](https://github.com/chakra-ui/zag/commit/80af758900606b43afc5b1e23edbf043a5e085ae)]:
  - @zag-js/store@0.33.1

## 0.33.0

### Patch Changes

- [#1144](https://github.com/chakra-ui/zag/pull/1144)
  [`7872cdf`](https://github.com/chakra-ui/zag/commit/7872cdf8aeb28b9a30cd4a016bd12e5366054511) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve runtime performance by only creating a machine instance
  once, and updating the context with `setContext(...)` instead of `withContext(...)`.
- Updated dependencies []:
  - @zag-js/store@0.33.0

## 0.32.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.32.1

## 0.32.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.32.0

## 0.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.31.1

## 0.31.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.31.0

## 0.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.30.0

## 0.29.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.29.0

## 0.28.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.28.1

## 0.28.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.28.0

## 0.27.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.27.1

## 0.27.0

### Patch Changes

- [#967](https://github.com/chakra-ui/zag/pull/967)
  [`152b0a78`](https://github.com/chakra-ui/zag/commit/152b0a78b6ba18442f38164ce90789bc243f6e00) Thanks
  [@sholzmayer](https://github.com/sholzmayer)! - Fix issue where mergeProps throws when className str is undefined

- Updated dependencies []:
  - @zag-js/store@0.27.0

## 0.26.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.26.0

## 0.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.25.0

## 0.24.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.24.0

## 0.23.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.23.0

## 0.22.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.22.0

## 0.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.21.0

## 0.20.0

### Patch Changes

- [`942db6ca`](https://github.com/chakra-ui/zag/commit/942db6caf9f699d6af56929c835b10ae80cfbc85) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove toggle machine

- Updated dependencies [[`942db6ca`](https://github.com/chakra-ui/zag/commit/942db6caf9f699d6af56929c835b10ae80cfbc85)]:
  - @zag-js/store@0.20.0

## 0.19.1

### Patch Changes

- [`3f0b6a19`](https://github.com/chakra-ui/zag/commit/3f0b6a19dcf9779846efb2bc093235299301bbdb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - **Internal**: Add support for stopping an activity on demand

- Updated dependencies []:
  - @zag-js/store@0.19.1

## 0.19.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.19.0

## 0.18.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.18.0

## 0.17.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.16.0

## 0.15.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.15.0

## 0.14.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.14.0

## 0.13.0

### Minor Changes

- [`4a2d8b77`](https://github.com/chakra-ui/zag/commit/4a2d8b77d1e71ad6b6c10134bc4186db6e6c0414) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for transforming context before settings it in the
  machine's context. This is useful when some values need to passed to `ref` function

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.13.0

## 0.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.12.0

## 0.11.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.11.2

## 0.11.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.11.1

## 0.11.0

### Patch Changes

- [`4f371874`](https://github.com/chakra-ui/zag/commit/4f3718742dc88a2cd8726bdd889c9bbde94f5bce) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rebuild all packages using tsup

- Updated dependencies [[`4f371874`](https://github.com/chakra-ui/zag/commit/4f3718742dc88a2cd8726bdd889c9bbde94f5bce)]:
  - @zag-js/store@0.11.0

## 0.10.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.10.5

## 0.10.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.10.4

## 0.10.3

### Patch Changes

- [`c59a8dec`](https://github.com/chakra-ui/zag/commit/c59a8dec15ab57d218823bfe7af6d723972be6c7) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Use vite to build packages

- Updated dependencies [[`c59a8dec`](https://github.com/chakra-ui/zag/commit/c59a8dec15ab57d218823bfe7af6d723972be6c7)]:
  - @zag-js/store@0.10.3

## 0.10.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.10.2

## 0.10.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.10.1

## 0.10.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.10.0

## 0.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/store@0.9.2

## 0.9.1

### Patch Changes

- [`8469daa1`](https://github.com/chakra-ui/zag/commit/8469daa15fd7f2c0a80869a8715b0342bd3c355f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Force release every package to fix regression

- Updated dependencies [[`8469daa1`](https://github.com/chakra-ui/zag/commit/8469daa15fd7f2c0a80869a8715b0342bd3c355f)]:
  - @zag-js/store@0.9.1

## 0.7.0

### Patch Changes

- [`413cdf18`](https://github.com/chakra-ui/zag/commit/413cdf180f718469c9c8b879a43aa4501d1ae59c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor regex for `mergeProps`

## 0.5.0

### Patch Changes

- [`ec07ff35`](https://github.com/chakra-ui/zag/commit/ec07ff3590916ebcb4450b64207370ee2af9d3d1) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Widen `watch` type to support `choose` helper
  - Add `initialContext` and `initialState` to `meta` options

## 0.2.12

### Patch Changes

- [`30dbeb28`](https://github.com/chakra-ui/zag/commit/30dbeb282f7901c33518097a0e1dd9a857f7efb0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `machine.getState` returned a snapshot that is
  incompatible with Solid.js

## 0.2.11

### Patch Changes

- [#565](https://github.com/chakra-ui/zag/pull/565)
  [`1e10b1f4`](https://github.com/chakra-ui/zag/commit/1e10b1f40016f5c9bdf0924a3470b9383c0dbce2) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Revert support for watching `*`

## 0.2.10

### Patch Changes

- Updated dependencies [[`5277f653`](https://github.com/chakra-ui/zag/commit/5277f65311c46e5792f605021d58b3b7e7dc3eaa)]:
  - @zag-js/store@0.2.8

## 0.2.9

### Patch Changes

- [`df27f257`](https://github.com/chakra-ui/zag/commit/df27f257f53d194013b528342d3d9aef994d0d5c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where react is always required due to direct dependency
  on `valtio`

- Updated dependencies [[`df27f257`](https://github.com/chakra-ui/zag/commit/df27f257f53d194013b528342d3d9aef994d0d5c)]:
  - @zag-js/store@0.2.7

## 0.2.8

### Patch Changes

- Updated dependencies [[`28dd7680`](https://github.com/chakra-ui/zag/commit/28dd768067f153e1f142154c8a8ce9bbde3746e2)]:
  - @zag-js/store@0.2.6

## 0.2.7

### Patch Changes

- [`f7bb988a`](https://github.com/chakra-ui/zag/commit/f7bb988aaeda6c6caebe95823f4cd44baa0d5e78) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix SSR issue with initial state

- [`6957678d`](https://github.com/chakra-ui/zag/commit/6957678d2f00f4d219e791dffed91446e64211e7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Switch to `es2020` to support `import.meta.env`

- Updated dependencies [[`6957678d`](https://github.com/chakra-ui/zag/commit/6957678d2f00f4d219e791dffed91446e64211e7)]:
  - @zag-js/store@0.2.5

## 0.2.6

### Patch Changes

- [#490](https://github.com/chakra-ui/zag/pull/490)
  [`80de0b7c`](https://github.com/chakra-ui/zag/commit/80de0b7c7f888a254a3e1fec2da5338e235bc699) Thanks
  [@renovate](https://github.com/apps/renovate)! - Update dependency klona to v2.0.6

- Updated dependencies [[`88ccbbed`](https://github.com/chakra-ui/zag/commit/88ccbbed937acf10d4338e2c6d7f1e6b9eb538c8)]:
  - @zag-js/store@0.2.4

## 0.2.5

### Patch Changes

- [`c7e85e20`](https://github.com/chakra-ui/zag/commit/c7e85e20d4d08b56852768becf2fc5f7f4275dcc) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Added support for watching all context properties via the `*` key.

- Updated dependencies [[`6e6f0f4d`](https://github.com/chakra-ui/zag/commit/6e6f0f4d757b63b045af15639e7ae101c25514da)]:
  - @zag-js/store@0.2.3

## 0.2.4

### Patch Changes

- [`4c98f016`](https://github.com/chakra-ui/zag/commit/4c98f016ae3d48b1b74f4dc8c302ef9a1c664260) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for custom equality function for `watch` property
  keys.

  > This is done via the `compareFns` option.

  This is useful for comparing complex objects or dates, to avoid unnecessary context updates.

  ```js
  const machine = createMachine(
    {
      context: {
        date: new Date(),
      },
      watch: {
        date: ["invokeOnDateChange"],
      },
    },
    {
      compareFns: {
        date: (a, b) => a.getTime() === b.getTime(),
      },
    },
  )
  ```

- [#462](https://github.com/chakra-ui/zag/pull/462)
  [`f8c47a2b`](https://github.com/chakra-ui/zag/commit/f8c47a2b4442bfadc4d98315a8c1ac4aa4020822) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Update packages to use explicit `exports` field in `package.json`

- Updated dependencies [[`f8c47a2b`](https://github.com/chakra-ui/zag/commit/f8c47a2b4442bfadc4d98315a8c1ac4aa4020822)]:
  - @zag-js/store@0.2.2

## 0.2.3

### Patch Changes

- [`9d936614`](https://github.com/chakra-ui/zag/commit/9d93661439f10a550c154e9f290905d32e8f509b) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix typescript errors

- Updated dependencies [[`9d936614`](https://github.com/chakra-ui/zag/commit/9d93661439f10a550c154e9f290905d32e8f509b)]:
  - @zag-js/store@0.2.1

## 0.2.2

### Patch Changes

- [`44feef0b`](https://github.com/chakra-ui/zag/commit/44feef0bdf312e27d6faf1aa8ab0ecff0281108c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Provide deep merge utility for nested context values

- [`810e7d85`](https://github.com/chakra-ui/zag/commit/810e7d85274a26e0fe76dbdb2829fd7ab7f982a6) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix types for computed property

- [#390](https://github.com/chakra-ui/zag/pull/390)
  [`e328b306`](https://github.com/chakra-ui/zag/commit/e328b306bf06d151fff4907a7e8e1160f07af855) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove support for internal `hookSync` property.

## 0.2.1

### Patch Changes

- [#384](https://github.com/chakra-ui/zag/pull/384)
  [`4aa6955f`](https://github.com/chakra-ui/zag/commit/4aa6955fab7ff6fee8545dcf491576640c69c64e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve support for updating the internal machine options.

  Fix react controlled context.

## 0.2.0

### Minor Changes

- [#375](https://github.com/chakra-ui/zag/pull/375)
  [`9cb4e9de`](https://github.com/chakra-ui/zag/commit/9cb4e9de28a3c6666860bc068c86be67a3b1a2ca) Thanks
  [@darrylblake](https://github.com/darrylblake)! - Ensures code is transpiled with `es2019` target for environments
  that don't support `es2020` and up, i.e. Cypress.

### Patch Changes

- Updated dependencies [[`9cb4e9de`](https://github.com/chakra-ui/zag/commit/9cb4e9de28a3c6666860bc068c86be67a3b1a2ca)]:
  - @zag-js/store@0.2.0

## 0.1.12

### Patch Changes

- [`52552156`](https://github.com/chakra-ui/zag/commit/52552156ded1b00f873576f52b11d0414f5dfee7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Force new release

- Updated dependencies [[`52552156`](https://github.com/chakra-ui/zag/commit/52552156ded1b00f873576f52b11d0414f5dfee7)]:
  - @zag-js/store@0.1.4

## 0.1.11

### Patch Changes

- [`61c11646`](https://github.com/chakra-ui/zag/commit/61c116467c1758bdda7efe1f27d4ed26e7d44624) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix TypeScript issues emitted by v4.8

- [#325](https://github.com/chakra-ui/zag/pull/325)
  [`c0cc303e`](https://github.com/chakra-ui/zag/commit/c0cc303e9824ea395c06d9faa699d23e19ef6538) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Switch packages to use ESM and `type=module`

- Updated dependencies [[`c0cc303e`](https://github.com/chakra-ui/zag/commit/c0cc303e9824ea395c06d9faa699d23e19ef6538)]:
  - @zag-js/store@0.1.3

## 0.1.10

### Patch Changes

- [#269](https://github.com/chakra-ui/zag/pull/269)
  [`ce97956c`](https://github.com/chakra-ui/zag/commit/ce97956c0586ce842f7b082dd71cc6d68909ad58) Thanks
  [@anubra266](https://github.com/anubra266)! - Fix bug in exit effects for `after` transition

* [`55e6a55c`](https://github.com/chakra-ui/zag/commit/55e6a55c37a60eea5caa446270cd1f6012d7363d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Bump all packages

* Updated dependencies [[`55e6a55c`](https://github.com/chakra-ui/zag/commit/55e6a55c37a60eea5caa446270cd1f6012d7363d)]:
  - @zag-js/store@0.1.2

## 0.1.9

### Patch Changes

- [`2a2566b8`](https://github.com/chakra-ui/zag/commit/2a2566b8be1441ae98215bec594e4c996f3b8aaf) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Trigger new version due to changes in build chain

- Updated dependencies [[`2a2566b8`](https://github.com/chakra-ui/zag/commit/2a2566b8be1441ae98215bec594e4c996f3b8aaf)]:
  - @zag-js/store@0.1.1

## 0.1.8

### Patch Changes

- [`c5872be2`](https://github.com/chakra-ui/zag/commit/c5872be2fe057675fb8c7c64ed2c10b99daf697e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix order of execution between root entry-exit and initial state

## 0.1.7

### Patch Changes

- [#178](https://github.com/chakra-ui/zag/pull/178)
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

* [`3a53a1e9`](https://github.com/chakra-ui/zag/commit/3a53a1e97306a9fedf1706b95f8e38b03750c2f3) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor to use local `@zag-js/store` package

* Updated dependencies [[`3a53a1e9`](https://github.com/chakra-ui/zag/commit/3a53a1e97306a9fedf1706b95f8e38b03750c2f3)]:
  - @zag-js/store@0.1.0

## 0.1.6

### Patch Changes

- [#118](https://github.com/chakra-ui/zag/pull/118)
  [`5982d826`](https://github.com/chakra-ui/zag/commit/5982d826126a7b83252fcd0b0479079fccb62189) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue where transition object gets mutated
  - Add `onChange` method to machine to listen for context changes
  - Add support for `debug: true` to visualize state transitions
  - Add support for explicit state re-entry (to get rid of the `after: 0` hack)
- Updated dependencies [[`e2f62c7a`](https://github.com/chakra-ui/zag/commit/e2f62c7a30266e7e2c8b1b10b55a22fb979199ed),
  [`ef2872d7`](https://github.com/chakra-ui/zag/commit/ef2872d7b291fa39c6b6293ae12f522d811a2190)]:
  - @zag-js/utils@0.1.2

## 0.1.5

### Patch Changes

- [`0d3065e9`](https://github.com/chakra-ui/zag/commit/0d3065e94d707d3161d901576421beae66c32aba) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Extend guard expression to support in guards. In Guards are guards
  that asserts that a machine is in a given state before excusing the transition.
  [Learn more](https://statecharts.dev/glossary/guard.html#in-and-not-in-guards)

  This helper can be used in inline guards or the gaurds options.

  ```js
  import { guards } from "@zag-js/core"

  const { isIn } = gaurds

  const machine = createMachine({
    on: {
      CLICK: {
        guard: isIn("open"),
      },
    },
    states: {
      open: {},
      closed: {},
    },
  })
  ```

* [`587cbec9`](https://github.com/chakra-ui/zag/commit/587cbec9b32ee9e8faef5ceeefb779231b152018) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add the following type utilities:
  - `StateFrom`: To infer the state information from any machine
  - `ContextFrom`: To infer the context information from any machine
  - `EventFrom`: To infer the event types from any machine

## 0.1.4

### Patch Changes

- [#83](https://github.com/chakra-ui/zag/pull/83)
  [`bcf247f1`](https://github.com/chakra-ui/zag/commit/bcf247f18afa5413a7b008f5ab5cbd3665350cb9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor to ensure that the config points to unique references

* [#89](https://github.com/chakra-ui/zag/pull/89)
  [`a71d5d2a`](https://github.com/chakra-ui/zag/commit/a71d5d2a984e4293ebeb55944e27df20492ad1c0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add incremental support for shadow root in machines

## 0.1.3

### Patch Changes

- [`46ef565`](https://github.com/chakra-ui/zag/commit/46ef5659a855a382af1e5b0e24d35d03466cfb22) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix symmetry issue between start and stop methods

- Updated dependencies [[`6e175c6`](https://github.com/chakra-ui/zag/commit/6e175c6a69bb70fb78ccdd77a25d83a164298888)]:
  - @zag-js/utils@0.1.1

## 0.1.2

### Patch Changes

- [`3f715bd`](https://github.com/chakra-ui/zag/commit/3f715bdc4f52cdbf71ce9a22a3fc20d31c5fea89) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where computed properties are delete on fast-refresh

## 0.1.1

### Patch Changes

- [`8ef855e`](https://github.com/chakra-ui/zag/commit/8ef855efdf8aaca4355c816cc446bc745e34ec54) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where computed properties doesn't work with `hookSync`
  option.

## 0.1.0

### Minor Changes

- [`157aadc`](https://github.com/chakra-ui/zag/commit/157aadc3ac572d2289432efe32ae3f15a2be4ad1) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Initial release

### Patch Changes

- Updated dependencies [[`157aadc`](https://github.com/chakra-ui/zag/commit/157aadc3ac572d2289432efe32ae3f15a2be4ad1)]:
  - @zag-js/utils@0.1.0
