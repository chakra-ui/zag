# @zag-js/svelte

## 2.0.0-next.10

### Patch Changes

- Updated dependencies [[`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929),
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4)]:
  - @zag-js/utils@2.0.0-next.10
  - @zag-js/core@2.0.0-next.10
  - @zag-js/types@2.0.0-next.10

## 2.0.0-next.9

### Patch Changes

- Updated dependencies [[`0552537`](https://github.com/chakra-ui/zag/commit/0552537809cb2fcba8a880e02bb1c154df01c709),
  [`570be98`](https://github.com/chakra-ui/zag/commit/570be98ad8687dfbe2afb61e9e5885087b5db4cd)]:
  - @zag-js/utils@2.0.0-next.9
  - @zag-js/core@2.0.0-next.9
  - @zag-js/types@2.0.0-next.9

## 2.0.0-next.8

### Patch Changes

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`a5bd953`](https://github.com/chakra-ui/zag/commit/a5bd9533a840a236995c96d0181b6e207f93736a) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix the `flush_sync_ignored` warning in Svelte 5.61.1+
  when a machine flushes from an effect.

  - Fix the same warning when a machine updates a synced value from an effect.

- Updated dependencies [[`9a7177c`](https://github.com/chakra-ui/zag/commit/9a7177cc8d647525ce75573e20be8eb65c9ac715),
  [`32608c0`](https://github.com/chakra-ui/zag/commit/32608c023d368a44e910027a0f8f2c29b495d07e),
  [`9b38f34`](https://github.com/chakra-ui/zag/commit/9b38f341dbb0eebed3e140f1f6c2432a132dcb19)]:
  - @zag-js/types@2.0.0-next.8
  - @zag-js/utils@2.0.0-next.8
  - @zag-js/core@2.0.0-next.8

## 2.0.0-next.7

### Patch Changes

- Updated dependencies [[`abb83bf`](https://github.com/chakra-ui/zag/commit/abb83bfdc29472c9595b392d4700cb26301a7752)]:
  - @zag-js/utils@2.0.0-next.7
  - @zag-js/core@2.0.0-next.7
  - @zag-js/types@2.0.0-next.7

## 2.0.0-next.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@2.0.0-next.6
  - @zag-js/types@2.0.0-next.6
  - @zag-js/utils@2.0.0-next.6

## 2.0.0-next.5

### Patch Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`39f861b`](https://github.com/chakra-ui/zag/commit/39f861b639543f16800b2c36c5dbeaf26329a2af) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Register each machine while it runs, so
  `subscribeMachines` from `@zag-js/core` hears it and its changes.

  - Fix a stale value and a `derived_inert` warning when a machine reads a prop or `id` computed from a `$derived` after
    the component unmounts.

  - Fix the `portal` action blurring a focused element inside the portalled node whenever its options update.

  - Fix events sent before the machine starts being dropped. They now run once it starts.

- Updated dependencies [[`d2eea73`](https://github.com/chakra-ui/zag/commit/d2eea73a92378e76e6202d1464610dc47e3419e5),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6)]:
  - @zag-js/core@2.0.0-next.5
  - @zag-js/types@2.0.0-next.5
  - @zag-js/utils@2.0.0-next.5

## 2.0.0-next.4

### Patch Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`d6089c3`](https://github.com/chakra-ui/zag/commit/d6089c3f31a0952f7f35a0b8c08427770b43aac9) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Raise the minimum `svelte` peer version to `5.29.0`.

  - Fix nested menus not opening on hover or with the keyboard, or closing as soon as they opened. Styles set by a
    component, such as popup positioning, now survive re-renders.

  - Fix `normalizeProps` rendering a `children` prop as a DOM attribute.

  - Fix a machine skipping a transition when two events are sent in the same task, which left no slider thumb focused.

  - When the same API method is called several times in a row, such as `api.setOpen()`, apply only the last call and
    fire its change callback once, as in React. Read the new state after `tick()`.

- Updated dependencies []:
  - @zag-js/core@2.0.0-next.4
  - @zag-js/types@2.0.0-next.4
  - @zag-js/utils@2.0.0-next.4

## 2.0.0-next.3

## 1.49.1

### Patch Changes

- [`2cae647`](https://github.com/chakra-ui/zag/commit/2cae647d35184ed60d1ed5aeab6245ddc42492e5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix events sent before the machine starts being dropped. They
  now run once it starts, so an input focused on mount (React `autoFocus`, a Svelte action or attachment, a vanilla
  first render) enters its focused state and handles typing.

- [`96815eb`](https://github.com/chakra-ui/zag/commit/96815eb4551144b1db31e4f41aaa18136eca0024) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix a stale value and a `derived_inert` warning when a machine
  reads a prop or `id` computed from a `$derived` after the component unmounts. Reads after unmount now return the
  values from when the component unmounted.

- [`51ad180`](https://github.com/chakra-ui/zag/commit/51ad18055455ba2a46e22ab02e975a776a6bf45b) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix the `portal` action blurring a focused element inside the
  portalled node whenever its options update.
- Updated dependencies []:
  - @zag-js/core@1.49.1
  - @zag-js/types@1.49.1
  - @zag-js/utils@1.49.1

## 1.49.0

### Patch Changes

- Updated dependencies [[`e9254a1`](https://github.com/chakra-ui/zag/commit/e9254a1b7d0f86b95b33c25c1488abd5f36b477c)]:
  - @zag-js/types@1.49.0
  - @zag-js/core@1.49.0
  - @zag-js/utils@1.49.0

## 1.48.0

### Patch Changes

- Updated dependencies [[`10b5bad`](https://github.com/chakra-ui/zag/commit/10b5bad00ee09c1cdc93dd9c1a7633eb88082690)]:
  - @zag-js/utils@1.48.0
  - @zag-js/core@1.48.0
  - @zag-js/types@1.48.0

## 1.47.0

### Patch Changes

- [`94fbd51`](https://github.com/chakra-ui/zag/commit/94fbd51c20586f78c5df2db4811bb252ba099bf1) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix machines missing prop changes made before their first effect
  run, such as presence staying unmounted while `present` is `true`.
  - Fix component styles being lost on re-render, which left popups in the top-left corner and closed nested menus as
    they opened.
  - Fix `derived_inert` warnings when a machine reads props, `scope` or computed values after its component unmounts.
  - Raise the minimum `svelte` peer version to `5.29.0`.
- Updated dependencies []:
  - @zag-js/core@1.47.0
  - @zag-js/types@1.47.0
  - @zag-js/utils@1.47.0

## 1.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@2.0.0-next.3
  - @zag-js/types@2.0.0-next.3
  - @zag-js/utils@2.0.0-next.3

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

- Updated dependencies [[`6d57458`](https://github.com/chakra-ui/zag/commit/6d57458038a2e05a93a162948c0260d423560f17),
  [`734b5e8`](https://github.com/chakra-ui/zag/commit/734b5e8e43f03402f5c3d0c283a79d4615e4868b),
  [`e8b99d2`](https://github.com/chakra-ui/zag/commit/e8b99d2af940821a1ff34d086d5f0910c187ec4f),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb)]:
  - @zag-js/core@2.0.0-next.2
  - @zag-js/types@2.0.0-next.2
  - @zag-js/utils@2.0.0-next.2

## 2.0.0-next.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@2.0.0-next.1
  - @zag-js/types@2.0.0-next.1
  - @zag-js/utils@2.0.0-next.1

## 2.0.0-next.0

- @zag-js/core@1.46.0
- @zag-js/types@1.46.0
- @zag-js/utils@1.46.0

## 1.45.0

### Patch Changes

- [#3360](https://github.com/chakra-ui/zag/pull/3360)
  [`647e225`](https://github.com/chakra-ui/zag/commit/647e225e087f3646a1dffdb02594ca6a11548641) Thanks
  [@maricastroc](https://github.com/maricastroc)! - Fix `mergeProps` truncating inline style values that contain
  semicolons, including quoted CSS custom properties and data URLs.

- [#3366](https://github.com/chakra-ui/zag/pull/3366)
  [`3ff61a2`](https://github.com/chakra-ui/zag/commit/3ff61a2c6488e994b934acc2e43e4013578e3e82) Thanks
  [@focofacofoco](https://github.com/focofacofoco)! - Fix `derived_inert` warnings when deferred machine cleanup runs
  after a Svelte component unmounts.
- Updated dependencies [[`a125167`](https://github.com/chakra-ui/zag/commit/a1251671fcee3e2d3f61ec7cb661dff7cc8ba51c),
  [`647e225`](https://github.com/chakra-ui/zag/commit/647e225e087f3646a1dffdb02594ca6a11548641)]:
  - @zag-js/utils@1.45.0
  - @zag-js/core@1.45.0
  - @zag-js/types@1.45.0

## 1.44.0

### Patch Changes

- Updated dependencies [[`06be915`](https://github.com/chakra-ui/zag/commit/06be9152837570cfed4037985fb285e30ffef2c5)]:
  - @zag-js/core@1.44.0
  - @zag-js/types@1.44.0
  - @zag-js/utils@1.44.0

## 1.43.3

### Patch Changes

- Updated dependencies [[`49ef963`](https://github.com/chakra-ui/zag/commit/49ef96354bb412690feacdb7ce7ba0a001b15c13)]:
  - @zag-js/types@1.43.3
  - @zag-js/core@1.43.3
  - @zag-js/utils@1.43.3

## 1.43.2

### Patch Changes

- Updated dependencies [[`3d019ee`](https://github.com/chakra-ui/zag/commit/3d019eede4ddd578be08f4d097e063b50481224f)]:
  - @zag-js/types@1.43.2
  - @zag-js/utils@1.43.2
  - @zag-js/core@1.43.2

## 1.43.1

### Patch Changes

- Updated dependencies [[`c42b1d9`](https://github.com/chakra-ui/zag/commit/c42b1d99f22207f9d1958b58a073e79025a0ca21)]:
  - @zag-js/core@1.43.1
  - @zag-js/types@1.43.1
  - @zag-js/utils@1.43.1

## 1.43.0

### Patch Changes

- [#3218](https://github.com/chakra-ui/zag/pull/3218)
  [`5d887ec`](https://github.com/chakra-ui/zag/commit/5d887ecd55d537d13bdc976ec3d11b28504b13ec) Thanks
  [@Hwacc](https://github.com/Hwacc)! - Fix bindable to resolve `value` before `defaultValue`, matching React/Solid.

- [#3228](https://github.com/chakra-ui/zag/pull/3228)
  [`42d8a92`](https://github.com/chakra-ui/zag/commit/42d8a92ce0901d685486fd02e41dc489bbf9df47) Thanks
  [@aose-yuu](https://github.com/aose-yuu)! - Skip machine exit actions when a component is disposed before the machine
  starts.

- [`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Compose `data-ownedby` values when merging props, match owners as
  tokens in DOM queries, and expose `isOwnedBy` for membership checks.

- Updated dependencies [[`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04)]:
  - @zag-js/core@1.43.0
  - @zag-js/types@1.43.0
  - @zag-js/utils@1.43.0

## 1.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.42.0
  - @zag-js/types@1.42.0
  - @zag-js/utils@1.42.0

## 1.41.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.41.2
  - @zag-js/types@1.41.2
  - @zag-js/utils@1.41.2

## 1.41.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.41.1
  - @zag-js/types@1.41.1
  - @zag-js/utils@1.41.1

## 1.41.0

### Patch Changes

- [`d729dc2`](https://github.com/chakra-ui/zag/commit/d729dc23d3bdb10aaac9e4016503bd6ea49b26b9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix dialog, drawer, and popover leaving `<body>` uninteractive
  (`data-scroll-lock`, `data-inert`, `overflow: hidden`, `pointer-events: none`) after closing under React 19 Strict
  Mode.
- Updated dependencies [[`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f)]:
  - @zag-js/core@1.41.0
  - @zag-js/types@1.41.0
  - @zag-js/utils@1.41.0

## 1.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.40.0
  - @zag-js/types@1.40.0
  - @zag-js/utils@1.40.0

## 1.39.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.39.1
  - @zag-js/types@1.39.1
  - @zag-js/utils@1.39.1

## 1.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.39.0
  - @zag-js/types@1.39.0
  - @zag-js/utils@1.39.0

## 1.38.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.38.2
  - @zag-js/types@1.38.2
  - @zag-js/utils@1.38.2

## 1.38.1

### Patch Changes

- Updated dependencies [[`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6)]:
  - @zag-js/core@1.38.1
  - @zag-js/types@1.38.1
  - @zag-js/utils@1.38.1

## 1.38.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.38.0
  - @zag-js/types@1.38.0
  - @zag-js/utils@1.38.0

## 1.37.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.37.0
  - @zag-js/types@1.37.0
  - @zag-js/utils@1.37.0

## 1.36.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.36.0
  - @zag-js/types@1.36.0
  - @zag-js/utils@1.36.0

## 1.35.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.35.3
  - @zag-js/types@1.35.3
  - @zag-js/utils@1.35.3

## 1.35.2

### Patch Changes

- Updated dependencies [[`01840ee`](https://github.com/chakra-ui/zag/commit/01840ee6f9672bedc784a2c434b84e8741e2dc25)]:
  - @zag-js/utils@1.35.2
  - @zag-js/core@1.35.2
  - @zag-js/types@1.35.2

## 1.35.1

### Patch Changes

- Updated dependencies [[`2ab725f`](https://github.com/chakra-ui/zag/commit/2ab725f6cb4631dc8d790a3da53f8fb7713e7ec1)]:
  - @zag-js/core@1.35.1
  - @zag-js/types@1.35.1
  - @zag-js/utils@1.35.1

## 1.35.0

### Patch Changes

- [#2985](https://github.com/chakra-ui/zag/pull/2985)
  [`b0149ce`](https://github.com/chakra-ui/zag/commit/b0149cea73d2d975d0920d1a69561b6a85c9baa0) Thanks
  [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Add comprehensive nested state support and
  coverage. Document hierarchical states in core README, ensure effects/entry/exit ordering for nested transitions, and
  add deep nesting smoke tests across adapters.

- Updated dependencies [[`b0149ce`](https://github.com/chakra-ui/zag/commit/b0149cea73d2d975d0920d1a69561b6a85c9baa0)]:
  - @zag-js/core@1.35.0
  - @zag-js/types@1.35.0
  - @zag-js/utils@1.35.0

## 1.34.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.34.1
  - @zag-js/types@1.34.1
  - @zag-js/utils@1.34.1

## 1.34.0

### Patch Changes

- [`7ba2e80`](https://github.com/chakra-ui/zag/commit/7ba2e8094ce766f0d807284dd04b92f082f8d673) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `state_unsafe_mutation` warning that occurs due to state
  transition during component teardown.

- Updated dependencies []:
  - @zag-js/core@1.34.0
  - @zag-js/types@1.34.0
  - @zag-js/utils@1.34.0

## 1.33.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.33.1
  - @zag-js/types@1.33.1
  - @zag-js/utils@1.33.1

## 1.33.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.33.0
  - @zag-js/types@1.33.0
  - @zag-js/utils@1.33.0

## 1.32.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.32.0
  - @zag-js/types@1.32.0
  - @zag-js/utils@1.32.0

## 1.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.31.1
  - @zag-js/types@1.31.1
  - @zag-js/utils@1.31.1

## 1.31.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.31.0
  - @zag-js/types@1.31.0
  - @zag-js/utils@1.31.0

## 1.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.30.0
  - @zag-js/types@1.30.0
  - @zag-js/utils@1.30.0

## 1.29.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.29.1
  - @zag-js/types@1.29.1
  - @zag-js/utils@1.29.1

## 1.29.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.29.0
  - @zag-js/types@1.29.0
  - @zag-js/utils@1.29.0

## 1.28.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.28.0
  - @zag-js/types@1.28.0
  - @zag-js/utils@1.28.0

## 1.27.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.27.1
  - @zag-js/types@1.27.1
  - @zag-js/utils@1.27.1

## 1.27.0

### Patch Changes

- Updated dependencies [[`920e727`](https://github.com/chakra-ui/zag/commit/920e727f73940aed3c6d2b886c64200a4a5702d0)]:
  - @zag-js/utils@1.27.0
  - @zag-js/core@1.27.0
  - @zag-js/types@1.27.0

## 1.26.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.26.5
  - @zag-js/types@1.26.5
  - @zag-js/utils@1.26.5

## 1.26.4

### Patch Changes

- [`8795f43`](https://github.com/chakra-ui/zag/commit/8795f4377865e257a535f53161c1c650d0c1adb6) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor `mergeProps` to return the class values as an array, this
  delegates the resolution to Svelte's native class handling, which uses `clsx` internally.

  > This ensures proper support for conditional classes, arrays, and objects

- Updated dependencies []:
  - @zag-js/core@1.26.4
  - @zag-js/types@1.26.4
  - @zag-js/utils@1.26.4

## 1.26.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.26.3
  - @zag-js/types@1.26.3
  - @zag-js/utils@1.26.3

## 1.26.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.26.2
  - @zag-js/types@1.26.2
  - @zag-js/utils@1.26.2

## 1.26.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.26.1
  - @zag-js/types@1.26.1
  - @zag-js/utils@1.26.1

## 1.26.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.26.0
  - @zag-js/types@1.26.0
  - @zag-js/utils@1.26.0

## 1.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.25.0
  - @zag-js/types@1.25.0
  - @zag-js/utils@1.25.0

## 1.24.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.24.2
  - @zag-js/types@1.24.2
  - @zag-js/utils@1.24.2

## 1.24.1

### Patch Changes

- Updated dependencies [[`ab0d4f7`](https://github.com/chakra-ui/zag/commit/ab0d4f73d6ca0571cb09ebad5bf724fe81e94ef8)]:
  - @zag-js/core@1.24.1
  - @zag-js/types@1.24.1
  - @zag-js/utils@1.24.1

## 1.24.0

### Patch Changes

- [`84360e5`](https://github.com/chakra-ui/zag/commit/84360e589d9f0859e3de32cf6cdcaefd81e050ac) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix Svelte warning about state reference capturing initial value
  instead of current reactive state

- Updated dependencies []:
  - @zag-js/core@1.24.0
  - @zag-js/types@1.24.0
  - @zag-js/utils@1.24.0

## 1.23.0

### Patch Changes

- Updated dependencies [[`50391e1`](https://github.com/chakra-ui/zag/commit/50391e11eb7f9af1f23f44661a8bc522c591175c)]:
  - @zag-js/core@1.23.0
  - @zag-js/types@1.23.0
  - @zag-js/utils@1.23.0

## 1.22.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.22.1
  - @zag-js/types@1.22.1
  - @zag-js/utils@1.22.1

## 1.22.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.22.0
  - @zag-js/types@1.22.0
  - @zag-js/utils@1.22.0

## 1.21.9

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.9
  - @zag-js/types@1.21.9
  - @zag-js/utils@1.21.9

## 1.21.8

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.8
  - @zag-js/types@1.21.8
  - @zag-js/utils@1.21.8

## 1.21.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.7
  - @zag-js/types@1.21.7
  - @zag-js/utils@1.21.7

## 1.21.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.6
  - @zag-js/types@1.21.6
  - @zag-js/utils@1.21.6

## 1.21.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.5
  - @zag-js/types@1.21.5
  - @zag-js/utils@1.21.5

## 1.21.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.4
  - @zag-js/types@1.21.4
  - @zag-js/utils@1.21.4

## 1.21.3

### Patch Changes

- [`7ff4117`](https://github.com/chakra-ui/zag/commit/7ff41177cfde7aeb92605f796a112de9079353a9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve runtime performance of components by removing refs/events
  from stateful to non-stateful objects.

- Updated dependencies []:
  - @zag-js/core@1.21.3
  - @zag-js/types@1.21.3
  - @zag-js/utils@1.21.3

## 1.21.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.2
  - @zag-js/types@1.21.2
  - @zag-js/utils@1.21.2

## 1.21.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.1
  - @zag-js/types@1.21.1
  - @zag-js/utils@1.21.1

## 1.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.0
  - @zag-js/types@1.21.0
  - @zag-js/utils@1.21.0

## 1.20.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.20.1
  - @zag-js/types@1.20.1
  - @zag-js/utils@1.20.1

## 1.20.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.20.0
  - @zag-js/types@1.20.0
  - @zag-js/utils@1.20.0

## 1.19.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.19.0
  - @zag-js/types@1.19.0
  - @zag-js/utils@1.19.0

## 1.18.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.18.5
  - @zag-js/types@1.18.5
  - @zag-js/utils@1.18.5

## 1.18.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.18.4
  - @zag-js/types@1.18.4
  - @zag-js/utils@1.18.4

## 1.18.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.18.3
  - @zag-js/types@1.18.3
  - @zag-js/utils@1.18.3

## 1.18.2

### Patch Changes

- Updated dependencies [[`11843e6`](https://github.com/chakra-ui/zag/commit/11843e6adf62b906006890c8003b38da2850c8ee)]:
  - @zag-js/utils@1.18.2
  - @zag-js/core@1.18.2
  - @zag-js/types@1.18.2

## 1.18.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.18.1
  - @zag-js/types@1.18.1
  - @zag-js/utils@1.18.1

## 1.18.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.18.0
  - @zag-js/types@1.18.0
  - @zag-js/utils@1.18.0

## 1.17.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.17.4
  - @zag-js/types@1.17.4
  - @zag-js/utils@1.17.4

## 1.17.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.17.3
  - @zag-js/types@1.17.3
  - @zag-js/utils@1.17.3

## 1.17.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.17.2
  - @zag-js/types@1.17.2
  - @zag-js/utils@1.17.2

## 1.17.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.17.1
  - @zag-js/types@1.17.1
  - @zag-js/utils@1.17.1

## 1.17.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.17.0
  - @zag-js/types@1.17.0
  - @zag-js/utils@1.17.0

## 1.16.0

### Patch Changes

- Updated dependencies [[`6f6c8f3`](https://github.com/chakra-ui/zag/commit/6f6c8f329d9eb9d9889eff4317c84a4f41d4bfb2)]:
  - @zag-js/types@1.16.0
  - @zag-js/core@1.16.0
  - @zag-js/utils@1.16.0

## 1.15.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.7
  - @zag-js/types@1.15.7
  - @zag-js/utils@1.15.7

## 1.15.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.6
  - @zag-js/types@1.15.6
  - @zag-js/utils@1.15.6

## 1.15.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.5
  - @zag-js/types@1.15.5
  - @zag-js/utils@1.15.5

## 1.15.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.4
  - @zag-js/types@1.15.4
  - @zag-js/utils@1.15.4

## 1.15.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.3
  - @zag-js/types@1.15.3
  - @zag-js/utils@1.15.3

## 1.15.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.2
  - @zag-js/types@1.15.2
  - @zag-js/utils@1.15.2

## 1.15.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.1
  - @zag-js/types@1.15.1
  - @zag-js/utils@1.15.1

## 1.15.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.0
  - @zag-js/types@1.15.0
  - @zag-js/utils@1.15.0

## 1.14.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.14.0
  - @zag-js/types@1.14.0
  - @zag-js/utils@1.14.0

## 1.13.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.13.1
  - @zag-js/types@1.13.1
  - @zag-js/utils@1.13.1

## 1.13.0

### Patch Changes

- [`2fedd29`](https://github.com/chakra-ui/zag/commit/2fedd2996dedb8f6ffa5afe75d0aa0f60b181752) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue with microtask timing in svelte `5.28.3+`

- Updated dependencies []:
  - @zag-js/core@1.13.0
  - @zag-js/types@1.13.0
  - @zag-js/utils@1.13.0

## 1.12.4

### Patch Changes

- [`9f76aca`](https://github.com/chakra-ui/zag/commit/9f76aca63d9e0ec20c5e57ca28c6ece9ae158904) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve reactivity of synchronous state updates.

- Updated dependencies []:
  - @zag-js/core@1.12.4
  - @zag-js/types@1.12.4
  - @zag-js/utils@1.12.4

## 1.12.3

### Patch Changes

- [`ffec6a7`](https://github.com/chakra-ui/zag/commit/ffec6a7723abf5ecf1356bb48712f38ca8ac1b2f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve reactivity when events don't trigger a state transition

- Updated dependencies []:
  - @zag-js/core@1.12.3
  - @zag-js/types@1.12.3
  - @zag-js/utils@1.12.3

## 1.12.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.12.2
  - @zag-js/types@1.12.2
  - @zag-js/utils@1.12.2

## 1.12.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.12.1
  - @zag-js/types@1.12.1
  - @zag-js/utils@1.12.1

## 1.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.12.0
  - @zag-js/types@1.12.0
  - @zag-js/utils@1.12.0

## 1.11.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.11.0
  - @zag-js/types@1.11.0
  - @zag-js/utils@1.11.0

## 1.10.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.10.0
  - @zag-js/types@1.10.0
  - @zag-js/utils@1.10.0

## 1.9.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.9.3
  - @zag-js/types@1.9.3
  - @zag-js/utils@1.9.3

## 1.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.9.2
  - @zag-js/types@1.9.2
  - @zag-js/utils@1.9.2

## 1.9.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.9.1
  - @zag-js/types@1.9.1
  - @zag-js/utils@1.9.1

## 1.9.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.9.0
  - @zag-js/types@1.9.0
  - @zag-js/utils@1.9.0

## 1.8.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.8.2
  - @zag-js/types@1.8.2
  - @zag-js/utils@1.8.2

## 1.8.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.8.1
  - @zag-js/types@1.8.1
  - @zag-js/utils@1.8.1

## 1.8.0

### Patch Changes

- [`66f7828`](https://github.com/chakra-ui/zag/commit/66f7828541102fcf4f0fba05bb241e20a5ed45cb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - [Internal] Support `ref` and `cleanup` on bindable function to
  help create using state compositions

- Updated dependencies [[`66f7828`](https://github.com/chakra-ui/zag/commit/66f7828541102fcf4f0fba05bb241e20a5ed45cb)]:
  - @zag-js/core@1.8.0
  - @zag-js/types@1.8.0
  - @zag-js/utils@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.7.0
  - @zag-js/types@1.7.0
  - @zag-js/utils@1.7.0

## 1.6.2

### Patch Changes

- [#2377](https://github.com/chakra-ui/zag/pull/2377)
  [`e5ba28a`](https://github.com/chakra-ui/zag/commit/e5ba28a01ccab8afa2f11a82b67031a82e2675f5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Ensure machine has started before processing events.

- Updated dependencies []:
  - @zag-js/core@1.6.2
  - @zag-js/types@1.6.2
  - @zag-js/utils@1.6.2

## 1.6.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.6.1
  - @zag-js/types@1.6.1
  - @zag-js/utils@1.6.1

## 1.6.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.6.0
  - @zag-js/types@1.6.0
  - @zag-js/utils@1.6.0

## 1.5.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.5.0
  - @zag-js/types@1.5.0
  - @zag-js/utils@1.5.0

## 1.4.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.4.2
  - @zag-js/types@1.4.2
  - @zag-js/utils@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.4.1
  - @zag-js/types@1.4.1
  - @zag-js/utils@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.4.0
  - @zag-js/types@1.4.0
  - @zag-js/utils@1.4.0

## 1.3.3

### Patch Changes

- Updated dependencies [[`66ba41b`](https://github.com/chakra-ui/zag/commit/66ba41bb10b232ff08e3cfbfc6cbf2a1c7449e21)]:
  - @zag-js/utils@1.3.3
  - @zag-js/core@1.3.3
  - @zag-js/types@1.3.3

## 1.3.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.3.2
  - @zag-js/types@1.3.2
  - @zag-js/utils@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.3.1
  - @zag-js/types@1.3.1
  - @zag-js/utils@1.3.1

## 1.3.0

### Minor Changes

- [`c92f847`](https://github.com/chakra-ui/zag/commit/c92f84728ae473ac4c437009cbd79125747e5dd0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Support `reenter:true` in machine transitions

### Patch Changes

- [`01566a1`](https://github.com/chakra-ui/zag/commit/01566a171ef426410b29b881fe1014bd26c2f86f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where machines that hold complex objects

- Updated dependencies []:
  - @zag-js/core@1.3.0
  - @zag-js/types@1.3.0
  - @zag-js/utils@1.3.0

## 1.2.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.2.1
  - @zag-js/types@1.2.1
  - @zag-js/utils@1.2.1

## 1.2.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.2.0
  - @zag-js/types@1.2.0
  - @zag-js/utils@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.1.0
  - @zag-js/types@1.1.0
  - @zag-js/utils@1.1.0

## 1.0.2

### Patch Changes

- [`08d4b92`](https://github.com/chakra-ui/zag/commit/08d4b926a136d0098f04d631c8be0f66579bfb20) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `undefined` values were not filtered out before
  resolving props

- Updated dependencies []:
  - @zag-js/core@1.0.2
  - @zag-js/types@1.0.2
  - @zag-js/utils@1.0.2

## 1.0.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.0.1
  - @zag-js/types@1.0.1
  - @zag-js/utils@1.0.1

## 1.0.0

### Patch Changes

- Updated dependencies [[`b1caa44`](https://github.com/chakra-ui/zag/commit/b1caa44085e7f1da0ad24fc7b25178081811646c)]:
  - @zag-js/core@1.0.0
  - @zag-js/types@1.0.0
  - @zag-js/utils@1.0.0

## 0.82.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.82.2
  - @zag-js/types@0.82.2

## 0.82.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.82.1
  - @zag-js/types@0.82.1

## 0.82.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.82.0
  - @zag-js/types@0.82.0

## 0.81.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.81.2
  - @zag-js/types@0.81.2

## 0.81.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.81.1
  - @zag-js/types@0.81.1

## 0.81.0

### Patch Changes

- Updated dependencies [[`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68)]:
  - @zag-js/types@0.81.0
  - @zag-js/core@0.81.0

## 0.80.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.80.0
  - @zag-js/types@0.80.0

## 0.79.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.79.3
  - @zag-js/types@0.79.3

## 0.79.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.79.2
  - @zag-js/types@0.79.2

## 0.79.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.79.1
  - @zag-js/types@0.79.1

## 0.79.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.79.0
  - @zag-js/types@0.79.0

## 0.78.3

### Patch Changes

- Updated dependencies [[`5584a83`](https://github.com/chakra-ui/zag/commit/5584a833151ee9f2c2ef9c07b6d699addfbca18e)]:
  - @zag-js/core@0.78.3
  - @zag-js/types@0.78.3

## 0.78.2

### Patch Changes

- [`3e46aa6`](https://github.com/chakra-ui/zag/commit/3e46aa67bca8af25d384861d4627c943cdee89fb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix prop normalization issue where `viewBox` was incorrectly
  converted to `viewbox` and renders svg incorrectly.

- Updated dependencies []:
  - @zag-js/core@0.78.2
  - @zag-js/types@0.78.2

## 0.78.1

### Patch Changes

- [`224b31a`](https://github.com/chakra-ui/zag/commit/224b31a3aecd3ef18a69783a81218658e06b51a4) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue with useService where machine gets stopped and started
  at `$effect` time, rather than `onMount` time
  - Improve reactivity of `useService` when `context` changes
- Updated dependencies []:
  - @zag-js/core@0.78.1
  - @zag-js/types@0.78.1

## 0.78.0

### Patch Changes

- [#2047](https://github.com/chakra-ui/zag/pull/2047)
  [`44106f6`](https://github.com/chakra-ui/zag/commit/44106f6779b6340d49174035e5abe09b9055baf6) Thanks
  [@anubra266](https://github.com/anubra266)! - Fix style merging in svelte `mergeProps`

- Updated dependencies []:
  - @zag-js/core@0.78.0
  - @zag-js/types@0.78.0

## 0.77.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.77.1
  - @zag-js/types@0.77.1

## 0.77.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.77.0
  - @zag-js/types@0.77.0

## 0.76.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.76.0
  - @zag-js/types@0.76.0

## 0.75.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.75.0
  - @zag-js/types@0.75.0

## 0.74.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.74.2
  - @zag-js/types@0.74.2

## 0.74.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.74.1
  - @zag-js/types@0.74.1

## 0.74.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.74.0
  - @zag-js/types@0.74.0

## 0.73.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.73.1
  - @zag-js/types@0.73.1

## 0.73.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.73.0
  - @zag-js/types@0.73.0

## 0.72.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.72.0
  - @zag-js/types@0.72.0

## 0.71.0

### Minor Changes

- [`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - We no longer ship `src` files in the packages.

### Patch Changes

- Updated dependencies [[`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9)]:
  - @zag-js/core@0.71.0
  - @zag-js/types@0.71.0

## 0.70.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.70.0
  - @zag-js/types@0.70.0

## 0.69.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.69.0
  - @zag-js/types@0.69.0

## 0.68.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.68.1
  - @zag-js/types@0.68.1

## 0.68.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.68.0
  - @zag-js/types@0.68.0

## 0.67.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.67.0
  - @zag-js/types@0.67.0

## 0.66.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.66.1
  - @zag-js/types@0.66.1

## 0.66.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.66.0
  - @zag-js/types@0.66.0

## 0.65.1

### Patch Changes

- [#1785](https://github.com/chakra-ui/zag/pull/1785)
  [`18371e9`](https://github.com/chakra-ui/zag/commit/18371e9e051a7f5709bc6f693b0530fe75cd2bd9) Thanks
  [@Hugos68](https://github.com/Hugos68)! - Fix issue where peerDependencies were configured correctly.

- Updated dependencies []:
  - @zag-js/core@0.65.1
  - @zag-js/types@0.65.1

## 0.65.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.65.0
  - @zag-js/types@0.65.0

## 0.64.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.64.0
  - @zag-js/types@0.64.0

## 0.63.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.63.0
  - @zag-js/types@0.63.0

## 0.62.1

### Patch Changes

- Updated dependencies [[`5644790`](https://github.com/chakra-ui/zag/commit/564479081d37cd06bc38043fccf9c229379a1531)]:
  - @zag-js/core@0.62.1
  - @zag-js/types@0.62.1

## 0.62.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.62.0
  - @zag-js/types@0.62.0

## 0.61.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.61.1
  - @zag-js/types@0.61.1

## 0.61.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.61.0
  - @zag-js/types@0.61.0

## 0.60.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.60.0
  - @zag-js/types@0.60.0

## 0.59.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.59.0
  - @zag-js/types@0.59.0

## 0.58.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.58.3
  - @zag-js/types@0.58.3

## 0.58.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.58.2
  - @zag-js/types@0.58.2

## 0.58.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.58.1
  - @zag-js/types@0.58.1

## 0.58.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.58.0
  - @zag-js/types@0.58.0

## 0.57.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.57.0
  - @zag-js/types@0.57.0

## 0.56.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.56.1
  - @zag-js/types@0.56.1

## 0.56.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.56.0
  - @zag-js/types@0.56.0

## 0.55.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.55.0
  - @zag-js/types@0.55.0

## 0.54.0

### Patch Changes

- Updated dependencies [[`590c177`](https://github.com/chakra-ui/zag/commit/590c1779f5208fb99114c872175e779508f2f96d)]:
  - @zag-js/core@0.54.0
  - @zag-js/types@0.54.0

## 0.53.0

### Minor Changes

- [`0ab812c`](https://github.com/chakra-ui/zag/commit/0ab812ce0bd4c648ecf838dda38ccf0a9b15a1a5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix svelte runes warning for `$state` usage in `useMachine` hook
  - Add `reflect` utility to help design system maintainers manage `api` reactivity
  - Add and expose `PropTypes` type to improve type safety in spread props

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.53.0
  - @zag-js/types@0.53.0

## 0.52.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.52.0
  - @zag-js/types@0.52.0

## 0.51.2

### Patch Changes

- Updated dependencies [[`62eb21b`](https://github.com/chakra-ui/zag/commit/62eb21b60355dd0645936baf4692315134e7488c)]:
  - @zag-js/core@0.51.2
  - @zag-js/types@0.51.2

## 0.51.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.51.1
  - @zag-js/types@0.51.1

## 0.51.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.51.0
  - @zag-js/types@0.51.0

## 0.50.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.50.0
  - @zag-js/types@0.50.0

## 0.49.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.49.0
  - @zag-js/types@0.49.0

## 0.48.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.48.0
  - @zag-js/types@0.48.0

## 0.47.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.47.0
  - @zag-js/types@0.47.0

## 0.46.0

### Minor Changes

- [`6523a23`](https://github.com/chakra-ui/zag/commit/6523a23e6991e7a629d905694092a7bf210d33e5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for `useActor` hook to be consistent with other
  frameworks

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.46.0
  - @zag-js/types@0.46.0

## 0.45.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.45.0
  - @zag-js/types@0.45.0

## 0.44.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.44.0
  - @zag-js/types@0.44.0

## 0.43.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.43.0
  - @zag-js/types@0.43.0

## 0.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.42.0
  - @zag-js/types@0.42.0

## 0.41.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.41.0
  - @zag-js/types@0.41.0

## 0.40.0

### Minor Changes

- [`c68fb4c`](https://github.com/chakra-ui/zag/commit/c68fb4c72c0758c76106b6b8db3718a6bd04256b) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Unify API for `useService` and `useMachine` with other frameworks

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.40.0
  - @zag-js/types@0.40.0

## 0.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.39.0
  - @zag-js/types@0.39.0

## 0.38.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.38.1
  - @zag-js/types@0.38.1

## 0.38.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.38.0
  - @zag-js/types@0.38.0

## 0.37.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.37.3
  - @zag-js/types@0.37.3

## 0.37.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.37.2
  - @zag-js/types@0.37.2

## 0.37.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.37.1
  - @zag-js/types@0.37.1

## 0.37.0

### Patch Changes

- Updated dependencies [[`2a024fb`](https://github.com/chakra-ui/zag/commit/2a024fbd2e98343218d4d658e91f1d8c751e1a4d)]:
  - @zag-js/types@0.37.0
  - @zag-js/core@0.37.0

## 0.36.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.36.3
  - @zag-js/types@0.36.3

## 0.36.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.36.2
  - @zag-js/types@0.36.2

## 0.36.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.36.1
  - @zag-js/types@0.36.1

## 0.36.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.36.0
  - @zag-js/types@0.36.0

## 0.35.0

### Patch Changes

- Updated dependencies [[`0216161`](https://github.com/chakra-ui/zag/commit/0216161fd3d429409abc96941d33a0c333ef8d36)]:
  - @zag-js/core@0.35.0
  - @zag-js/types@0.35.0

## 0.34.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.34.0
  - @zag-js/types@0.34.0
