# @zag-js/number-flow

## 2.0.0-next.10

### Patch Changes

- Updated dependencies [[`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4),
  [`0166ec9`](https://github.com/chakra-ui/zag/commit/0166ec92531d4ed19e60e4528c2ba657ed56a929),
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4)]:
  - @zag-js/dom-query@2.0.0-next.10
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
  [`79e1a41`](https://github.com/chakra-ui/zag/commit/79e1a4176e937a36c6d7da071f6cfb0f0e4631ac) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Remove `defaultValue`, `onValueChange`
  and `api.setValue`. Pass `value` from your own state.

  - **Breaking:** Replace `trend` and `continuous` with `spinMode`: `"auto"` (default) rolls every digit the way the
    value moved, `"shorter"` takes each digit's shortest path, `"increasing"` and `"decreasing"` always roll one way,
    and `"continuous"` spins through every value in between.

  - **Breaking:** Replace `live` with `aria-live`: `"off"` (default), `"polite"` or `"assertive"`.

  - **Breaking:** Move `stagger` to `spinTiming.stagger`.

  - **Breaking:** Rename `onAnimationStart` and `onAnimationComplete` to `onSpinStart` and `onSpinEnd`,
    `AnimationDetails` to `SpinDetails`, and `api.animating` to `api.spinning`. The root's `data-state` is `"spinning"`
    instead of `"rolling"`.

  - **Breaking:** Remove `respectMotionPreference`. The roll always snaps when the user prefers reduced motion.

  - **Breaking:** Remove `api.digitGlyphs`. Each cell in `api.digitCells` already carries its glyph.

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

### Minor Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`d6089c3`](https://github.com/chakra-ui/zag/commit/d6089c3f31a0952f7f35a0b8c08427770b43aac9) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Grow or shrink digits and symbols in place while they
  fade in or out (e.g. `999` to `1,000`), and roll new digits in by one step.

  - Apply `transformTiming` to enter and exit transitions. It had no effect before.

  - Default rolls and transitions to a spring-like easing over `900ms`.

  - Add `data-entering` and `data-exiting` to digits and symbols while they animate.

  - Fix digits going blank during rapid updates.

  - Fix reordering `formatOptions` keys restarting the format update.

### Patch Changes

- Updated dependencies [[`a80b307`](https://github.com/chakra-ui/zag/commit/a80b307d3d81c1b1ee22cd1049343dbc2f877633)]:
  - @zag-js/dom-query@2.0.0-next.4
  - @zag-js/core@2.0.0-next.4
  - @zag-js/i18n-utils@2.0.0-next.4
  - @zag-js/anatomy@2.0.0-next.4
  - @zag-js/types@2.0.0-next.4
  - @zag-js/utils@2.0.0-next.4

## 2.0.0-next.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@2.0.0-next.3
  - @zag-js/core@2.0.0-next.3
  - @zag-js/types@2.0.0-next.3
  - @zag-js/utils@2.0.0-next.3
  - @zag-js/dom-query@2.0.0-next.3
  - @zag-js/i18n-utils@2.0.0-next.3

## 2.0.0-next.2

### Minor Changes

- [#3252](https://github.com/chakra-ui/zag/pull/3252)
  [`b819c61`](https://github.com/chakra-ui/zag/commit/b819c61b43abf3f2b6671ceea229ee4e0b8d988c) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Add `@zag-js/number-flow`, a state machine for animating
  a value change by rolling each digit to its new value. Use it for prices, scores, and live metrics, where a number
  changing is worth noticing.

  Formatting goes through `Intl.NumberFormat`, so currency, percent, and non-Latin numeral systems work out of the box.
  Digits are keyed by decimal place, so `999` to `1000` adds one digit instead of re-keying the rest mid-roll.

  Unlike most machines, a digit is not one element. You render `api.digitCells` as a strip of `0-9` inside each digit,
  and the machine translates the strip so the right cell lands in view.

  Parts: `root`, `valueText`, `digit`, `digitTrack`, `digitCell`, `symbol`.

### Patch Changes

- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`06ddeb3`](https://github.com/chakra-ui/zag/commit/06ddeb3a01fb418cdfcb583b5e7e2308cc378b05),
  [`6d57458`](https://github.com/chakra-ui/zag/commit/6d57458038a2e05a93a162948c0260d423560f17),
  [`734b5e8`](https://github.com/chakra-ui/zag/commit/734b5e8e43f03402f5c3d0c283a79d4615e4868b),
  [`e8b99d2`](https://github.com/chakra-ui/zag/commit/e8b99d2af940821a1ff34d086d5f0910c187ec4f),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb)]:
  - @zag-js/dom-query@2.0.0-next.2
  - @zag-js/core@2.0.0-next.2
  - @zag-js/types@2.0.0-next.2
  - @zag-js/utils@2.0.0-next.2
  - @zag-js/i18n-utils@2.0.0-next.2
  - @zag-js/anatomy@2.0.0-next.2
