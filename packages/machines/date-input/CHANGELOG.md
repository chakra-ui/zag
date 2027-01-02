# @zag-js/date-input

## 2.0.0-next.10

### Minor Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`0ecb2e2`](https://github.com/chakra-ui/zag/commit/0ecb2e23969f452a3d759186a48119c1ed9e8eb4) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Block the form submit while a date is partly filled,
  and focus the empty segment.

  - Add support for pasting a full date the way the locale writes it, such as `12/25/2024`.

  - Fix Enter not submitting the form, or submitting the previous date while a segment is still being typed.

  - Fix pasting changing a read-only date, resetting the time, or ignoring the field's calendar.

  - Fix typing a separator, such as `1/5/2024`, not moving to the next segment.

  - Fix a typed day being lowered before the month or year is typed, such as `31/01` over a date in February.

  - Fix typing and deleting digits in locales with their own numerals, such as Arabic and Persian.

  - Fix typing AM/PM or the era when the labels start with the same letter, such as `ÖÖ` and `ÖS` in Turkish.

  - Fix text from an input method, such as a Korean keyboard, leaving stray letters or changing the date before it's
    confirmed.

  - Fix Backspace doing nothing on virtual keyboards.

  - Fix `00` being ignored after an empty field switches to a 24-hour clock.

  - Fix focus getting lost or landing on the wrong segment when the era changes or is cleared with Backspace.

  - Fix ArrowLeft and ArrowRight doing nothing in a read-only field.

  - Fix clearing or completing the start date of a range clearing the end date, and a crash when only the end date is
    set.

  - Fix the input keeping a typed date that a controlled `value` refuses.

