# @zag-js/vanilla

## 2.0.0-next.10

### Patch Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`913a08b`](https://github.com/chakra-ui/zag/commit/913a08b66833e4b84c5b90c2eef9dd0fefab7518) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix a string `children` prop being rendered as HTML
  instead of text, which let user content run scripts.

  - Fix `mergeProps` dropping the machine's handler when yours is written in camelCase, like `onClick`.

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

  - Resolve props once until the props object changes, instead of on every `prop()` read. Getters still resolve each
    read.

  - Fix events sent before `start()` being dropped. They now run once the machine starts.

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
  [@github-actions](https://github.com/apps/github-actions)! - - Shrink the adapter by about a third and drop the
  `@zag-js/store` dependency.

  - Publish once per tick instead of once per changed value.

  - Keep one listener per event type in `spreadProps` instead of re-adding them on each render.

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

- [#3557](https://github.com/chakra-ui/zag/pull/3557)
  [`669fbf7`](https://github.com/chakra-ui/zag/commit/669fbf79b1818b40fa72387f60c0d3553a8d4268) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix `updateProps` slowing down with every call and overflowing
  the stack in long-lived machines.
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

### Minor Changes

- [`83afd32`](https://github.com/chakra-ui/zag/commit/83afd32b2037c36abf431368f0a8d2f4c429bc58) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `spreadProps` replacing the whole `style` attribute, which
  wiped inline styles set on the element by other code (like the layer stack's `--layer-index` or popper's `--x`/`--y`).

  `normalizeProps` and `mergeProps` now return `style` as an object instead of a CSS string, and `spreadProps` applies
  it property by property. Use the exported `toStyleString` if you need the string form.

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
- Updated dependencies [[`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f)]:
  - @zag-js/core@1.41.0
  - @zag-js/store@1.41.0
  - @zag-js/types@1.41.0
  - @zag-js/utils@1.41.0

## 1.40.0

### Patch Changes

- [#3063](https://github.com/chakra-ui/zag/pull/3063)
  [`841296f`](https://github.com/chakra-ui/zag/commit/841296f7f0b64e33175d00ca877333ea5a345023) Thanks
  [@kraus-milan](https://github.com/kraus-milan)! - Machine: Do not use `{}` instead of `undefined` and `null` computed
  value (fixes `accept="[object Object]"` in File Upload with `accept: undefined`)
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

- Updated dependencies []:
  - @zag-js/core@1.37.0
  - @zag-js/store@1.37.0
  - @zag-js/types@1.37.0
  - @zag-js/utils@1.37.0

## 1.36.0

### Patch Changes

- [#3019](https://github.com/chakra-ui/zag/pull/3019)
  [`4c851ea`](https://github.com/chakra-ui/zag/commit/4c851ead1ee6d35349a9e257be15e31fd79a1292) Thanks
  [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - **Machine**: Fix handling of controlled mode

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

- [#2984](https://github.com/chakra-ui/zag/pull/2984)
  [`66ee343`](https://github.com/chakra-ui/zag/commit/66ee343b0e50fc823dc11b26138731f6023f6f6a) Thanks
  [@jramke](https://github.com/jramke)! - Updated vanilla mergeProps function to make sure the style prop is always a
  string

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

- [#2917](https://github.com/chakra-ui/zag/pull/2917)
  [`8a1d1f3`](https://github.com/chakra-ui/zag/commit/8a1d1f3560cb1d8b1dffb8efab22747004b03d96) Thanks
  [@jramke](https://github.com/jramke)! - - Fix issue where vanilla machines do not have the option to change their
  props during runtime.
  - Fix issue where some `aria-` attributes were toggled as boolean attributes and not as attributes with value strings.
- Updated dependencies []:
  - @zag-js/core@1.33.0
  - @zag-js/store@1.33.0
  - @zag-js/types@1.33.0
  - @zag-js/utils@1.33.0

## 1.32.0

### Minor Changes

- [`19975c3`](https://github.com/chakra-ui/zag/commit/19975c3e49bceefdedbd78c400bdf0aae0c9ed18) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Initial release of the vanilla JavaScript adapter for Zag.js.
  - `VanillaMachine` - Class-based wrapper for zag machines with start/stop lifecycle
  - `normalizeProps` - Converts React-style props to vanilla DOM attributes
  - `spreadProps` - Spreads props onto DOM elements with event listener management

  ```typescript
  import { VanillaMachine, normalizeProps, spreadProps } from "@zag-js/vanilla"
  import * as toggle from "@zag-js/toggle"

  const machine = new VanillaMachine(toggle.machine, { id: "toggle" })
  machine.start()

  const api = toggle.connect(machine.service, normalizeProps)
  spreadProps(buttonEl, api.buttonProps)

  machine.stop()
  ```

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@1.32.0
  - @zag-js/store@1.32.0
  - @zag-js/types@1.32.0
  - @zag-js/utils@1.32.0
