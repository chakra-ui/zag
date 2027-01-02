# @zag-js/react

## 2.0.0-next.10

### Patch Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`2a543de`](https://github.com/chakra-ui/zag/commit/2a543deadc52832f134ae415600908554032cbbe) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix a value set several times before a render losing
  updates, reporting the same change twice, or not reporting a change back to the first value.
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
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Register each machine while it runs, so
  `subscribeMachines` from `@zag-js/core` hears it and its changes.

  - Fix machines not picking up prop changes made inside a hidden `<Activity>` before its first reveal.

  - Fix Strict Mode starting a machine's effects twice in development, leaving duplicate listeners running.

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
  [@github-actions](https://github.com/apps/github-actions)! - - Fix a machine reading a stale value when several events
  arrive before the next render.

  - Fix a machine starting after its component unmounted, which left effects like a dialog's scroll lock in place.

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
- Updated dependencies []:
  - @zag-js/core@1.49.1
  - @zag-js/store@1.49.1
  - @zag-js/types@1.49.1
  - @zag-js/utils@1.49.1

## 1.49.0

### Patch Changes

- [`95cd511`](https://github.com/chakra-ui/zag/commit/95cd5111ea861e5c23927928b25f4b66100d898d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix machines not picking up prop changes made while mounted
  inside a hidden `<Activity>` before its first reveal.
- Updated dependencies [[`e9254a1`](https://github.com/chakra-ui/zag/commit/e9254a1b7d0f86b95b33c25c1488abd5f36b477c)]:
  - @zag-js/types@1.49.0
  - @zag-js/core@1.49.0
  - @zag-js/store@1.49.0
  - @zag-js/utils@1.49.0

## 1.48.0

### Patch Changes

- [#3633](https://github.com/chakra-ui/zag/pull/3633)
  [`cac4454`](https://github.com/chakra-ui/zag/commit/cac4454c6d8eca46f0a7c77f8f63a128b6880b1c) Thanks
  [@AkashPakkurthi](https://github.com/AkashPakkurthi)! - - Fix a machine starting after its component unmounted, which
  left effects like a dialog's scroll lock in place.
- Updated dependencies [[`10b5bad`](https://github.com/chakra-ui/zag/commit/10b5bad00ee09c1cdc93dd9c1a7633eb88082690)]:
  - @zag-js/utils@1.48.0
  - @zag-js/core@1.48.0
  - @zag-js/store@1.48.0
  - @zag-js/types@1.48.0

## 1.47.0

### Patch Changes

- [#3475](https://github.com/chakra-ui/zag/pull/3475)
  [`1d4728d`](https://github.com/chakra-ui/zag/commit/1d4728d036cbd374995aaf7e0a4e8c36c0ac6fd3) Thanks
  [@mattd-tg](https://github.com/mattd-tg)! - - Fix controlled prop changes being missed after a hidden `<Activity>` is
  shown again.
- Updated dependencies []:
  - @zag-js/core@1.47.0
  - @zag-js/store@1.47.0
  - @zag-js/types@1.47.0
  - @zag-js/utils@1.47.0

## 1.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@2.0.0-next.3
  - @zag-js/store@2.0.0-next.3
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

- [#3252](https://github.com/chakra-ui/zag/pull/3252)
  [`06ddeb3`](https://github.com/chakra-ui/zag/commit/06ddeb3a01fb418cdfcb583b5e7e2308cc378b05) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fixed issue where `initialFocusEl` rejected `null`,
  despite it being handled at runtime. On `dialog` and `drawer` it was listed as a prop with a default, which stripped
  `null | undefined` from its public type.
  - Fixed issue where `Portal`'s `container` rejected the `RefObject<T | null>` that React 19's `useRef<T>(null)`
    returns.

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
  - @zag-js/store@2.0.0-next.2

## 2.0.0-next.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@2.0.0-next.1
  - @zag-js/store@2.0.0-next.1
  - @zag-js/types@2.0.0-next.1
  - @zag-js/utils@2.0.0-next.1

## 2.0.0-next.0

- @zag-js/core@1.46.0
- @zag-js/store@1.46.0
- @zag-js/types@1.46.0
- @zag-js/utils@1.46.0

## 1.45.0

### Patch Changes

- Updated dependencies [[`a125167`](https://github.com/chakra-ui/zag/commit/a1251671fcee3e2d3f61ec7cb661dff7cc8ba51c),
  [`647e225`](https://github.com/chakra-ui/zag/commit/647e225e087f3646a1dffdb02594ca6a11548641)]:
  - @zag-js/utils@1.45.0
  - @zag-js/core@1.45.0
  - @zag-js/store@1.45.0
  - @zag-js/types@1.45.0

## 1.44.0

### Patch Changes

- [`06be915`](https://github.com/chakra-ui/zag/commit/06be9152837570cfed4037985fb285e30ffef2c5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `api.setOpen` ignoring a second call made in the same tick.
  `setOpen(true)` immediately followed by `setOpen(false)` left the component open instead of closed, and only worked if
  you awaited a microtask between the two calls.

  The last call in a tick now wins, and calling `setOpen` repeatedly with the same value still invokes `onOpenChange`
  once. Drawer's `api.setSnapPoint` had the same problem and behaves the same way now.

- Updated dependencies [[`06be915`](https://github.com/chakra-ui/zag/commit/06be9152837570cfed4037985fb285e30ffef2c5)]:
  - @zag-js/core@1.44.0
  - @zag-js/store@1.44.0
  - @zag-js/types@1.44.0
  - @zag-js/utils@1.44.0

## 1.43.3

### Patch Changes

- Updated dependencies [[`49ef963`](https://github.com/chakra-ui/zag/commit/49ef96354bb412690feacdb7ce7ba0a001b15c13)]:
  - @zag-js/types@1.43.3
  - @zag-js/core@1.43.3
  - @zag-js/store@1.43.3
  - @zag-js/utils@1.43.3

## 1.43.2

### Patch Changes

- Updated dependencies [[`3d019ee`](https://github.com/chakra-ui/zag/commit/3d019eede4ddd578be08f4d097e063b50481224f)]:
  - @zag-js/types@1.43.2
  - @zag-js/utils@1.43.2
  - @zag-js/core@1.43.2
  - @zag-js/store@1.43.2

## 1.43.1

### Patch Changes

- Updated dependencies [[`c42b1d9`](https://github.com/chakra-ui/zag/commit/c42b1d99f22207f9d1958b58a073e79025a0ca21)]:
  - @zag-js/core@1.43.1
  - @zag-js/store@1.43.1
  - @zag-js/types@1.43.1
  - @zag-js/utils@1.43.1

## 1.43.0

### Patch Changes

- [`d966d15`](https://github.com/chakra-ui/zag/commit/d966d1530110aaa498ce56cda1f16ab3cd730b9d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Keep `useMachine` command APIs referentially stable across
  re-renders (`send`, `prop`, `context`, `computed`, `refs`, `getStatus`) so they are safe in effect dependency arrays.

- Updated dependencies [[`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04)]:
  - @zag-js/core@1.43.0
  - @zag-js/store@1.43.0
  - @zag-js/types@1.43.0
  - @zag-js/utils@1.43.0

## 1.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.42.0
  - @zag-js/store@1.42.0
  - @zag-js/types@1.42.0
  - @zag-js/utils@1.42.0

## 1.41.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.41.2
  - @zag-js/store@1.41.2
  - @zag-js/types@1.41.2
  - @zag-js/utils@1.41.2

## 1.41.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.41.1
  - @zag-js/store@1.41.1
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
  - @zag-js/store@1.41.0
  - @zag-js/types@1.41.0
  - @zag-js/utils@1.41.0

## 1.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.40.0
  - @zag-js/store@1.40.0
  - @zag-js/types@1.40.0
  - @zag-js/utils@1.40.0

## 1.39.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.39.1
  - @zag-js/store@1.39.1
  - @zag-js/types@1.39.1
  - @zag-js/utils@1.39.1

## 1.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.39.0
  - @zag-js/store@1.39.0
  - @zag-js/types@1.39.0
  - @zag-js/utils@1.39.0

## 1.38.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.38.2
  - @zag-js/store@1.38.2
  - @zag-js/types@1.38.2
  - @zag-js/utils@1.38.2

## 1.38.1

### Patch Changes

- Updated dependencies [[`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6)]:
  - @zag-js/core@1.38.1
  - @zag-js/store@1.38.1
  - @zag-js/types@1.38.1
  - @zag-js/utils@1.38.1

## 1.38.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.38.0
  - @zag-js/store@1.38.0
  - @zag-js/types@1.38.0
  - @zag-js/utils@1.38.0

## 1.37.0

### Patch Changes

- [#3021](https://github.com/chakra-ui/zag/pull/3021)
  [`c2152a6`](https://github.com/chakra-ui/zag/commit/c2152a6ec400ba5267007fa0cc0b701097f5a8af) Thanks
  [@isBatak](https://github.com/isBatak)! - re-run entry actions after StrictMode remount

- [`67aa14b`](https://github.com/chakra-ui/zag/commit/67aa14b89dc88997fee520cfeaf6934ca45f9fb8) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix Fast Refresh lifecycle edge cases where machine cleanup could
  hydrate from stale state and skip expected effect re-application.
- Updated dependencies []:
  - @zag-js/core@1.37.0
  - @zag-js/store@1.37.0
  - @zag-js/types@1.37.0
  - @zag-js/utils@1.37.0

## 1.36.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.36.0
  - @zag-js/store@1.36.0
  - @zag-js/types@1.36.0
  - @zag-js/utils@1.36.0

## 1.35.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.35.3
  - @zag-js/store@1.35.3
  - @zag-js/types@1.35.3
  - @zag-js/utils@1.35.3

## 1.35.2

### Patch Changes

- Updated dependencies [[`01840ee`](https://github.com/chakra-ui/zag/commit/01840ee6f9672bedc784a2c434b84e8741e2dc25)]:
  - @zag-js/utils@1.35.2
  - @zag-js/core@1.35.2
  - @zag-js/store@1.35.2
  - @zag-js/types@1.35.2

## 1.35.1

### Patch Changes

- Updated dependencies [[`2ab725f`](https://github.com/chakra-ui/zag/commit/2ab725f6cb4631dc8d790a3da53f8fb7713e7ec1)]:
  - @zag-js/core@1.35.1
  - @zag-js/store@1.35.1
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
  - @zag-js/store@1.35.0
  - @zag-js/types@1.35.0
  - @zag-js/utils@1.35.0

## 1.34.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.34.1
  - @zag-js/store@1.34.1
  - @zag-js/types@1.34.1
  - @zag-js/utils@1.34.1

## 1.34.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.34.0
  - @zag-js/store@1.34.0
  - @zag-js/types@1.34.0
  - @zag-js/utils@1.34.0

## 1.33.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.33.1
  - @zag-js/store@1.33.1
  - @zag-js/types@1.33.1
  - @zag-js/utils@1.33.1

## 1.33.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.33.0
  - @zag-js/store@1.33.0
  - @zag-js/types@1.33.0
  - @zag-js/utils@1.33.0

## 1.32.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.32.0
  - @zag-js/store@1.32.0
  - @zag-js/types@1.32.0
  - @zag-js/utils@1.32.0

## 1.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.31.1
  - @zag-js/store@1.31.1
  - @zag-js/types@1.31.1
  - @zag-js/utils@1.31.1

## 1.31.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.31.0
  - @zag-js/store@1.31.0
  - @zag-js/types@1.31.0
  - @zag-js/utils@1.31.0

## 1.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.30.0
  - @zag-js/store@1.30.0
  - @zag-js/types@1.30.0
  - @zag-js/utils@1.30.0

## 1.29.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.29.1
  - @zag-js/store@1.29.1
  - @zag-js/types@1.29.1
  - @zag-js/utils@1.29.1

## 1.29.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.29.0
  - @zag-js/store@1.29.0
  - @zag-js/types@1.29.0
  - @zag-js/utils@1.29.0

## 1.28.0

### Patch Changes

- Updated dependencies [[`3e55dac`](https://github.com/chakra-ui/zag/commit/3e55dac84f37741cfef965fb6ae7e43d2860f3d5)]:
  - @zag-js/store@1.28.0
  - @zag-js/core@1.28.0
  - @zag-js/types@1.28.0
  - @zag-js/utils@1.28.0

## 1.27.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.27.1
  - @zag-js/store@1.27.1
  - @zag-js/types@1.27.1
  - @zag-js/utils@1.27.1

## 1.27.0

### Patch Changes

- Updated dependencies [[`920e727`](https://github.com/chakra-ui/zag/commit/920e727f73940aed3c6d2b886c64200a4a5702d0)]:
  - @zag-js/utils@1.27.0
  - @zag-js/core@1.27.0
  - @zag-js/store@1.27.0
  - @zag-js/types@1.27.0

## 1.26.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.26.5
  - @zag-js/store@1.26.5
  - @zag-js/types@1.26.5
  - @zag-js/utils@1.26.5

## 1.26.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.26.4
  - @zag-js/store@1.26.4
  - @zag-js/types@1.26.4
  - @zag-js/utils@1.26.4

## 1.26.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.26.3
  - @zag-js/store@1.26.3
  - @zag-js/types@1.26.3
  - @zag-js/utils@1.26.3

## 1.26.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.26.2
  - @zag-js/store@1.26.2
  - @zag-js/types@1.26.2
  - @zag-js/utils@1.26.2

## 1.26.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.26.1
  - @zag-js/store@1.26.1
  - @zag-js/types@1.26.1
  - @zag-js/utils@1.26.1

## 1.26.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.26.0
  - @zag-js/store@1.26.0
  - @zag-js/types@1.26.0
  - @zag-js/utils@1.26.0

## 1.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.25.0
  - @zag-js/store@1.25.0
  - @zag-js/types@1.25.0
  - @zag-js/utils@1.25.0

## 1.24.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.24.2
  - @zag-js/store@1.24.2
  - @zag-js/types@1.24.2
  - @zag-js/utils@1.24.2

## 1.24.1

### Patch Changes

- Updated dependencies [[`ab0d4f7`](https://github.com/chakra-ui/zag/commit/ab0d4f73d6ca0571cb09ebad5bf724fe81e94ef8)]:
  - @zag-js/core@1.24.1
  - @zag-js/store@1.24.1
  - @zag-js/types@1.24.1
  - @zag-js/utils@1.24.1

## 1.24.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.24.0
  - @zag-js/store@1.24.0
  - @zag-js/types@1.24.0
  - @zag-js/utils@1.24.0

## 1.23.0

### Patch Changes

- Updated dependencies [[`50391e1`](https://github.com/chakra-ui/zag/commit/50391e11eb7f9af1f23f44661a8bc522c591175c)]:
  - @zag-js/core@1.23.0
  - @zag-js/store@1.23.0
  - @zag-js/types@1.23.0
  - @zag-js/utils@1.23.0

## 1.22.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.22.1
  - @zag-js/store@1.22.1
  - @zag-js/types@1.22.1
  - @zag-js/utils@1.22.1

## 1.22.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.22.0
  - @zag-js/store@1.22.0
  - @zag-js/types@1.22.0
  - @zag-js/utils@1.22.0

## 1.21.9

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.9
  - @zag-js/store@1.21.9
  - @zag-js/types@1.21.9
  - @zag-js/utils@1.21.9

## 1.21.8

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.8
  - @zag-js/store@1.21.8
  - @zag-js/types@1.21.8
  - @zag-js/utils@1.21.8

## 1.21.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.7
  - @zag-js/store@1.21.7
  - @zag-js/types@1.21.7
  - @zag-js/utils@1.21.7

## 1.21.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.6
  - @zag-js/store@1.21.6
  - @zag-js/types@1.21.6
  - @zag-js/utils@1.21.6

## 1.21.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.5
  - @zag-js/store@1.21.5
  - @zag-js/types@1.21.5
  - @zag-js/utils@1.21.5

## 1.21.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.4
  - @zag-js/store@1.21.4
  - @zag-js/types@1.21.4
  - @zag-js/utils@1.21.4

## 1.21.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.3
  - @zag-js/store@1.21.3
  - @zag-js/types@1.21.3
  - @zag-js/utils@1.21.3

## 1.21.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.2
  - @zag-js/store@1.21.2
  - @zag-js/types@1.21.2
  - @zag-js/utils@1.21.2

## 1.21.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.1
  - @zag-js/store@1.21.1
  - @zag-js/types@1.21.1
  - @zag-js/utils@1.21.1

## 1.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.0
  - @zag-js/store@1.21.0
  - @zag-js/types@1.21.0
  - @zag-js/utils@1.21.0

## 1.20.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.20.1
  - @zag-js/store@1.20.1
  - @zag-js/types@1.20.1
  - @zag-js/utils@1.20.1

## 1.20.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.20.0
  - @zag-js/store@1.20.0
  - @zag-js/types@1.20.0
  - @zag-js/utils@1.20.0

## 1.19.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.19.0
  - @zag-js/store@1.19.0
  - @zag-js/types@1.19.0
  - @zag-js/utils@1.19.0

## 1.18.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.18.5
  - @zag-js/store@1.18.5
  - @zag-js/types@1.18.5
  - @zag-js/utils@1.18.5

## 1.18.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.18.4
  - @zag-js/store@1.18.4
  - @zag-js/types@1.18.4
  - @zag-js/utils@1.18.4

## 1.18.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.18.3
  - @zag-js/store@1.18.3
  - @zag-js/types@1.18.3
  - @zag-js/utils@1.18.3

## 1.18.2

### Patch Changes

- Updated dependencies [[`11843e6`](https://github.com/chakra-ui/zag/commit/11843e6adf62b906006890c8003b38da2850c8ee)]:
  - @zag-js/utils@1.18.2
  - @zag-js/core@1.18.2
  - @zag-js/store@1.18.2
  - @zag-js/types@1.18.2

## 1.18.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.18.1
  - @zag-js/store@1.18.1
  - @zag-js/types@1.18.1
  - @zag-js/utils@1.18.1

## 1.18.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.18.0
  - @zag-js/store@1.18.0
  - @zag-js/types@1.18.0
  - @zag-js/utils@1.18.0

## 1.17.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.17.4
  - @zag-js/store@1.17.4
  - @zag-js/types@1.17.4
  - @zag-js/utils@1.17.4

## 1.17.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.17.3
  - @zag-js/store@1.17.3
  - @zag-js/types@1.17.3
  - @zag-js/utils@1.17.3

## 1.17.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.17.2
  - @zag-js/store@1.17.2
  - @zag-js/types@1.17.2
  - @zag-js/utils@1.17.2

## 1.17.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.17.1
  - @zag-js/store@1.17.1
  - @zag-js/types@1.17.1
  - @zag-js/utils@1.17.1

## 1.17.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.17.0
  - @zag-js/store@1.17.0
  - @zag-js/types@1.17.0
  - @zag-js/utils@1.17.0

## 1.16.0

### Patch Changes

- Updated dependencies [[`6f6c8f3`](https://github.com/chakra-ui/zag/commit/6f6c8f329d9eb9d9889eff4317c84a4f41d4bfb2)]:
  - @zag-js/types@1.16.0
  - @zag-js/core@1.16.0
  - @zag-js/store@1.16.0
  - @zag-js/utils@1.16.0

## 1.15.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.7
  - @zag-js/store@1.15.7
  - @zag-js/types@1.15.7
  - @zag-js/utils@1.15.7

## 1.15.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.6
  - @zag-js/store@1.15.6
  - @zag-js/types@1.15.6
  - @zag-js/utils@1.15.6

## 1.15.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.5
  - @zag-js/store@1.15.5
  - @zag-js/types@1.15.5
  - @zag-js/utils@1.15.5

## 1.15.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.4
  - @zag-js/store@1.15.4
  - @zag-js/types@1.15.4
  - @zag-js/utils@1.15.4

## 1.15.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.3
  - @zag-js/store@1.15.3
  - @zag-js/types@1.15.3
  - @zag-js/utils@1.15.3

## 1.15.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.2
  - @zag-js/store@1.15.2
  - @zag-js/types@1.15.2
  - @zag-js/utils@1.15.2

## 1.15.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.1
  - @zag-js/store@1.15.1
  - @zag-js/types@1.15.1
  - @zag-js/utils@1.15.1

## 1.15.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.0
  - @zag-js/store@1.15.0
  - @zag-js/types@1.15.0
  - @zag-js/utils@1.15.0

## 1.14.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.14.0
  - @zag-js/store@1.14.0
  - @zag-js/types@1.14.0
  - @zag-js/utils@1.14.0

## 1.13.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.13.1
  - @zag-js/store@1.13.1
  - @zag-js/types@1.13.1
  - @zag-js/utils@1.13.1

## 1.13.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.13.0
  - @zag-js/store@1.13.0
  - @zag-js/types@1.13.0
  - @zag-js/utils@1.13.0

## 1.12.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.12.4
  - @zag-js/store@1.12.4
  - @zag-js/types@1.12.4
  - @zag-js/utils@1.12.4

## 1.12.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.12.3
  - @zag-js/store@1.12.3
  - @zag-js/types@1.12.3
  - @zag-js/utils@1.12.3

## 1.12.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.12.2
  - @zag-js/store@1.12.2
  - @zag-js/types@1.12.2
  - @zag-js/utils@1.12.2

## 1.12.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.12.1
  - @zag-js/store@1.12.1
  - @zag-js/types@1.12.1
  - @zag-js/utils@1.12.1

## 1.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.12.0
  - @zag-js/store@1.12.0
  - @zag-js/types@1.12.0
  - @zag-js/utils@1.12.0

## 1.11.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.11.0
  - @zag-js/store@1.11.0
  - @zag-js/types@1.11.0
  - @zag-js/utils@1.11.0

## 1.10.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.10.0
  - @zag-js/store@1.10.0
  - @zag-js/types@1.10.0
  - @zag-js/utils@1.10.0

## 1.9.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.9.3
  - @zag-js/store@1.9.3
  - @zag-js/types@1.9.3
  - @zag-js/utils@1.9.3

## 1.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.9.2
  - @zag-js/store@1.9.2
  - @zag-js/types@1.9.2
  - @zag-js/utils@1.9.2

## 1.9.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.9.1
  - @zag-js/store@1.9.1
  - @zag-js/types@1.9.1
  - @zag-js/utils@1.9.1

## 1.9.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.9.0
  - @zag-js/store@1.9.0
  - @zag-js/types@1.9.0
  - @zag-js/utils@1.9.0

## 1.8.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.8.2
  - @zag-js/store@1.8.2
  - @zag-js/types@1.8.2
  - @zag-js/utils@1.8.2

## 1.8.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.8.1
  - @zag-js/store@1.8.1
  - @zag-js/types@1.8.1
  - @zag-js/utils@1.8.1

## 1.8.0

### Patch Changes

- [`66f7828`](https://github.com/chakra-ui/zag/commit/66f7828541102fcf4f0fba05bb241e20a5ed45cb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - [Internal] Support `ref` and `cleanup` on bindable function to
  help create using state compositions

- Updated dependencies [[`66f7828`](https://github.com/chakra-ui/zag/commit/66f7828541102fcf4f0fba05bb241e20a5ed45cb)]:
  - @zag-js/core@1.8.0
  - @zag-js/store@1.8.0
  - @zag-js/types@1.8.0
  - @zag-js/utils@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.7.0
  - @zag-js/store@1.7.0
  - @zag-js/types@1.7.0
  - @zag-js/utils@1.7.0

## 1.6.2

### Patch Changes

- [#2377](https://github.com/chakra-ui/zag/pull/2377)
  [`e5ba28a`](https://github.com/chakra-ui/zag/commit/e5ba28a01ccab8afa2f11a82b67031a82e2675f5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Ensure machine has started before processing events.

- Updated dependencies []:
  - @zag-js/core@1.6.2
  - @zag-js/store@1.6.2
  - @zag-js/types@1.6.2
  - @zag-js/utils@1.6.2

## 1.6.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.6.1
  - @zag-js/store@1.6.1
  - @zag-js/types@1.6.1
  - @zag-js/utils@1.6.1

## 1.6.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.6.0
  - @zag-js/store@1.6.0
  - @zag-js/types@1.6.0
  - @zag-js/utils@1.6.0

## 1.5.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.5.0
  - @zag-js/store@1.5.0
  - @zag-js/types@1.5.0
  - @zag-js/utils@1.5.0

## 1.4.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.4.2
  - @zag-js/store@1.4.2
  - @zag-js/types@1.4.2
  - @zag-js/utils@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.4.1
  - @zag-js/store@1.4.1
  - @zag-js/types@1.4.1
  - @zag-js/utils@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.4.0
  - @zag-js/store@1.4.0
  - @zag-js/types@1.4.0
  - @zag-js/utils@1.4.0

## 1.3.3

### Patch Changes

- Updated dependencies [[`66ba41b`](https://github.com/chakra-ui/zag/commit/66ba41bb10b232ff08e3cfbfc6cbf2a1c7449e21)]:
  - @zag-js/utils@1.3.3
  - @zag-js/core@1.3.3
  - @zag-js/store@1.3.3
  - @zag-js/types@1.3.3

## 1.3.2

### Patch Changes

- [`f8ac71e`](https://github.com/chakra-ui/zag/commit/f8ac71ed72e6d53c4d498ea451eabd95345802c4) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Flush effects synchronously rather than within a microtask

- Updated dependencies []:
  - @zag-js/core@1.3.2
  - @zag-js/store@1.3.2
  - @zag-js/types@1.3.2
  - @zag-js/utils@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.3.1
  - @zag-js/store@1.3.1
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
  - @zag-js/store@1.3.0
  - @zag-js/types@1.3.0
  - @zag-js/utils@1.3.0

## 1.2.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.2.1
  - @zag-js/store@1.2.1
  - @zag-js/types@1.2.1
  - @zag-js/utils@1.2.1

## 1.2.0

### Patch Changes

- [`2bf95b9`](https://github.com/chakra-ui/zag/commit/2bf95b9e419dc2c7b8901d9c11496237107067c9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve Hot Module Replacement such that effects are replayed
  correctly. This removes the need to refresh the page for changes to take effect.
- Updated dependencies []:
  - @zag-js/core@1.2.0
  - @zag-js/store@1.2.0
  - @zag-js/types@1.2.0
  - @zag-js/utils@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.1.0
  - @zag-js/store@1.1.0
  - @zag-js/types@1.1.0
  - @zag-js/utils@1.1.0

## 1.0.2

### Patch Changes

- [`08d4b92`](https://github.com/chakra-ui/zag/commit/08d4b926a136d0098f04d631c8be0f66579bfb20) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `undefined` values were not filtered out before
  resolving props

- [`08d4b92`](https://github.com/chakra-ui/zag/commit/08d4b926a136d0098f04d631c8be0f66579bfb20) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `flushSync` warnings could be shown when
  unmounting an component.

- Updated dependencies []:
  - @zag-js/core@1.0.2
  - @zag-js/store@1.0.2
  - @zag-js/types@1.0.2
  - @zag-js/utils@1.0.2

## 1.0.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.0.1
  - @zag-js/store@1.0.1
  - @zag-js/types@1.0.1

## 1.0.0

### Patch Changes

- Updated dependencies [[`b1caa44`](https://github.com/chakra-ui/zag/commit/b1caa44085e7f1da0ad24fc7b25178081811646c)]:
  - @zag-js/core@1.0.0
  - @zag-js/store@1.0.0
  - @zag-js/types@1.0.0

## 0.82.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.82.2
  - @zag-js/store@0.82.2
  - @zag-js/types@0.82.2

## 0.82.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.82.1
  - @zag-js/store@0.82.1
  - @zag-js/types@0.82.1

## 0.82.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.82.0
  - @zag-js/store@0.82.0
  - @zag-js/types@0.82.0

## 0.81.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.81.2
  - @zag-js/store@0.81.2
  - @zag-js/types@0.81.2

## 0.81.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.81.1
  - @zag-js/store@0.81.1
  - @zag-js/types@0.81.1

## 0.81.0

### Patch Changes

- Updated dependencies [[`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68)]:
  - @zag-js/types@0.81.0
  - @zag-js/core@0.81.0
  - @zag-js/store@0.81.0

## 0.80.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.80.0
  - @zag-js/store@0.80.0
  - @zag-js/types@0.80.0

## 0.79.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.79.3
  - @zag-js/store@0.79.3
  - @zag-js/types@0.79.3

## 0.79.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.79.2
  - @zag-js/store@0.79.2
  - @zag-js/types@0.79.2

## 0.79.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.79.1
  - @zag-js/store@0.79.1
  - @zag-js/types@0.79.1

## 0.79.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.79.0
  - @zag-js/store@0.79.0
  - @zag-js/types@0.79.0

## 0.78.3

### Patch Changes

- [`5584a83`](https://github.com/chakra-ui/zag/commit/5584a833151ee9f2c2ef9c07b6d699addfbca18e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue where react elements could not be passed to tree view.
  In general, we've improved the entire machine to better support complex objects like react and vue elements.
  - Remove support for promises in store and snapshot. Prefer to use framework-specific hooks to manage async
    operations.

- Updated dependencies [[`5584a83`](https://github.com/chakra-ui/zag/commit/5584a833151ee9f2c2ef9c07b6d699addfbca18e)]:
  - @zag-js/store@0.78.3
  - @zag-js/core@0.78.3
  - @zag-js/types@0.78.3

## 0.78.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.78.2
  - @zag-js/store@0.78.2
  - @zag-js/types@0.78.2

## 0.78.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.78.1
  - @zag-js/store@0.78.1
  - @zag-js/types@0.78.1

## 0.78.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.78.0
  - @zag-js/store@0.78.0
  - @zag-js/types@0.78.0

## 0.77.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.77.1
  - @zag-js/store@0.77.1
  - @zag-js/types@0.77.1

## 0.77.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.77.0
  - @zag-js/store@0.77.0
  - @zag-js/types@0.77.0

## 0.76.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.76.0
  - @zag-js/store@0.76.0
  - @zag-js/types@0.76.0

## 0.75.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.75.0
  - @zag-js/store@0.75.0
  - @zag-js/types@0.75.0

## 0.74.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.74.2
  - @zag-js/store@0.74.2
  - @zag-js/types@0.74.2

## 0.74.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.74.1
  - @zag-js/store@0.74.1
  - @zag-js/types@0.74.1

## 0.74.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.74.0
  - @zag-js/store@0.74.0
  - @zag-js/types@0.74.0

## 0.73.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.73.1
  - @zag-js/store@0.73.1
  - @zag-js/types@0.73.1

## 0.73.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.73.0
  - @zag-js/store@0.73.0
  - @zag-js/types@0.73.0

## 0.72.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.72.0
  - @zag-js/store@0.72.0
  - @zag-js/types@0.72.0

## 0.71.0

### Minor Changes

- [`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - We no longer ship `src` files in the packages.

### Patch Changes

- Updated dependencies [[`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9)]:
  - @zag-js/core@0.71.0
  - @zag-js/store@0.71.0
  - @zag-js/types@0.71.0

## 0.70.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.70.0
  - @zag-js/store@0.70.0
  - @zag-js/types@0.70.0

## 0.69.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.69.0
  - @zag-js/store@0.69.0
  - @zag-js/types@0.69.0

## 0.68.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.68.1
  - @zag-js/store@0.68.1
  - @zag-js/types@0.68.1

## 0.68.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.68.0
  - @zag-js/store@0.68.0
  - @zag-js/types@0.68.0

## 0.67.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.67.0
  - @zag-js/store@0.67.0
  - @zag-js/types@0.67.0

## 0.66.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.66.1
  - @zag-js/store@0.66.1
  - @zag-js/types@0.66.1

## 0.66.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.66.0
  - @zag-js/store@0.66.0
  - @zag-js/types@0.66.0

## 0.65.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.65.1
  - @zag-js/store@0.65.1
  - @zag-js/types@0.65.1

## 0.65.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.65.0
  - @zag-js/store@0.65.0
  - @zag-js/types@0.65.0

## 0.64.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.64.0
  - @zag-js/store@0.64.0
  - @zag-js/types@0.64.0

## 0.63.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.63.0
  - @zag-js/store@0.63.0
  - @zag-js/types@0.63.0

## 0.62.1

### Patch Changes

- Updated dependencies [[`5644790`](https://github.com/chakra-ui/zag/commit/564479081d37cd06bc38043fccf9c229379a1531)]:
  - @zag-js/core@0.62.1
  - @zag-js/store@0.62.1
  - @zag-js/types@0.62.1

## 0.62.0

### Patch Changes

- [#1677](https://github.com/chakra-ui/zag/pull/1677)
  [`95e7771`](https://github.com/chakra-ui/zag/commit/95e7771d71d723f32915149e0cfc7785fde90380) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve HMR behavior in React with components like Dialog, Select,
  and Menu.

- Updated dependencies []:
  - @zag-js/core@0.62.0
  - @zag-js/store@0.62.0
  - @zag-js/types@0.62.0

## 0.61.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.61.1
  - @zag-js/store@0.61.1
  - @zag-js/types@0.61.1

## 0.61.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.61.0
  - @zag-js/store@0.61.0
  - @zag-js/types@0.61.0

## 0.60.0

### Patch Changes

- Updated dependencies [[`49bf73b`](https://github.com/chakra-ui/zag/commit/49bf73b7119bdd5dfd40d33119c3543626e201f0)]:
  - @zag-js/store@0.60.0
  - @zag-js/core@0.60.0
  - @zag-js/types@0.60.0

## 0.59.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.59.0
  - @zag-js/store@0.59.0
  - @zag-js/types@0.59.0

## 0.58.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.58.3
  - @zag-js/store@0.58.3
  - @zag-js/types@0.58.3

## 0.58.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.58.2
  - @zag-js/store@0.58.2
  - @zag-js/types@0.58.2

## 0.58.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.58.1
  - @zag-js/store@0.58.1
  - @zag-js/types@0.58.1

## 0.58.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.58.0
  - @zag-js/store@0.58.0
  - @zag-js/types@0.58.0

## 0.57.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.57.0
  - @zag-js/store@0.57.0
  - @zag-js/types@0.57.0

## 0.56.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.56.1
  - @zag-js/store@0.56.1
  - @zag-js/types@0.56.1

## 0.56.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.56.0
  - @zag-js/store@0.56.0
  - @zag-js/types@0.56.0

## 0.55.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.55.0
  - @zag-js/store@0.55.0
  - @zag-js/types@0.55.0

## 0.54.0

### Patch Changes

- Updated dependencies [[`590c177`](https://github.com/chakra-ui/zag/commit/590c1779f5208fb99114c872175e779508f2f96d)]:
  - @zag-js/core@0.54.0
  - @zag-js/store@0.54.0
  - @zag-js/types@0.54.0

## 0.53.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.53.0
  - @zag-js/store@0.53.0
  - @zag-js/types@0.53.0

## 0.52.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.52.0
  - @zag-js/store@0.52.0
  - @zag-js/types@0.52.0

## 0.51.2

### Patch Changes

- Updated dependencies [[`62eb21b`](https://github.com/chakra-ui/zag/commit/62eb21b60355dd0645936baf4692315134e7488c)]:
  - @zag-js/core@0.51.2
  - @zag-js/store@0.51.2
  - @zag-js/types@0.51.2

## 0.51.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.51.1
  - @zag-js/store@0.51.1
  - @zag-js/types@0.51.1

## 0.51.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.51.0
  - @zag-js/store@0.51.0
  - @zag-js/types@0.51.0

## 0.50.0

### Patch Changes

- [`ab422c1`](https://github.com/chakra-ui/zag/commit/ab422c1f8aa855a315e2197274f4e6ada15716e2) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where controlled context can sometimes not be synced
  correctly

- Updated dependencies []:
  - @zag-js/core@0.50.0
  - @zag-js/store@0.50.0
  - @zag-js/types@0.50.0

## 0.49.0

### Patch Changes

- [#1441](https://github.com/chakra-ui/zag/pull/1441)
  [`c8aeca4`](https://github.com/chakra-ui/zag/commit/c8aeca475b078806c2765659668d843037746ba6) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where multiple versions of @zag-js/store could lead to
  "proxy state is not iterable" errors.

- Updated dependencies [[`c8aeca4`](https://github.com/chakra-ui/zag/commit/c8aeca475b078806c2765659668d843037746ba6)]:
  - @zag-js/store@0.49.0
  - @zag-js/core@0.49.0
  - @zag-js/types@0.49.0

## 0.48.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.48.0
  - @zag-js/store@0.48.0
  - @zag-js/types@0.48.0

## 0.47.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.47.0
  - @zag-js/store@0.47.0
  - @zag-js/types@0.47.0

## 0.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.46.0
  - @zag-js/store@0.46.0
  - @zag-js/types@0.46.0

## 0.45.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.45.0
  - @zag-js/store@0.45.0
  - @zag-js/types@0.45.0

## 0.44.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.44.0
  - @zag-js/store@0.44.0
  - @zag-js/types@0.44.0

## 0.43.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.43.0
  - @zag-js/store@0.43.0
  - @zag-js/types@0.43.0

## 0.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.42.0
  - @zag-js/store@0.42.0
  - @zag-js/types@0.42.0

## 0.41.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.41.0
  - @zag-js/store@0.41.0
  - @zag-js/types@0.41.0

## 0.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.40.0
  - @zag-js/store@0.40.0
  - @zag-js/types@0.40.0

## 0.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.39.0
  - @zag-js/store@0.39.0
  - @zag-js/types@0.39.0

## 0.38.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.38.1
  - @zag-js/store@0.38.1
  - @zag-js/types@0.38.1

## 0.38.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.38.0
  - @zag-js/store@0.38.0
  - @zag-js/types@0.38.0

## 0.37.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.37.3
  - @zag-js/store@0.37.3
  - @zag-js/types@0.37.3

## 0.37.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.37.2
  - @zag-js/store@0.37.2
  - @zag-js/types@0.37.2

## 0.37.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.37.1
  - @zag-js/store@0.37.1
  - @zag-js/types@0.37.1

## 0.37.0

### Patch Changes

- Updated dependencies [[`2a024fb`](https://github.com/chakra-ui/zag/commit/2a024fbd2e98343218d4d658e91f1d8c751e1a4d)]:
  - @zag-js/types@0.37.0
  - @zag-js/core@0.37.0
  - @zag-js/store@0.37.0

## 0.36.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.36.3
  - @zag-js/store@0.36.3
  - @zag-js/types@0.36.3

## 0.36.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.36.2
  - @zag-js/store@0.36.2
  - @zag-js/types@0.36.2

## 0.36.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.36.1
  - @zag-js/store@0.36.1
  - @zag-js/types@0.36.1

## 0.36.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.36.0
  - @zag-js/store@0.36.0
  - @zag-js/types@0.36.0

## 0.35.0

### Patch Changes

- Updated dependencies [[`0216161`](https://github.com/chakra-ui/zag/commit/0216161fd3d429409abc96941d33a0c333ef8d36)]:
  - @zag-js/store@0.35.0
  - @zag-js/core@0.35.0
  - @zag-js/types@0.35.0

## 0.34.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.34.0
  - @zag-js/store@0.34.0
  - @zag-js/types@0.34.0

## 0.33.2

### Patch Changes

- [`69d7549`](https://github.com/chakra-ui/zag/commit/69d754936ce2cb694e2027fc034b2b7d817390ec) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix context reactivity issue where updates are not sent to the
  machine

- Updated dependencies []:
  - @zag-js/core@0.33.2
  - @zag-js/store@0.33.2
  - @zag-js/types@0.33.2

## 0.33.1

### Patch Changes

- [`80af758`](https://github.com/chakra-ui/zag/commit/80af758900606b43afc5b1e23edbf043a5e085ae) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where context mutation updates were missed due to the
  underlying `proxy-compare` regression.

- Updated dependencies [[`80af758`](https://github.com/chakra-ui/zag/commit/80af758900606b43afc5b1e23edbf043a5e085ae)]:
  - @zag-js/store@0.33.1
  - @zag-js/core@0.33.1
  - @zag-js/types@0.33.1

## 0.33.0

### Patch Changes

- Updated dependencies [[`7872cdf`](https://github.com/chakra-ui/zag/commit/7872cdf8aeb28b9a30cd4a016bd12e5366054511)]:
  - @zag-js/core@0.33.0
  - @zag-js/store@0.33.0
  - @zag-js/types@0.33.0

## 0.32.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.32.1
  - @zag-js/store@0.32.1
  - @zag-js/types@0.32.1

## 0.32.0

### Patch Changes

- [#1095](https://github.com/chakra-ui/zag/pull/1095)
  [`651346b`](https://github.com/chakra-ui/zag/commit/651346b1cd280b3882253425e9054caf985f83a7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Redesign `Portal` component to support `getRootNode` and
  `disabled` props

- [#1095](https://github.com/chakra-ui/zag/pull/1095)
  [`651346b`](https://github.com/chakra-ui/zag/commit/651346b1cd280b3882253425e9054caf985f83a7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor useSnapshot, useService and useMachine to track context
  changes

- Updated dependencies []:
  - @zag-js/core@0.32.0
  - @zag-js/store@0.32.0
  - @zag-js/types@0.32.0

## 0.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.31.1
  - @zag-js/store@0.31.1
  - @zag-js/types@0.31.1

## 0.31.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.31.0
  - @zag-js/store@0.31.0
  - @zag-js/types@0.31.0

## 0.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.30.0
  - @zag-js/store@0.30.0
  - @zag-js/types@0.30.0

## 0.29.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.29.0
  - @zag-js/store@0.29.0
  - @zag-js/types@0.29.0

## 0.28.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.28.1
  - @zag-js/store@0.28.1
  - @zag-js/types@0.28.1

## 0.28.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.28.0
  - @zag-js/store@0.28.0
  - @zag-js/types@0.28.0

## 0.27.1

### Patch Changes

- [`9e384165`](https://github.com/chakra-ui/zag/commit/9e38416512fb829c36febe830675bc783bfb1a6f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Revert issue with react export for the `use` hook

- Updated dependencies []:
  - @zag-js/core@0.27.1
  - @zag-js/store@0.27.1
  - @zag-js/types@0.27.1

## 0.27.0

### Patch Changes

- [`dcce8480`](https://github.com/chakra-ui/zag/commit/dcce8480913dba2140e6c8424c74cb88ddc61065) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor types to reference react `use` directly

- Updated dependencies [[`152b0a78`](https://github.com/chakra-ui/zag/commit/152b0a78b6ba18442f38164ce90789bc243f6e00)]:
  - @zag-js/core@0.27.0
  - @zag-js/store@0.27.0
  - @zag-js/types@0.27.0

## 0.26.0

### Minor Changes

- [`56ca6a97`](https://github.com/chakra-ui/zag/commit/56ca6a977695fb3993558664f8e185de6ab7eb77) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove support for pressable machine in favor of using native
  button. We no longer want to maintain this machine due to the internal complexity across devices and browsers.

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.26.0
  - @zag-js/store@0.26.0
  - @zag-js/types@0.26.0

## 0.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.25.0
  - @zag-js/store@0.25.0
  - @zag-js/types@0.25.0

## 0.24.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.24.0
  - @zag-js/store@0.24.0
  - @zag-js/types@0.24.0

## 0.23.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.23.0
  - @zag-js/store@0.23.0
  - @zag-js/types@0.23.0

## 0.22.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.22.0
  - @zag-js/store@0.22.0
  - @zag-js/types@0.22.0

## 0.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.21.0
  - @zag-js/store@0.21.0
  - @zag-js/types@0.21.0

## 0.20.0

### Patch Changes

- [`942db6ca`](https://github.com/chakra-ui/zag/commit/942db6caf9f699d6af56929c835b10ae80cfbc85) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove toggle machine

- Updated dependencies [[`9a3a82f0`](https://github.com/chakra-ui/zag/commit/9a3a82f0b3738beda59c313fafd51360e6b0322f),
  [`942db6ca`](https://github.com/chakra-ui/zag/commit/942db6caf9f699d6af56929c835b10ae80cfbc85)]:
  - @zag-js/types@0.20.0
  - @zag-js/core@0.20.0
  - @zag-js/store@0.20.0

## 0.19.1

### Patch Changes

- Updated dependencies [[`3f0b6a19`](https://github.com/chakra-ui/zag/commit/3f0b6a19dcf9779846efb2bc093235299301bbdb)]:
  - @zag-js/core@0.19.1
  - @zag-js/store@0.19.1
  - @zag-js/types@0.19.1

## 0.19.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.19.0
  - @zag-js/store@0.19.0
  - @zag-js/types@0.19.0

## 0.18.0

### Patch Changes

- [`44df2f45`](https://github.com/chakra-ui/zag/commit/44df2f458ce7679afc7cb8ca8d72c17b758f1366) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Export PropTypes from react package for consistency

- Updated dependencies []:
  - @zag-js/core@0.18.0
  - @zag-js/store@0.18.0
  - @zag-js/types@0.18.0

## 0.17.0

### Patch Changes

- [`39b20b8c`](https://github.com/chakra-ui/zag/commit/39b20b8ccf49a23714b122d4879f6261c9507c16) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where spreading props on a `forwardRef` element show a
  `LegacyRef` error

- Updated dependencies []:
  - @zag-js/core@0.17.0
  - @zag-js/store@0.17.0
  - @zag-js/types@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.16.0
  - @zag-js/store@0.16.0
  - @zag-js/types@0.16.0

## 0.15.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.15.0
  - @zag-js/store@0.15.0
  - @zag-js/types@0.15.0

## 0.14.0

### Patch Changes

- [`522fbb74`](https://github.com/chakra-ui/zag/commit/522fbb74f5c85c946536a1f0b9972c5f8650f75c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `'use client'` annotation to react package for better RSC
  support

- Updated dependencies []:
  - @zag-js/core@0.14.0
  - @zag-js/store@0.14.0
  - @zag-js/types@0.14.0

## 0.13.0

### Patch Changes

- Updated dependencies [[`4a2d8b77`](https://github.com/chakra-ui/zag/commit/4a2d8b77d1e71ad6b6c10134bc4186db6e6c0414)]:
  - @zag-js/core@0.13.0
  - @zag-js/store@0.13.0
  - @zag-js/types@0.13.0

## 0.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.12.0
  - @zag-js/store@0.12.0
  - @zag-js/types@0.12.0

## 0.11.2

### Patch Changes

- [`0a2af673`](https://github.com/chakra-ui/zag/commit/0a2af67370de5ad4a4fd501f51c78aa76e6f3bf2) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Export missing types

- Updated dependencies []:
  - @zag-js/core@0.11.2
  - @zag-js/store@0.11.2
  - @zag-js/types@0.11.2

## 0.11.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.11.1
  - @zag-js/store@0.11.1
  - @zag-js/types@0.11.1

## 0.11.0

### Patch Changes

- [`4f371874`](https://github.com/chakra-ui/zag/commit/4f3718742dc88a2cd8726bdd889c9bbde94f5bce) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rebuild all packages using tsup

- Updated dependencies [[`4f371874`](https://github.com/chakra-ui/zag/commit/4f3718742dc88a2cd8726bdd889c9bbde94f5bce)]:
  - @zag-js/store@0.11.0
  - @zag-js/types@0.11.0
  - @zag-js/core@0.11.0

## 0.10.5

### Patch Changes

- [`622eea18`](https://github.com/chakra-ui/zag/commit/622eea1834d575d2ddd225e96121561b334597eb) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Fix an issue with type declarations

- Updated dependencies []:
  - @zag-js/core@0.10.5
  - @zag-js/store@0.10.5
  - @zag-js/types@0.10.5

## 0.10.4

### Patch Changes

- [`2e2524e9`](https://github.com/chakra-ui/zag/commit/2e2524e9cfdb829037da8073d7fc5ad895556672) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Declare solid-js, react and vue as external dependencies

- Updated dependencies []:
  - @zag-js/core@0.10.4
  - @zag-js/store@0.10.4
  - @zag-js/types@0.10.4

## 0.10.3

### Patch Changes

- [`c59a8dec`](https://github.com/chakra-ui/zag/commit/c59a8dec15ab57d218823bfe7af6d723972be6c7) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Use vite to build packages

- Updated dependencies [[`c59a8dec`](https://github.com/chakra-ui/zag/commit/c59a8dec15ab57d218823bfe7af6d723972be6c7)]:
  - @zag-js/core@0.10.3
  - @zag-js/store@0.10.3
  - @zag-js/types@0.10.3

## 0.10.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.10.2
  - @zag-js/store@0.10.2
  - @zag-js/types@0.10.2

## 0.10.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.10.1
  - @zag-js/store@0.10.1
  - @zag-js/types@0.10.1

## 0.10.0

### Patch Changes

- Updated dependencies [[`2a1fb4a0`](https://github.com/chakra-ui/zag/commit/2a1fb4a0740e6ad8e2902265e14597f087007675)]:
  - @zag-js/types@0.10.0
  - @zag-js/core@0.10.0
  - @zag-js/store@0.10.0

## 0.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.9.2
  - @zag-js/store@0.9.2
  - @zag-js/types@0.9.2

## 0.9.1

### Patch Changes

- [`8469daa1`](https://github.com/chakra-ui/zag/commit/8469daa15fd7f2c0a80869a8715b0342bd3c355f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Force release every package to fix regression

- Updated dependencies [[`8469daa1`](https://github.com/chakra-ui/zag/commit/8469daa15fd7f2c0a80869a8715b0342bd3c355f)]:
  - @zag-js/core@0.9.1
  - @zag-js/store@0.9.1
  - @zag-js/types@0.9.1

## 0.7.0

### Patch Changes

- Updated dependencies [[`413cdf18`](https://github.com/chakra-ui/zag/commit/413cdf180f718469c9c8b879a43aa4501d1ae59c)]:
  - @zag-js/core@0.7.0

## 0.5.0

### Patch Changes

- Updated dependencies [[`ec07ff35`](https://github.com/chakra-ui/zag/commit/ec07ff3590916ebcb4450b64207370ee2af9d3d1),
  [`54377b1c`](https://github.com/chakra-ui/zag/commit/54377b1c4ed85deb06453a00648b7c2c1f0c72df)]:
  - @zag-js/core@0.5.0
  - @zag-js/types@0.5.0

## 0.3.12

### Patch Changes

- Updated dependencies [[`30dbeb28`](https://github.com/chakra-ui/zag/commit/30dbeb282f7901c33518097a0e1dd9a857f7efb0)]:
  - @zag-js/core@0.2.12

## 0.3.11

### Patch Changes

- Updated dependencies [[`1e10b1f4`](https://github.com/chakra-ui/zag/commit/1e10b1f40016f5c9bdf0924a3470b9383c0dbce2)]:
  - @zag-js/core@0.2.11

## 0.3.10

### Patch Changes

- [`5277f653`](https://github.com/chakra-ui/zag/commit/5277f65311c46e5792f605021d58b3b7e7dc3eaa) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Update dependencies to latest versions

- Updated dependencies [[`5277f653`](https://github.com/chakra-ui/zag/commit/5277f65311c46e5792f605021d58b3b7e7dc3eaa)]:
  - @zag-js/store@0.2.8
  - @zag-js/core@0.2.10

## 0.3.9

### Patch Changes

- [`df27f257`](https://github.com/chakra-ui/zag/commit/df27f257f53d194013b528342d3d9aef994d0d5c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where react is always required due to direct dependency
  on `valtio`

- Updated dependencies [[`df27f257`](https://github.com/chakra-ui/zag/commit/df27f257f53d194013b528342d3d9aef994d0d5c)]:
  - @zag-js/core@0.2.9
  - @zag-js/store@0.2.7

## 0.3.8

### Patch Changes

- [`176e48ab`](https://github.com/chakra-ui/zag/commit/176e48ab72bc8b23d49ad71897fdc66c2bef526a) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Stabilize the `useSnapshot` hook to prevent maximum depth exceeded
  errors.

- Updated dependencies [[`28dd7680`](https://github.com/chakra-ui/zag/commit/28dd768067f153e1f142154c8a8ce9bbde3746e2)]:
  - @zag-js/store@0.2.6
  - @zag-js/core@0.2.8

## 0.3.7

### Patch Changes

- [`6957678d`](https://github.com/chakra-ui/zag/commit/6957678d2f00f4d219e791dffed91446e64211e7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Switch to `es2020` to support `import.meta.env`

- [`fef822b9`](https://github.com/chakra-ui/zag/commit/fef822b91a4a9dbfc3c1e8f88a89727a3231326a) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `style` to prop types in `normalizeProps`

- Updated dependencies [[`f7bb988a`](https://github.com/chakra-ui/zag/commit/f7bb988aaeda6c6caebe95823f4cd44baa0d5e78),
  [`6957678d`](https://github.com/chakra-ui/zag/commit/6957678d2f00f4d219e791dffed91446e64211e7),
  [`fef822b9`](https://github.com/chakra-ui/zag/commit/fef822b91a4a9dbfc3c1e8f88a89727a3231326a)]:
  - @zag-js/core@0.2.7
  - @zag-js/store@0.2.5
  - @zag-js/types@0.3.4

## 0.3.6

### Patch Changes

- [`f54d7b8e`](https://github.com/chakra-ui/zag/commit/f54d7b8e9d39e86483b6b04216911fe76aeba0cd) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `use` isn't exported from react

## 0.3.5

### Patch Changes

- [`88ccbbed`](https://github.com/chakra-ui/zag/commit/88ccbbed937acf10d4338e2c6d7f1e6b9eb538c8) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor store and react implementations to match latest `valtio`

- Updated dependencies [[`80de0b7c`](https://github.com/chakra-ui/zag/commit/80de0b7c7f888a254a3e1fec2da5338e235bc699),
  [`88ccbbed`](https://github.com/chakra-ui/zag/commit/88ccbbed937acf10d4338e2c6d7f1e6b9eb538c8)]:
  - @zag-js/core@0.2.6
  - @zag-js/store@0.2.4

## 0.3.4

### Patch Changes

- [#478](https://github.com/chakra-ui/zag/pull/478)
  [`6e6f0f4d`](https://github.com/chakra-ui/zag/commit/6e6f0f4d757b63b045af15639e7ae101c25514da) Thanks
  [@renovate](https://github.com/apps/renovate)! - fix(deps): update dependency proxy-compare to v2.4.0

- Updated dependencies [[`c1f609df`](https://github.com/chakra-ui/zag/commit/c1f609dfabbc31c296ebdc1e89480313130f832b),
  [`6e6f0f4d`](https://github.com/chakra-ui/zag/commit/6e6f0f4d757b63b045af15639e7ae101c25514da),
  [`c7e85e20`](https://github.com/chakra-ui/zag/commit/c7e85e20d4d08b56852768becf2fc5f7f4275dcc)]:
  - @zag-js/types@0.3.3
  - @zag-js/store@0.2.3
  - @zag-js/core@0.2.5

## 0.3.3

### Patch Changes

- [#462](https://github.com/chakra-ui/zag/pull/462)
  [`f8c47a2b`](https://github.com/chakra-ui/zag/commit/f8c47a2b4442bfadc4d98315a8c1ac4aa4020822) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Update packages to use explicit `exports` field in `package.json`

- Updated dependencies [[`4c98f016`](https://github.com/chakra-ui/zag/commit/4c98f016ae3d48b1b74f4dc8c302ef9a1c664260),
  [`f8c47a2b`](https://github.com/chakra-ui/zag/commit/f8c47a2b4442bfadc4d98315a8c1ac4aa4020822)]:
  - @zag-js/core@0.2.4
  - @zag-js/store@0.2.2
  - @zag-js/types@0.3.2

## 0.3.2

### Patch Changes

- [`9332f1ca`](https://github.com/chakra-ui/zag/commit/9332f1caf5122c16a3edb48e20664b04714d226c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Bump dependencies

- Updated dependencies [[`9d936614`](https://github.com/chakra-ui/zag/commit/9d93661439f10a550c154e9f290905d32e8f509b)]:
  - @zag-js/core@0.2.3
  - @zag-js/store@0.2.1

## 0.3.1

### Patch Changes

- [`396493b6`](https://github.com/chakra-ui/zag/commit/396493b6cb85ffed7172c60668f6f49a8ba8f755) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix ssr issue with `Portal` component

## 0.3.0

### Minor Changes

- [`5e68880c`](https://github.com/chakra-ui/zag/commit/5e68880c86f0d0dd486b1de6a22a718c8a8e48ca) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add new `Portal` component

## 0.2.2

### Patch Changes

- [`44feef0b`](https://github.com/chakra-ui/zag/commit/44feef0bdf312e27d6faf1aa8ab0ecff0281108c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Provide deep merge utility for nested context values

- [#390](https://github.com/chakra-ui/zag/pull/390)
  [`e328b306`](https://github.com/chakra-ui/zag/commit/e328b306bf06d151fff4907a7e8e1160f07af855) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove support for internal `hookSync` property.

- Updated dependencies [[`44feef0b`](https://github.com/chakra-ui/zag/commit/44feef0bdf312e27d6faf1aa8ab0ecff0281108c),
  [`810e7d85`](https://github.com/chakra-ui/zag/commit/810e7d85274a26e0fe76dbdb2829fd7ab7f982a6),
  [`e328b306`](https://github.com/chakra-ui/zag/commit/e328b306bf06d151fff4907a7e8e1160f07af855),
  [`65976dd5`](https://github.com/chakra-ui/zag/commit/65976dd51902b1c4a4460cd196467156a705a999)]:
  - @zag-js/core@0.2.2
  - @zag-js/types@0.3.1

## 0.2.1

### Patch Changes

- [#384](https://github.com/chakra-ui/zag/pull/384)
  [`4aa6955f`](https://github.com/chakra-ui/zag/commit/4aa6955fab7ff6fee8545dcf491576640c69c64e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve support for updating the internal machine options.

  Fix react controlled context.

- [#381](https://github.com/chakra-ui/zag/pull/381)
  [`21775db5`](https://github.com/chakra-ui/zag/commit/21775db5ac318b095f603e7030ec7645e104f663) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Omit undefined values passed in machine's context

- Updated dependencies [[`4aa6955f`](https://github.com/chakra-ui/zag/commit/4aa6955fab7ff6fee8545dcf491576640c69c64e)]:
  - @zag-js/core@0.2.1

## 0.2.0

### Minor Changes

- [#375](https://github.com/chakra-ui/zag/pull/375)
  [`9cb4e9de`](https://github.com/chakra-ui/zag/commit/9cb4e9de28a3c6666860bc068c86be67a3b1a2ca) Thanks
  [@darrylblake](https://github.com/darrylblake)! - Ensures code is transpiled with `es2019` target for environments
  that don't support `es2020` and up, i.e. Cypress.

### Patch Changes

- Updated dependencies [[`9cb4e9de`](https://github.com/chakra-ui/zag/commit/9cb4e9de28a3c6666860bc068c86be67a3b1a2ca)]:
  - @zag-js/core@0.2.0
  - @zag-js/store@0.2.0
  - @zag-js/types@0.3.0

## 0.1.18

### Patch Changes

- [`ca6c557c`](https://github.com/chakra-ui/zag/commit/ca6c557cacb9cf575187c2c0885d608c3f6d7b63) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Deprecate support for React 17 by switching to React 18's
  `useSyncExternalStore`. This enables us to ship ES Module only.

- [`52552156`](https://github.com/chakra-ui/zag/commit/52552156ded1b00f873576f52b11d0414f5dfee7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Force new release

- Updated dependencies [[`52552156`](https://github.com/chakra-ui/zag/commit/52552156ded1b00f873576f52b11d0414f5dfee7)]:
  - @zag-js/core@0.1.12
  - @zag-js/store@0.1.4
  - @zag-js/types@0.2.7

## 0.1.17

### Patch Changes

- [#325](https://github.com/chakra-ui/zag/pull/325)
  [`c0cc303e`](https://github.com/chakra-ui/zag/commit/c0cc303e9824ea395c06d9faa699d23e19ef6538) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Switch packages to use ESM and `type=module`

- Updated dependencies [[`61c11646`](https://github.com/chakra-ui/zag/commit/61c116467c1758bdda7efe1f27d4ed26e7d44624),
  [`c0cc303e`](https://github.com/chakra-ui/zag/commit/c0cc303e9824ea395c06d9faa699d23e19ef6538)]:
  - @zag-js/core@0.1.11
  - @zag-js/store@0.1.3
  - @zag-js/types@0.2.6

## 0.1.16

### Patch Changes

- [`55e6a55c`](https://github.com/chakra-ui/zag/commit/55e6a55c37a60eea5caa446270cd1f6012d7363d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Bump all packages

- Updated dependencies [[`ce97956c`](https://github.com/chakra-ui/zag/commit/ce97956c0586ce842f7b082dd71cc6d68909ad58),
  [`55e6a55c`](https://github.com/chakra-ui/zag/commit/55e6a55c37a60eea5caa446270cd1f6012d7363d)]:
  - @zag-js/core@0.1.10
  - @zag-js/store@0.1.2
  - @zag-js/types@0.2.5

## 0.1.15

### Patch Changes

- Updated dependencies [[`1d30333e`](https://github.com/chakra-ui/zag/commit/1d30333e0d3011707950adab26878cde9ed1c242)]:
  - @zag-js/types@0.2.4

## 0.1.14

### Patch Changes

- [#224](https://github.com/chakra-ui/zag/pull/224)
  [`b7eb3f20`](https://github.com/chakra-ui/zag/commit/b7eb3f204cda6ac913b66787c27942294abfb0ee) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Update framework dependencies

## 0.1.13

### Patch Changes

- [`2a2566b8`](https://github.com/chakra-ui/zag/commit/2a2566b8be1441ae98215bec594e4c996f3b8aaf) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Trigger new version due to changes in build chain

- Updated dependencies [[`2a2566b8`](https://github.com/chakra-ui/zag/commit/2a2566b8be1441ae98215bec594e4c996f3b8aaf)]:
  - @zag-js/core@0.1.9
  - @zag-js/store@0.1.1
  - @zag-js/types@0.2.3

## 0.1.12

### Patch Changes

- [#197](https://github.com/chakra-ui/zag/pull/197)
  [`4ea550d9`](https://github.com/chakra-ui/zag/commit/4ea550d9983e0d20af123481f256cc5cf03d2358) Thanks
  [@anubra266](https://github.com/anubra266)! - Remove `useSetup` hook

* [#191](https://github.com/chakra-ui/zag/pull/191)
  [`66cb9c99`](https://github.com/chakra-ui/zag/commit/66cb9c998662fd049590d51cfdcd79f03e2f582b) Thanks
  [@anubra266](https://github.com/anubra266)! - Move setup step to `useService` hook

* Updated dependencies [[`c5872be2`](https://github.com/chakra-ui/zag/commit/c5872be2fe057675fb8c7c64ed2c10b99daf697e)]:
  - @zag-js/core@0.1.8

## 0.1.11

### Patch Changes

- [`a2ae60d9`](https://github.com/chakra-ui/zag/commit/a2ae60d991e73fc3a6758272360dceef577e5bda) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix prop types of element

## 0.1.10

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

* [`664e61f9`](https://github.com/chakra-ui/zag/commit/664e61f94844f0405b7e646e4a30b8f0f737f21c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Bump `@types/react`

- [`3a53a1e9`](https://github.com/chakra-ui/zag/commit/3a53a1e97306a9fedf1706b95f8e38b03750c2f3) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor to use local `@zag-js/store` package

- Updated dependencies [[`1abed11b`](https://github.com/chakra-ui/zag/commit/1abed11bda7fc56fd3f77c3b842e89a934ee3253),
  [`3a53a1e9`](https://github.com/chakra-ui/zag/commit/3a53a1e97306a9fedf1706b95f8e38b03750c2f3),
  [`3a53a1e9`](https://github.com/chakra-ui/zag/commit/3a53a1e97306a9fedf1706b95f8e38b03750c2f3)]:
  - @zag-js/core@0.1.7
  - @zag-js/store@0.1.0

## 0.1.9

### Patch Changes

- [#142](https://github.com/chakra-ui/zag/pull/142)
  [`ce2fbfb5`](https://github.com/chakra-ui/zag/commit/ce2fbfb527472d002af72ffdd27552df21733d59) Thanks
  [@renovate](https://github.com/apps/renovate)! - chore(deps): update dependency react to v18.2.0

## 0.1.8

### Patch Changes

- Updated dependencies [[`5982d826`](https://github.com/chakra-ui/zag/commit/5982d826126a7b83252fcd0b0479079fccb62189)]:
  - @zag-js/core@0.1.6

## 0.1.7

### Patch Changes

- [`3e920136`](https://github.com/chakra-ui/zag/commit/3e920136c537445a36cf0d04045de1d8ff037ecf) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose type utilities to frameworks

* [`9ebe6b45`](https://github.com/chakra-ui/zag/commit/9ebe6b455bfc1b7bf1ad8f770d70ea7656b6c1fe) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove unneeded `Promise.resolve(...)`

* Updated dependencies [[`0d3065e9`](https://github.com/chakra-ui/zag/commit/0d3065e94d707d3161d901576421beae66c32aba),
  [`587cbec9`](https://github.com/chakra-ui/zag/commit/587cbec9b32ee9e8faef5ceeefb779231b152018)]:
  - @zag-js/core@0.1.5

## 0.1.6

### Patch Changes

- [#89](https://github.com/chakra-ui/zag/pull/89)
  [`a71d5d2a`](https://github.com/chakra-ui/zag/commit/a71d5d2a984e4293ebeb55944e27df20492ad1c0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add incremental support for shadow root in machines

- Updated dependencies [[`bcf247f1`](https://github.com/chakra-ui/zag/commit/bcf247f18afa5413a7b008f5ab5cbd3665350cb9),
  [`a71d5d2a`](https://github.com/chakra-ui/zag/commit/a71d5d2a984e4293ebeb55944e27df20492ad1c0)]:
  - @zag-js/core@0.1.4

## 0.1.5

### Patch Changes

- Updated dependencies [[`46ef565`](https://github.com/chakra-ui/zag/commit/46ef5659a855a382af1e5b0e24d35d03466cfb22)]:
  - @zag-js/core@0.1.3

## 0.1.4

### Patch Changes

- Updated dependencies [[`3f715bd`](https://github.com/chakra-ui/zag/commit/3f715bdc4f52cdbf71ce9a22a3fc20d31c5fea89)]:
  - @zag-js/core@0.1.2

## 0.1.3

### Patch Changes

- [`46ae0bb`](https://github.com/chakra-ui/zag/commit/46ae0bb7a520cb0ba04ff15fa8b202406d202eb1) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where controlled context doesn't get initialized in ssr

## 0.1.2

### Patch Changes

- Updated dependencies [[`8ef855e`](https://github.com/chakra-ui/zag/commit/8ef855efdf8aaca4355c816cc446bc745e34ec54)]:
  - @zag-js/core@0.1.1

## 0.1.1

### Patch Changes

- [`3e145c1`](https://github.com/chakra-ui/zag/commit/3e145c185d598766aae420f724c7759390cb0404) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Export `mergeProps` utility from framework packages

## 0.1.0

### Minor Changes

- [`157aadc`](https://github.com/chakra-ui/zag/commit/157aadc3ac572d2289432efe32ae3f15a2be4ad1) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Initial release

### Patch Changes

- Updated dependencies [[`157aadc`](https://github.com/chakra-ui/zag/commit/157aadc3ac572d2289432efe32ae3f15a2be4ad1)]:
  - @zag-js/core@0.1.0
