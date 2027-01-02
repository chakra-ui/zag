# @zag-js/preact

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
  [`cd6e6d3`](https://github.com/chakra-ui/zag/commit/cd6e6d3780cac428242c4266fc37009ef5e75159) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Register each machine while it runs, so
  `subscribeMachines` from `@zag-js/core` hears it and its changes.

  - Fix the file upload's `directory` prop not turning on folder picking.

- Updated dependencies [[`d2eea73`](https://github.com/chakra-ui/zag/commit/d2eea73a92378e76e6202d1464610dc47e3419e5),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6)]:
  - @zag-js/core@2.0.0-next.5
  - @zag-js/types@2.0.0-next.5
  - @zag-js/utils@2.0.0-next.5

## 2.0.0-next.4

### Major Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`d6089c3`](https://github.com/chakra-ui/zag/commit/d6089c3f31a0952f7f35a0b8c08427770b43aac9) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Require Preact 11. The adapter no longer
  depends on `preact/compat`, so apps without compat no longer bundle it.

  ```sh
  npm install preact@^11
  ```

  - Keep `send`, `prop`, `context`, `computed`, `refs` and `getStatus` stable across renders, so they're safe in effect
    dependencies.

  - Compare bindable values with `Object.is` by default, like the other adapters.

  - Type prop getters with Preact's HTML attributes, without signals, so they spread onto any element.

  - Fix characters getting dropped when typing fast into an input whose value a machine syncs, such as combobox or
    tags-input.

  - Fix a machine reading a stale value when several events arrive before the next render.

  - Fix a duplicate, unpositioned popup after hydration. `Portal` renders nothing on the server and mounts right after
    hydration.

## 1.49.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@2.0.0-next.4
  - @zag-js/types@2.0.0-next.4
  - @zag-js/utils@2.0.0-next.4

## 2.0.0-next.3

- @zag-js/core@1.49.1
- @zag-js/store@1.49.1
- @zag-js/types@1.49.1
- @zag-js/utils@1.49.1

## 1.49.0

### Patch Changes

- Updated dependencies [[`e9254a1`](https://github.com/chakra-ui/zag/commit/e9254a1b7d0f86b95b33c25c1488abd5f36b477c)]:
  - @zag-js/types@1.49.0
  - @zag-js/core@1.49.0
  - @zag-js/store@1.49.0
  - @zag-js/utils@1.49.0

## 1.48.0

### Patch Changes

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
  [@segunadebayo](https://github.com/segunadebayo)! - Fix portalled content failing to render, throwing
  `Cannot read properties of undefined (reading '__H')`. This affected every component that portals, including dialog,
  popover, menu, select and tooltip.

  `Portal` imported hooks from `preact/compat`. Bundlers commonly give compat its own copy of the hooks registry, so
  those hooks ran with no current component. Hooks now come from `preact/hooks`. `useSyncExternalStore` had the same
  exposure and is implemented directly on `preact/hooks` instead of re-exported, with no change in behaviour.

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

- [#3094](https://github.com/chakra-ui/zag/pull/3094)
  [`ad426d3`](https://github.com/chakra-ui/zag/commit/ad426d3efdfb11d7d8e457c6aac3708116ad7b1c) Thanks
  [@aleclarson](https://github.com/aleclarson)! - Avoid bundling @zag-js/utils and remove unused proxy-compare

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

## 1.39.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.39.1
  - @zag-js/store@1.39.1
  - @zag-js/types@1.39.1

## 1.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.39.0
  - @zag-js/store@1.39.0
  - @zag-js/types@1.39.0

## 1.38.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.38.2
  - @zag-js/store@1.38.2
  - @zag-js/types@1.38.2

## 1.38.1

### Patch Changes

- Updated dependencies [[`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6)]:
  - @zag-js/core@1.38.1
  - @zag-js/store@1.38.1
  - @zag-js/types@1.38.1

## 1.38.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.38.0
  - @zag-js/store@1.38.0
  - @zag-js/types@1.38.0

## 1.37.0

### Patch Changes

- [`67aa14b`](https://github.com/chakra-ui/zag/commit/67aa14b89dc88997fee520cfeaf6934ca45f9fb8) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix Fast Refresh lifecycle edge cases where machine cleanup could
  hydrate from stale state and skip expected effect re-application.
- Updated dependencies []:
  - @zag-js/core@1.37.0
  - @zag-js/store@1.37.0
  - @zag-js/types@1.37.0

## 1.36.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.36.0
  - @zag-js/store@1.36.0
  - @zag-js/types@1.36.0

## 1.35.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.35.3
  - @zag-js/store@1.35.3
  - @zag-js/types@1.35.3

## 1.35.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.35.2
  - @zag-js/store@1.35.2
  - @zag-js/types@1.35.2

## 1.35.1

### Patch Changes

- Updated dependencies [[`2ab725f`](https://github.com/chakra-ui/zag/commit/2ab725f6cb4631dc8d790a3da53f8fb7713e7ec1)]:
  - @zag-js/core@1.35.1
  - @zag-js/store@1.35.1
  - @zag-js/types@1.35.1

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

## 1.34.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.34.1
  - @zag-js/store@1.34.1
  - @zag-js/types@1.34.1

## 1.34.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.34.0
  - @zag-js/store@1.34.0
  - @zag-js/types@1.34.0

## 1.33.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.33.1
  - @zag-js/store@1.33.1
  - @zag-js/types@1.33.1

## 1.33.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.33.0
  - @zag-js/store@1.33.0
  - @zag-js/types@1.33.0

## 1.32.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.32.0
  - @zag-js/store@1.32.0
  - @zag-js/types@1.32.0

## 1.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.31.1
  - @zag-js/store@1.31.1
  - @zag-js/types@1.31.1

## 1.31.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.31.0
  - @zag-js/store@1.31.0
  - @zag-js/types@1.31.0

## 1.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.30.0
  - @zag-js/store@1.30.0
  - @zag-js/types@1.30.0

## 1.29.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.29.1
  - @zag-js/store@1.29.1
  - @zag-js/types@1.29.1

## 1.29.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.29.0
  - @zag-js/store@1.29.0
  - @zag-js/types@1.29.0

## 1.28.0

### Patch Changes

- Updated dependencies [[`3e55dac`](https://github.com/chakra-ui/zag/commit/3e55dac84f37741cfef965fb6ae7e43d2860f3d5)]:
  - @zag-js/store@1.28.0
  - @zag-js/core@1.28.0
  - @zag-js/types@1.28.0

## 1.27.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.27.1
  - @zag-js/store@1.27.1
  - @zag-js/types@1.27.1

## 1.27.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.27.0
  - @zag-js/store@1.27.0
  - @zag-js/types@1.27.0

## 1.26.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.26.5
  - @zag-js/store@1.26.5
  - @zag-js/types@1.26.5

## 1.26.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.26.4
  - @zag-js/store@1.26.4
  - @zag-js/types@1.26.4

## 1.26.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.26.3
  - @zag-js/store@1.26.3
  - @zag-js/types@1.26.3

## 1.26.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.26.2
  - @zag-js/store@1.26.2
  - @zag-js/types@1.26.2

## 1.26.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.26.1
  - @zag-js/store@1.26.1
  - @zag-js/types@1.26.1

## 1.26.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.26.0
  - @zag-js/store@1.26.0
  - @zag-js/types@1.26.0

## 1.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.25.0
  - @zag-js/store@1.25.0
  - @zag-js/types@1.25.0

## 1.24.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.24.2
  - @zag-js/store@1.24.2
  - @zag-js/types@1.24.2

## 1.24.1

### Patch Changes

- Updated dependencies [[`ab0d4f7`](https://github.com/chakra-ui/zag/commit/ab0d4f73d6ca0571cb09ebad5bf724fe81e94ef8)]:
  - @zag-js/core@1.24.1
  - @zag-js/store@1.24.1
  - @zag-js/types@1.24.1

## 1.24.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.24.0
  - @zag-js/store@1.24.0
  - @zag-js/types@1.24.0

## 1.23.0

### Patch Changes

- Updated dependencies [[`50391e1`](https://github.com/chakra-ui/zag/commit/50391e11eb7f9af1f23f44661a8bc522c591175c)]:
  - @zag-js/core@1.23.0
  - @zag-js/store@1.23.0
  - @zag-js/types@1.23.0

## 1.22.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.22.1
  - @zag-js/store@1.22.1
  - @zag-js/types@1.22.1

## 1.22.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.22.0
  - @zag-js/store@1.22.0
  - @zag-js/types@1.22.0

## 1.21.9

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.9
  - @zag-js/store@1.21.9
  - @zag-js/types@1.21.9

## 1.21.8

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.8
  - @zag-js/store@1.21.8
  - @zag-js/types@1.21.8

## 1.21.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.7
  - @zag-js/store@1.21.7
  - @zag-js/types@1.21.7

## 1.21.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.6
  - @zag-js/store@1.21.6
  - @zag-js/types@1.21.6

## 1.21.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.5
  - @zag-js/store@1.21.5
  - @zag-js/types@1.21.5

## 1.21.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.4
  - @zag-js/store@1.21.4
  - @zag-js/types@1.21.4

## 1.21.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.3
  - @zag-js/store@1.21.3
  - @zag-js/types@1.21.3

## 1.21.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.2
  - @zag-js/store@1.21.2
  - @zag-js/types@1.21.2

## 1.21.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.1
  - @zag-js/store@1.21.1
  - @zag-js/types@1.21.1

## 1.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.21.0
  - @zag-js/store@1.21.0
  - @zag-js/types@1.21.0

## 1.20.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.20.1
  - @zag-js/store@1.20.1
  - @zag-js/types@1.20.1

## 1.20.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.20.0
  - @zag-js/store@1.20.0
  - @zag-js/types@1.20.0

## 1.19.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.19.0
  - @zag-js/store@1.19.0
  - @zag-js/types@1.19.0

## 1.18.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.18.5
  - @zag-js/store@1.18.5
  - @zag-js/types@1.18.5

## 1.18.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.18.4
  - @zag-js/store@1.18.4
  - @zag-js/types@1.18.4

## 1.18.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.18.3
  - @zag-js/store@1.18.3
  - @zag-js/types@1.18.3

## 1.18.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.18.2
  - @zag-js/store@1.18.2
  - @zag-js/types@1.18.2

## 1.18.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.18.1
  - @zag-js/store@1.18.1
  - @zag-js/types@1.18.1

## 1.18.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.18.0
  - @zag-js/store@1.18.0
  - @zag-js/types@1.18.0

## 1.17.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.17.4
  - @zag-js/store@1.17.4
  - @zag-js/types@1.17.4

## 1.17.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.17.3
  - @zag-js/store@1.17.3
  - @zag-js/types@1.17.3

## 1.17.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.17.2
  - @zag-js/store@1.17.2
  - @zag-js/types@1.17.2

## 1.17.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.17.1
  - @zag-js/store@1.17.1
  - @zag-js/types@1.17.1

## 1.17.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.17.0
  - @zag-js/store@1.17.0
  - @zag-js/types@1.17.0

## 1.16.0

### Patch Changes

- Updated dependencies [[`6f6c8f3`](https://github.com/chakra-ui/zag/commit/6f6c8f329d9eb9d9889eff4317c84a4f41d4bfb2)]:
  - @zag-js/types@1.16.0
  - @zag-js/core@1.16.0
  - @zag-js/store@1.16.0

## 1.15.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.7
  - @zag-js/store@1.15.7
  - @zag-js/types@1.15.7

## 1.15.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.6
  - @zag-js/store@1.15.6
  - @zag-js/types@1.15.6

## 1.15.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.5
  - @zag-js/store@1.15.5
  - @zag-js/types@1.15.5

## 1.15.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.4
  - @zag-js/store@1.15.4
  - @zag-js/types@1.15.4

## 1.15.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.3
  - @zag-js/store@1.15.3
  - @zag-js/types@1.15.3

## 1.15.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.2
  - @zag-js/store@1.15.2
  - @zag-js/types@1.15.2

## 1.15.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.1
  - @zag-js/store@1.15.1
  - @zag-js/types@1.15.1

## 1.15.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.15.0
  - @zag-js/store@1.15.0
  - @zag-js/types@1.15.0

## 1.14.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.14.0
  - @zag-js/store@1.14.0
  - @zag-js/types@1.14.0

## 1.13.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.13.1
  - @zag-js/store@1.13.1
  - @zag-js/types@1.13.1

## 1.13.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.13.0
  - @zag-js/store@1.13.0
  - @zag-js/types@1.13.0

## 1.12.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.12.4
  - @zag-js/store@1.12.4
  - @zag-js/types@1.12.4

## 1.12.3

### Patch Changes

- [`1442580`](https://github.com/chakra-ui/zag/commit/1442580a57113cd35f39feba89eebf2b9d0837fd) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove `react` and `react-dom` from peerDeps.

- Updated dependencies []:
  - @zag-js/core@1.12.3
  - @zag-js/store@1.12.3
  - @zag-js/types@1.12.3

## 1.12.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.12.2
  - @zag-js/store@1.12.2
  - @zag-js/types@1.12.2

## 1.12.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.12.1
  - @zag-js/store@1.12.1
  - @zag-js/types@1.12.1

## 1.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.12.0
  - @zag-js/store@1.12.0
  - @zag-js/types@1.12.0

## 1.11.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.11.0
  - @zag-js/store@1.11.0
  - @zag-js/types@1.11.0

## 1.10.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.10.0
  - @zag-js/store@1.10.0
  - @zag-js/types@1.10.0

## 1.9.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.9.3
  - @zag-js/store@1.9.3
  - @zag-js/types@1.9.3

## 1.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.9.2
  - @zag-js/store@1.9.2
  - @zag-js/types@1.9.2

## 1.9.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.9.1
  - @zag-js/store@1.9.1
  - @zag-js/types@1.9.1

## 1.9.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.9.0
  - @zag-js/store@1.9.0
  - @zag-js/types@1.9.0

## 1.8.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.8.2
  - @zag-js/store@1.8.2
  - @zag-js/types@1.8.2

## 1.8.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.8.1
  - @zag-js/store@1.8.1
  - @zag-js/types@1.8.1

## 1.8.0

### Patch Changes

- [`66f7828`](https://github.com/chakra-ui/zag/commit/66f7828541102fcf4f0fba05bb241e20a5ed45cb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - [Internal] Support `ref` and `cleanup` on bindable function to
  help create using state compositions

- Updated dependencies [[`66f7828`](https://github.com/chakra-ui/zag/commit/66f7828541102fcf4f0fba05bb241e20a5ed45cb)]:
  - @zag-js/core@1.8.0
  - @zag-js/store@1.8.0
  - @zag-js/types@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.7.0
  - @zag-js/store@1.7.0
  - @zag-js/types@1.7.0

## 1.6.2

### Patch Changes

- [#2377](https://github.com/chakra-ui/zag/pull/2377)
  [`e5ba28a`](https://github.com/chakra-ui/zag/commit/e5ba28a01ccab8afa2f11a82b67031a82e2675f5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Ensure machine has started before processing events.

- Updated dependencies []:
  - @zag-js/core@1.6.2
  - @zag-js/store@1.6.2
  - @zag-js/types@1.6.2

## 1.6.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.6.1
  - @zag-js/store@1.6.1
  - @zag-js/types@1.6.1

## 1.6.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.6.0
  - @zag-js/store@1.6.0
  - @zag-js/types@1.6.0

## 1.5.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.5.0
  - @zag-js/store@1.5.0
  - @zag-js/types@1.5.0

## 1.4.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.4.2
  - @zag-js/store@1.4.2
  - @zag-js/types@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.4.1
  - @zag-js/store@1.4.1
  - @zag-js/types@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.4.0
  - @zag-js/store@1.4.0
  - @zag-js/types@1.4.0

## 1.3.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.3.3
  - @zag-js/store@1.3.3
  - @zag-js/types@1.3.3

## 1.3.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.3.2
  - @zag-js/store@1.3.2
  - @zag-js/types@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.3.1
  - @zag-js/store@1.3.1
  - @zag-js/types@1.3.1

## 1.3.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.3.0
  - @zag-js/store@1.3.0
  - @zag-js/types@1.3.0

## 1.2.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.2.1
  - @zag-js/store@1.2.1
  - @zag-js/types@1.2.1

## 1.2.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.2.0
  - @zag-js/store@1.2.0
  - @zag-js/types@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.1.0
  - @zag-js/store@1.1.0
  - @zag-js/types@1.1.0

## 1.0.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.0.2
  - @zag-js/store@1.0.2
  - @zag-js/types@1.0.2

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

- [`7d2d196`](https://github.com/chakra-ui/zag/commit/7d2d196c6d784ed6d0d384cfae7ec619d006d0b4) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Initial release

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

- Updated dependencies []:
  - @zag-js/core@0.32.0
  - @zag-js/store@0.32.0
  - @zag-js/types@0.32.0