### Patch Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`e40b871`](https://github.com/chakra-ui/zag/commit/e40b8711fd831be740c291b2895e3adebbd1b6e6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix focus, scrolling and keyboard navigation breaking
  when merged props replace an element's `id`.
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

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`82aeb67`](https://github.com/chakra-ui/zag/commit/82aeb673f73249f17fdb6d2fdefd2608314cc9ed) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix Tab staying in the field when pressed right after
  the last digit of a segment.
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

- [#3793](https://github.com/chakra-ui/zag/pull/3793)
  [`0cef932`](https://github.com/chakra-ui/zag/commit/0cef932ccbc781e6e20bc15951e550dab3e349a6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix typing in the era segment so it can switch to
  another era.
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
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Replace `isDateUnavailable` with
  `unavailable`, which takes a date, a `{ start, end }` span, `{ weekday: [0, 6] }`, a function, or a list of these. The
  codemod renames it.

  - **Breaking:** Default `timeZone` to the browser's instead of `"UTC"`. Pass `timeZone: "UTC"` for the old behavior.

  - **Breaking:** Submit a range's dates under `name`, instead of `name[0]` and `name[1]`.

  - Add `segment` and `index` options to `api.focus()`, like `api.focus({ segment: "year" })`.

  - Add `field` to take a surrounding field's label, descriptions and disabled, invalid, required and read-only state.

  - Make the hidden inputs visually hidden text inputs that the browser validates and that fire `input` on change.

  - Disable the input inside a disabled `fieldset`.

  - Fix segment labels and announcements always being in English. They follow `locale`, and `segmentLabel` customizes
    them.

  - Fix the value not resetting to `defaultValue` with its form.

  - Fix `ZonedDateTime` values being shown in the `timeZone` prop's zone instead of their own.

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

- [#3433](https://github.com/chakra-ui/zag/pull/3433)
  [`94d6072`](https://github.com/chakra-ui/zag/commit/94d6072e5739ac5cf662a82386245c6119e5ba08) Thanks
  [@Adebesin-Cell](https://github.com/Adebesin-Cell)! - - Add `maxGranularity` to set the largest displayed unit, e.g.
  `"hour"` for a time-only input.

### Patch Changes

- Updated dependencies [[`a80b307`](https://github.com/chakra-ui/zag/commit/a80b307d3d81c1b1ee22cd1049343dbc2f877633),
  [`12f18ab`](https://github.com/chakra-ui/zag/commit/12f18abeafe47ce181e45ea81552b8400681b1f8)]:
  - @zag-js/dom-query@2.0.0-next.4
  - @zag-js/date-utils@2.0.0-next.4
  - @zag-js/core@2.0.0-next.4
  - @zag-js/anatomy@2.0.0-next.4
  - @zag-js/types@2.0.0-next.4
  - @zag-js/utils@2.0.0-next.4
  - @zag-js/live-region@2.0.0-next.4

## 2.0.0-next.3

### Patch Changes

- Updated dependencies [[`76af82f`](https://github.com/chakra-ui/zag/commit/76af82f18e4897c7efd20ed298e0203b36b09932)]:
  - @zag-js/live-region@2.0.0-next.3
  - @zag-js/anatomy@2.0.0-next.3
  - @zag-js/core@2.0.0-next.3
  - @zag-js/types@2.0.0-next.3
  - @zag-js/utils@2.0.0-next.3
  - @zag-js/date-utils@2.0.0-next.3
  - @zag-js/dom-query@2.0.0-next.3

## 2.0.0-next.2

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
  - @zag-js/anatomy@2.0.0-next.2
  - @zag-js/date-utils@2.0.0-next.2
  - @zag-js/live-region@2.0.0-next.2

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

## 1.49.1

### Patch Changes

- [#3712](https://github.com/chakra-ui/zag/pull/3712)
  [`00b214e`](https://github.com/chakra-ui/zag/commit/00b214e2f6586266c650a55d6e68fdc06e0a8b09) Thanks
  [@Yahiro025](https://github.com/Yahiro025)! - - Fix `ZonedDateTime` values being shown in the `timeZone` prop's zone
  instead of their own. `timeZone` now only applies to values without a zone.
- Updated dependencies [[`2c886b6`](https://github.com/chakra-ui/zag/commit/2c886b6b92aff16d71f350d3fe1e4d90094f9593)]:
  - @zag-js/date-utils@1.49.1
  - @zag-js/anatomy@1.49.1
  - @zag-js/core@1.49.1
  - @zag-js/types@1.49.1
  - @zag-js/utils@1.49.1
  - @zag-js/dom-query@1.49.1
  - @zag-js/live-region@1.49.1

## 1.49.0

### Patch Changes

- [#3600](https://github.com/chakra-ui/zag/pull/3600)
  [`4c6c1d8`](https://github.com/chakra-ui/zag/commit/4c6c1d84385e587809de7605e9dd7a089450532b) Thanks
  [@tad-bit-better](https://github.com/tad-bit-better)! - - Fix segment labels and their announcements always being in
  English. They now follow `locale`.
  - Add a `segmentLabel` translation to customize segment labels.
- Updated dependencies [[`23e2c35`](https://github.com/chakra-ui/zag/commit/23e2c35b773702c0209e09f14db1280286c97826),
  [`e9254a1`](https://github.com/chakra-ui/zag/commit/e9254a1b7d0f86b95b33c25c1488abd5f36b477c),
  [`2b69503`](https://github.com/chakra-ui/zag/commit/2b6950371da7e8c67cc553440f7c04a1047d9a2a)]:
  - @zag-js/dom-query@1.49.0
  - @zag-js/types@1.49.0
  - @zag-js/date-utils@1.49.0
  - @zag-js/core@1.49.0
  - @zag-js/anatomy@1.49.0
  - @zag-js/utils@1.49.0
  - @zag-js/live-region@1.49.0

## 1.48.0

### Patch Changes

- Updated dependencies [[`fbd42d3`](https://github.com/chakra-ui/zag/commit/fbd42d37fd2d0b6f8fe5031451e1dc02615b93eb),
  [`10b5bad`](https://github.com/chakra-ui/zag/commit/10b5bad00ee09c1cdc93dd9c1a7633eb88082690)]:
  - @zag-js/dom-query@1.48.0
  - @zag-js/utils@1.48.0
  - @zag-js/core@1.48.0
  - @zag-js/anatomy@1.48.0
  - @zag-js/types@1.48.0
  - @zag-js/date-utils@1.48.0
  - @zag-js/live-region@1.48.0

## 1.47.0

### Patch Changes

- [#3526](https://github.com/chakra-ui/zag/pull/3526)
  [`9bea31c`](https://github.com/chakra-ui/zag/commit/9bea31c3d5e3504fad2279d9addd2bea1bfe1ce5) Thanks
  [@aose-yuu](https://github.com/aose-yuu)! - - Fix focus jumping back into the input after tabbing out of it.
- Updated dependencies [[`94fbd51`](https://github.com/chakra-ui/zag/commit/94fbd51c20586f78c5df2db4811bb252ba099bf1),
  [`60833ac`](https://github.com/chakra-ui/zag/commit/60833acda3f96b94c99464d0a2d3abbdeb5a87d5)]:
  - @zag-js/dom-query@1.47.0
  - @zag-js/live-region@1.47.0
  - @zag-js/core@1.47.0
  - @zag-js/anatomy@1.47.0
  - @zag-js/types@1.47.0
  - @zag-js/utils@1.47.0
  - @zag-js/date-utils@1.47.0

## 1.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@2.0.0-next.1
  - @zag-js/core@2.0.0-next.1
  - @zag-js/types@2.0.0-next.1
  - @zag-js/utils@2.0.0-next.1
  - @zag-js/date-utils@2.0.0-next.1
  - @zag-js/dom-query@2.0.0-next.1
  - @zag-js/live-region@2.0.0-next.1

## 2.0.0-next.0

- @zag-js/anatomy@1.46.0
- @zag-js/core@1.46.0
- @zag-js/types@1.46.0
- @zag-js/utils@1.46.0
- @zag-js/date-utils@1.46.0
- @zag-js/dom-query@1.46.0
- @zag-js/live-region@1.46.0

## 1.45.0

### Patch Changes

- Updated dependencies [[`cfb5874`](https://github.com/chakra-ui/zag/commit/cfb5874ed6b1b3128f308ba47aa445d13fe5c631),
  [`a125167`](https://github.com/chakra-ui/zag/commit/a1251671fcee3e2d3f61ec7cb661dff7cc8ba51c),
  [`647e225`](https://github.com/chakra-ui/zag/commit/647e225e087f3646a1dffdb02594ca6a11548641)]:
  - @zag-js/dom-query@1.45.0
  - @zag-js/utils@1.45.0
  - @zag-js/core@1.45.0
  - @zag-js/anatomy@1.45.0
  - @zag-js/types@1.45.0
  - @zag-js/date-utils@1.45.0
  - @zag-js/live-region@1.45.0

## 1.44.0

### Patch Changes

- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`ac82db1`](https://github.com/chakra-ui/zag/commit/ac82db13c5db8dce8547f0582e38bf2cc7b62ec0),
  [`de9aeaa`](https://github.com/chakra-ui/zag/commit/de9aeaaf89ab8a6cc8e693fb068870a6f3d55205),
  [`06be915`](https://github.com/chakra-ui/zag/commit/06be9152837570cfed4037985fb285e30ffef2c5)]:
  - @zag-js/dom-query@1.44.0
  - @zag-js/date-utils@1.44.0
  - @zag-js/core@1.44.0
  - @zag-js/anatomy@1.44.0
  - @zag-js/types@1.44.0
  - @zag-js/utils@1.44.0
  - @zag-js/live-region@1.44.0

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
  - @zag-js/anatomy@1.43.3
  - @zag-js/utils@1.43.3
  - @zag-js/date-utils@1.43.3
  - @zag-js/live-region@1.43.3

## 1.43.2

### Patch Changes

- [`3d019ee`](https://github.com/chakra-ui/zag/commit/3d019eede4ddd578be08f4d097e063b50481224f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix the `translations` prop requiring every `IntlTranslations`
  message. You can pass one key and the rest fall back to the defaults (fixes
  [#3287](https://github.com/chakra-ui/zag/issues/3287)).

  `@zag-js/types` now exports a `Partial` that allows `undefined` on optional keys, matching
  `exactOptionalPropertyTypes`.

- Updated dependencies [[`3d019ee`](https://github.com/chakra-ui/zag/commit/3d019eede4ddd578be08f4d097e063b50481224f)]:
  - @zag-js/types@1.43.2
  - @zag-js/utils@1.43.2
  - @zag-js/dom-query@1.43.2
  - @zag-js/core@1.43.2
  - @zag-js/anatomy@1.43.2
  - @zag-js/date-utils@1.43.2
  - @zag-js/live-region@1.43.2

## 1.43.1

### Patch Changes

- Updated dependencies [[`c42b1d9`](https://github.com/chakra-ui/zag/commit/c42b1d99f22207f9d1958b58a073e79025a0ca21),
  [`9a9381d`](https://github.com/chakra-ui/zag/commit/9a9381d2dff80116623cb408a45f6622d04766b6)]:
  - @zag-js/core@1.43.1
  - @zag-js/dom-query@1.43.1
  - @zag-js/anatomy@1.43.1
  - @zag-js/types@1.43.1
  - @zag-js/utils@1.43.1
  - @zag-js/date-utils@1.43.1
  - @zag-js/live-region@1.43.1

## 1.43.0

### Patch Changes

- [`11f1cbb`](https://github.com/chakra-ui/zag/commit/11f1cbb8e81ce53b387a2d98aab7347e8e08ff47) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix in-progress segment edits being discarded when focus catches
  up after auto-advance, so fast typing and ArrowUp/Down/Home/End apply to the active segment.

- [`2bf453c`](https://github.com/chakra-ui/zag/commit/2bf453c418e2bb03597d23ffce9f632c584e85b8) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix segment text lagging behind in-progress edits when typing over
  a committed date.

- Updated dependencies [[`0d23ef3`](https://github.com/chakra-ui/zag/commit/0d23ef3b607dc0954de9158db30d18ad236c80d2),
  [`4e06700`](https://github.com/chakra-ui/zag/commit/4e067000907a18d0c77295bf29acf59ff424ca71),
  [`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04)]:
  - @zag-js/dom-query@1.43.0
  - @zag-js/core@1.43.0
  - @zag-js/anatomy@1.43.0
  - @zag-js/types@1.43.0
  - @zag-js/utils@1.43.0
  - @zag-js/date-utils@1.43.0
  - @zag-js/live-region@1.43.0

## 1.42.0

### Patch Changes

- [`ac7a81a`](https://github.com/chakra-ui/zag/commit/ac7a81a3fcae86500cdf15703118318570f976d5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Allow typing dates using the locale's native numerals (e.g.
  Arabic-Indic `٠-٩`, Devanagari `०-९`) in addition to ASCII digits. Latin-locale behavior is unchanged.

- [#3190](https://github.com/chakra-ui/zag/pull/3190)
  [`808c5ef`](https://github.com/chakra-ui/zag/commit/808c5ef0e5ff273f786a1d48f054699cf3b67d80) Thanks
  [@Adebesin-Cell](https://github.com/Adebesin-Cell)! - Fix timezone-naive values (`CalendarDate`/`CalendarDateTime`)
  being shifted by the viewer's local UTC offset when a custom `formatter` without an explicit `timeZone` is provided.
  Typing `0` into the hour segment of a time-only input previously committed/displayed `02` at UTC+2 or `09` at UTC+9
  instead of `0`.

  The instant fed to the formatter is now built using the formatter's own resolved time zone, so a wall-clock value
  round-trips unshifted regardless of the viewer's locale. `ZonedDateTime` values (which carry an absolute instant) are
  unaffected.

- Updated dependencies [[`ac7a81a`](https://github.com/chakra-ui/zag/commit/ac7a81a3fcae86500cdf15703118318570f976d5)]:
  - @zag-js/date-utils@1.42.0
  - @zag-js/anatomy@1.42.0
  - @zag-js/core@1.42.0
  - @zag-js/types@1.42.0
  - @zag-js/utils@1.42.0
  - @zag-js/dom-query@1.42.0
  - @zag-js/live-region@1.42.0

## 1.41.2

### Patch Changes

- [#3155](https://github.com/chakra-ui/zag/pull/3155)
  [`206dfa7`](https://github.com/chakra-ui/zag/commit/206dfa78bb549c5b9bdf3be4ad4af26d07bf9ae7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix date segment placeholders for locales with explicit script
  subtags.

- Updated dependencies []:
  - @zag-js/anatomy@1.41.2
  - @zag-js/core@1.41.2
  - @zag-js/types@1.41.2
  - @zag-js/utils@1.41.2
  - @zag-js/date-utils@1.41.2
  - @zag-js/dom-query@1.41.2
  - @zag-js/live-region@1.41.2

## 1.41.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.41.1
  - @zag-js/core@1.41.1
  - @zag-js/types@1.41.1
  - @zag-js/utils@1.41.1
  - @zag-js/date-utils@1.41.1
  - @zag-js/dom-query@1.41.1
  - @zag-js/live-region@1.41.1

## 1.41.0

### Minor Changes

- [`43c5c9b`](https://github.com/chakra-ui/zag/commit/43c5c9b5b5f12866431cdc4f94966b7d1f677f47) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix time-only formatters (no `year` segment) never firing
  `onValueChange` — `era` is now only required when `year` is present.
  - Fix `setSegmentValue` reading stale `displayValues`. `updateSegmentValue` returns the new `IncompleteDate` directly
    so the commit check uses the fresh value.
  - Fix `dayPeriod` (AM/PM) arrow up/down not updating the visible segment when `hourCycle` changes at runtime —
    `displayValues` now re-sync to the new hour cycle while preserving in-progress edits.
  - Fix typing "A" / "P" on the `dayPeriod` segment not updating the visible AM/PM. The typing path was writing `12` for
    PM while every other code path uses `1`, so the display silently stayed on AM.
  - Add `hideTimeZone` prop. The `timeZoneName` segment now renders automatically when the value is a `ZonedDateTime`,
    and can be hidden via `hideTimeZone: true`.
  - Arrow navigation and auto-advance after typing now reach read-only focusable segments (e.g. `timeZoneName`). Typing
    the final editable segment (e.g. "P" on `dayPeriod`) advances focus to the trailing read-only segment instead of
    staying put.

### Patch Changes

- [`6dbc33a`](https://github.com/chakra-ui/zag/commit/6dbc33aceee09aba5cfe036a128b9efc76a442d0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix date input min/max handling to preserve entered segments while
  editing. Values are now clamped segment-by-segment on blur, so `06/15/1999` with min `2000-01-01` becomes `06/15/2000`
  instead of snapping to `01/01/2000`.

  Add `constrainSegments` to `@zag-js/date-utils` for segment-wise min/max clamping.

- [#3109](https://github.com/chakra-ui/zag/pull/3109)
  [`ab36b5f`](https://github.com/chakra-ui/zag/commit/ab36b5fa6db52f59edfbf65a448de3def7fdb562) Thanks
  [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Fix range mode keyboard navigation so `ArrowRight`
  moves from the last segment of the start date to the first segment of the end date.

- [`8715c64`](https://github.com/chakra-ui/zag/commit/8715c64306f62219e53c9cdbd3695607d50406a4) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where the date input was not writable in locales whose
  date format separator contains more than one character (e.g. `cs-CZ`, `sk-SK`, `hu-HU`, `ko-KR` which use `". "`)
- Updated dependencies [[`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`6dbc33a`](https://github.com/chakra-ui/zag/commit/6dbc33aceee09aba5cfe036a128b9efc76a442d0),
  [`8715c64`](https://github.com/chakra-ui/zag/commit/8715c64306f62219e53c9cdbd3695607d50406a4),
  [`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`84b9e2b`](https://github.com/chakra-ui/zag/commit/84b9e2bdcbdc4e9404da94f13a663e5ff492be28)]:
  - @zag-js/core@1.41.0
  - @zag-js/date-utils@1.41.0
  - @zag-js/dom-query@1.41.0
  - @zag-js/anatomy@1.41.0
  - @zag-js/types@1.41.0
  - @zag-js/utils@1.41.0
  - @zag-js/live-region@1.41.0

## 1.40.0

### Patch Changes

- [`5e4b4da`](https://github.com/chakra-ui/zag/commit/5e4b4da2bd3c00efdec076715c91c8e24efa135b) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Defer min/max constraint until segment is fully typed or on blur
  to prevent resetting other segments mid-keystroke.

- Updated dependencies [[`00809cd`](https://github.com/chakra-ui/zag/commit/00809cd3adeb17d4c10efd5a91d87b903d13d05b),
  [`8181b98`](https://github.com/chakra-ui/zag/commit/8181b98c75305a037958eedf42cd13c95a6b439c)]:
  - @zag-js/date-utils@1.40.0
  - @zag-js/anatomy@1.40.0
  - @zag-js/core@1.40.0
  - @zag-js/types@1.40.0
  - @zag-js/utils@1.40.0
  - @zag-js/dom-query@1.40.0
  - @zag-js/live-region@1.40.0

## 1.39.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.39.1
  - @zag-js/core@1.39.1
  - @zag-js/types@1.39.1
  - @zag-js/utils@1.39.1
  - @zag-js/date-utils@1.39.1
  - @zag-js/dom-query@1.39.1
  - @zag-js/live-region@1.39.1

## 1.39.0

### Patch Changes

- [`fb4b868`](https://github.com/chakra-ui/zag/commit/fb4b868731188abe52414da5b4f2a92c41b6a7eb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `event.nativeEvent.isComposing` to use framework-agnostic
  `isComposingEvent` utility

- Updated dependencies []:
  - @zag-js/anatomy@1.39.0
  - @zag-js/core@1.39.0
  - @zag-js/types@1.39.0
  - @zag-js/utils@1.39.0
  - @zag-js/date-utils@1.39.0
  - @zag-js/dom-query@1.39.0
  - @zag-js/live-region@1.39.0

## 1.38.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.38.2
  - @zag-js/core@1.38.2
  - @zag-js/types@1.38.2
  - @zag-js/utils@1.38.2
  - @zag-js/date-utils@1.38.2
  - @zag-js/dom-query@1.38.2
  - @zag-js/live-region@1.38.2

## 1.38.1

### Patch Changes

- Updated dependencies [[`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6)]:
  - @zag-js/core@1.38.1
  - @zag-js/anatomy@1.38.1
  - @zag-js/types@1.38.1
  - @zag-js/utils@1.38.1
  - @zag-js/date-utils@1.38.1
  - @zag-js/dom-query@1.38.1
  - @zag-js/live-region@1.38.1

## 1.38.0

### Patch Changes

- Updated dependencies [[`4a395ad`](https://github.com/chakra-ui/zag/commit/4a395adb51b4ef1516acc7d5b03f78fa5130267c)]:
  - @zag-js/dom-query@1.38.0
  - @zag-js/core@1.38.0
  - @zag-js/anatomy@1.38.0
  - @zag-js/types@1.38.0
  - @zag-js/utils@1.38.0
  - @zag-js/date-utils@1.38.0
  - @zag-js/live-region@1.38.0

## 1.37.0

### Minor Changes

- [`1d1dab1`](https://github.com/chakra-ui/zag/commit/1d1dab17ce8ff23ac0740104c0383014e0f3e29f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add paste support for ISO 8601 date strings
  - Add `api.focus()` method for programmatic focus
  - Add `createCalendar` prop for non-Gregorian calendar systems (e.g., Buddhist, Persian)
  - Add `isDateUnavailable` prop to mark specific dates as invalid

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.37.0
  - @zag-js/core@1.37.0
  - @zag-js/types@1.37.0
  - @zag-js/utils@1.37.0
  - @zag-js/date-utils@1.37.0
  - @zag-js/dom-query@1.37.0
  - @zag-js/live-region@1.37.0

## 1.36.0

### Patch Changes

- [#3013](https://github.com/chakra-ui/zag/pull/3013)
  [`71694d4`](https://github.com/chakra-ui/zag/commit/71694d4a66fa60cc85a86f8900b85bf874d36c43) Thanks
  [@isBatak](https://github.com/isBatak)! - Improve Focus Management

- Updated dependencies [[`7edfd5e`](https://github.com/chakra-ui/zag/commit/7edfd5e6ffa0bddde524c9bd43aa157f3fb76b72)]:
  - @zag-js/dom-query@1.36.0
  - @zag-js/core@1.36.0
  - @zag-js/anatomy@1.36.0
  - @zag-js/types@1.36.0
  - @zag-js/utils@1.36.0
  - @zag-js/date-utils@1.36.0
  - @zag-js/live-region@1.36.0

## 1.35.3

### Patch Changes

- [#2671](https://github.com/chakra-ui/zag/pull/2671)
  [`8d85905`](https://github.com/chakra-ui/zag/commit/8d85905530a7a34b0194bd971accf6c2a31062e9) Thanks
  [@isBatak](https://github.com/isBatak)! - Initial release of date input machine

- Updated dependencies []:
  - @zag-js/anatomy@1.35.3
  - @zag-js/core@1.35.3
  - @zag-js/types@1.35.3
  - @zag-js/utils@1.35.3
  - @zag-js/date-utils@1.35.3
  - @zag-js/dom-query@1.35.3
  - @zag-js/live-region@1.35.3
