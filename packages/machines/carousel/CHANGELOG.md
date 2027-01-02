# @zag-js/carousel

## 2.0.0-next.10

### Patch Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`89f5da0`](https://github.com/chakra-ui/zag/commit/89f5da0a56a533c8a474275955e7f433842602f1) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Keep the previous and next triggers
  focusable at the ends. They get `aria-disabled` and `data-disabled` instead of `disabled`, so update your styles:

  ```diff
  - [data-carousel-next-trigger]:disabled
  + [data-carousel-next-trigger][data-disabled]
  ```

  - Fix the page not following a quick flick, or <kbd>Tab</kbd> reaching a slide out of view.

  - Fix the page resetting to the first when the carousel is hidden, like in a closed dialog.

  - Fix the slides not scrolling back when a controlled `page` refuses a scroll or drag.

  - Fix slides resting between two pages when the carousel resizes during a page change.

  - Fix arrow keys moving in the opposite direction in RTL.

  - Fix arrow keys, Home and End changing the page while typing in a text field inside a slide.

  - Fix slides added after mount staying hidden from screen readers.

  - Fix page changes animating when the user prefers reduced motion.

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
  [`dfa121a`](https://github.com/chakra-ui/zag/commit/dfa121a49cdda58fa42f31eb53dfe33609758ac1) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix the page not updating when wheeling away from the
  first page in RTL.
- Updated dependencies [[`0552537`](https://github.com/chakra-ui/zag/commit/0552537809cb2fcba8a880e02bb1c154df01c709),
  [`570be98`](https://github.com/chakra-ui/zag/commit/570be98ad8687dfbe2afb61e9e5885087b5db4cd)]:
  - @zag-js/utils@2.0.0-next.9
  - @zag-js/core@2.0.0-next.9
  - @zag-js/dom-query@2.0.0-next.9
  - @zag-js/types@2.0.0-next.9

## 2.0.0-next.8

### Patch Changes

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`3d8759e`](https://github.com/chakra-ui/zag/commit/3d8759e3db2a80ff467c1b493464857936d65ea3) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix a late focus frame stealing focus from the field
  the user moved to.

  - Export the `ClonesProps` type.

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

### Major Changes

- [#3779](https://github.com/chakra-ui/zag/pull/3779)
  [`693c99e`](https://github.com/chakra-ui/zag/commit/693c99e4c432f9363aee4e231bb5771d34103293) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Rename the `item-group` part to
  `viewport`: `getItemGroupProps` becomes `getViewportProps`, `[data-carousel-item-group]` becomes
  `[data-carousel-viewport]`, and `ids.itemGroup` becomes `ids.viewport`.

### Minor Changes

- [#3779](https://github.com/chakra-ui/zag/pull/3779)
  [`35088b6`](https://github.com/chakra-ui/zag/commit/35088b6c8f317d87d201bb4037972c0b51f830e6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add seamless looping: render copies of the slides at
  both ends with `api.getClones({ type })` and `api.getItemCloneProps({ index })`, and the track wraps from the last
  page to the first without scrolling back.

### Patch Changes

- Updated dependencies [[`35088b6`](https://github.com/chakra-ui/zag/commit/35088b6c8f317d87d201bb4037972c0b51f830e6),
  [`1b22d1d`](https://github.com/chakra-ui/zag/commit/1b22d1d59260481f7475bc54a8528f3ab02e28ca)]:
  - @zag-js/dom-query@2.0.0-next.6
  - @zag-js/core@2.0.0-next.6
  - @zag-js/anatomy@2.0.0-next.6
  - @zag-js/types@2.0.0-next.6
  - @zag-js/utils@2.0.0-next.6

## 2.0.0-next.5

### Patch Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Replace `onAutoplayStatusChange` with
  `onPlayingChange({ playing, reason })`. Autoplay page turns come through `onPageChange` with `reason: "autoplay"`.

  - **Breaking:** Stop starting and stopping autoplay when `autoPlay` changes after mount. Use `playing` instead.

  - **Breaking:** Remove `itemSpacing`. Set `padding` and `scroll-padding` on the item group in CSS instead.

  - Add `playing` and `defaultPlaying` to control autoplay.

  - Add `reason` to `onPageChange` details: `trigger-click`, `indicator-click`, `keyboard`, `drag`, `scroll`, `autoplay`
    or `script`.

  - Make `autoPlay.delay` optional.

  - Pause autoplay while a mouse or pen is over the carousel. Turn it off with `autoPlay: { pauseOnHover: false }`.

  - Pause autoplay while the tab is hidden and resume it when shown.

  - Stop autoplay when keyboard focus moves into the slides.

  - Keep autoplay from starting on its own when the user prefers reduced motion.

  - Follow only the pointer that started a drag, and end drags when the window loses focus or a context menu opens.

  - Fix autoplay restarting the page's delay when it resumes on the same page.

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

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`d6089c3`](https://github.com/chakra-ui/zag/commit/d6089c3f31a0952f7f35a0b8c08427770b43aac9) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix a quick mouse flick snapping back instead of moving
  to the next page.

  - Fix `scrollToIndex` not scrolling to slides that aren't the first of a page.

  - Fix changing `dir` at runtime not updating the snap points in Vue.

  - Fix changing `orientation` or `dir` at runtime throwing in Svelte.

- Updated dependencies [[`a80b307`](https://github.com/chakra-ui/zag/commit/a80b307d3d81c1b1ee22cd1049343dbc2f877633)]:
  - @zag-js/dom-query@2.0.0-next.4
  - @zag-js/core@2.0.0-next.4
  - @zag-js/scroll-snap@2.0.0-next.4
  - @zag-js/anatomy@2.0.0-next.4
  - @zag-js/types@2.0.0-next.4
  - @zag-js/utils@2.0.0-next.4

## 2.0.0-next.3

### Patch Changes

- [#3308](https://github.com/chakra-ui/zag/pull/3308)
  [`869293e`](https://github.com/chakra-ui/zag/commit/869293ec6e4994c8c9445743fdea337e44a9b8b0) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Fixed issue where `translations` was typed as
  always-defined on the machine service. `prop("translations")` now reflects that it may be `undefined`.
- Updated dependencies []:
  - @zag-js/anatomy@2.0.0-next.3
  - @zag-js/core@2.0.0-next.3
  - @zag-js/types@2.0.0-next.3
  - @zag-js/utils@2.0.0-next.3
  - @zag-js/dom-query@2.0.0-next.3
  - @zag-js/scroll-snap@2.0.0-next.3

## 2.0.0-next.2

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
  - @zag-js/scroll-snap@2.0.0-next.2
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

## 1.49.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@2.0.0-next.1
  - @zag-js/core@2.0.0-next.1
  - @zag-js/types@2.0.0-next.1
  - @zag-js/utils@2.0.0-next.1
  - @zag-js/dom-query@2.0.0-next.1
  - @zag-js/scroll-snap@2.0.0-next.1

## 2.0.0-next.0

### Major Changes

- [#3061](https://github.com/chakra-ui/zag/pull/3061)
  [`000ec5b`](https://github.com/chakra-ui/zag/commit/000ec5b2cdacb37fe2e1c1e5396f040ca1194e5b) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - **Breaking:** Rename props for consistency with other
  machines.

  ### Migration

  **`slideCount` → `count`** — Aligns with `rating`, `pagination`, etc.

  ```diff
  - slideCount: items.length
  + count: items.length
  ```

  **`autoplay` → `autoPlay`** — Consistent camelCase (matches HTML spec).

  ```diff
  - autoplay: true
  + autoPlay: true

  - autoplay: { delay: 2000 }
  + autoPlay: { delay: 2000 }
  ```

  **`padding` → `itemSpacing`** — More descriptive name for the scroll padding around the viewport.

  ```diff
  - padding: "16px"
  + itemSpacing: "16px"
  ```
  - @zag-js/anatomy@1.49.1
  - @zag-js/core@1.49.1
  - @zag-js/types@1.49.1
  - @zag-js/utils@1.49.1
  - @zag-js/dom-query@1.49.1
  - @zag-js/scroll-snap@1.49.1

## 1.49.0

### Patch Changes

- Updated dependencies [[`23e2c35`](https://github.com/chakra-ui/zag/commit/23e2c35b773702c0209e09f14db1280286c97826),
  [`e9254a1`](https://github.com/chakra-ui/zag/commit/e9254a1b7d0f86b95b33c25c1488abd5f36b477c)]:
  - @zag-js/dom-query@1.49.0
  - @zag-js/types@1.49.0
  - @zag-js/core@1.49.0
  - @zag-js/scroll-snap@1.49.0
  - @zag-js/anatomy@1.49.0
  - @zag-js/utils@1.49.0

## 1.48.0

### Patch Changes

- Updated dependencies [[`fbd42d3`](https://github.com/chakra-ui/zag/commit/fbd42d37fd2d0b6f8fe5031451e1dc02615b93eb),
  [`10b5bad`](https://github.com/chakra-ui/zag/commit/10b5bad00ee09c1cdc93dd9c1a7633eb88082690)]:
  - @zag-js/dom-query@1.48.0
  - @zag-js/utils@1.48.0
  - @zag-js/core@1.48.0
  - @zag-js/scroll-snap@1.48.0
  - @zag-js/anatomy@1.48.0
  - @zag-js/types@1.48.0

## 1.47.0

### Patch Changes

- [#3515](https://github.com/chakra-ui/zag/pull/3515)
  [`519feb9`](https://github.com/chakra-ui/zag/commit/519feb993326e9ff254e1eee989f85740bdc5604) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix a snap point refresh reverting a page change that hadn't
  rendered yet.
  - Fix a stale scroll-end timer ending a later scroll early.
- Updated dependencies [[`94fbd51`](https://github.com/chakra-ui/zag/commit/94fbd51c20586f78c5df2db4811bb252ba099bf1)]:
  - @zag-js/dom-query@1.47.0
  - @zag-js/core@1.47.0
  - @zag-js/scroll-snap@1.47.0
  - @zag-js/anatomy@1.47.0
  - @zag-js/types@1.47.0
  - @zag-js/utils@1.47.0

## 1.46.0

### Patch Changes

- [#3382](https://github.com/chakra-ui/zag/pull/3382)
  [`d884be2`](https://github.com/chakra-ui/zag/commit/d884be2bde03fe219505613ea37349b3130ccbca) Thanks
  [@minwookshin](https://github.com/minwookshin)! - Fixed issue where content or size changes inside a slide cut a drag
  or smooth scroll short.
- Updated dependencies []:
  - @zag-js/anatomy@1.46.0
  - @zag-js/core@1.46.0
  - @zag-js/types@1.46.0
  - @zag-js/utils@1.46.0
  - @zag-js/dom-query@1.46.0
  - @zag-js/scroll-snap@1.46.0

## 1.45.0

### Patch Changes

- [`973921e`](https://github.com/chakra-ui/zag/commit/973921ea0c00ee78da98682c804adff55bab7f42) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `allowMouseDrag` advancing a full page per pointer move while
  preserving smooth release settling in Vue.
- Updated dependencies [[`cfb5874`](https://github.com/chakra-ui/zag/commit/cfb5874ed6b1b3128f308ba47aa445d13fe5c631),
  [`a125167`](https://github.com/chakra-ui/zag/commit/a1251671fcee3e2d3f61ec7cb661dff7cc8ba51c),
  [`647e225`](https://github.com/chakra-ui/zag/commit/647e225e087f3646a1dffdb02594ca6a11548641)]:
  - @zag-js/dom-query@1.45.0
  - @zag-js/utils@1.45.0
  - @zag-js/core@1.45.0
  - @zag-js/scroll-snap@1.45.0
  - @zag-js/anatomy@1.45.0
  - @zag-js/types@1.45.0

## 1.44.0

### Patch Changes

- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`de9aeaa`](https://github.com/chakra-ui/zag/commit/de9aeaaf89ab8a6cc8e693fb068870a6f3d55205),
  [`06be915`](https://github.com/chakra-ui/zag/commit/06be9152837570cfed4037985fb285e30ffef2c5)]:
  - @zag-js/dom-query@1.44.0
  - @zag-js/core@1.44.0
  - @zag-js/scroll-snap@1.44.0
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
  - @zag-js/scroll-snap@1.43.3
  - @zag-js/anatomy@1.43.3
  - @zag-js/utils@1.43.3

## 1.43.2

### Patch Changes

- [`3d019ee`](https://github.com/chakra-ui/zag/commit/3d019eede4ddd578be08f4d097e063b50481224f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix the `translations` prop requiring every `IntlTranslations`
  message. You can pass one key and the rest fall back to the defaults (fixes
  [#3287](https://github.com/chakra-ui/zag/issues/3287)).

  `@zag-js/types` now exports a `Partial` that allows `undefined` on optional keys, matching
  `exactOptionalPropertyTypes`.

- Updated dependencies [[`3d019ee`](https://github.com/chakra-ui/zag/commit/3d019eede4ddd578be08f4d097e063b50481224f),
  [`6ab0bd3`](https://github.com/chakra-ui/zag/commit/6ab0bd3d978ea802adc232ca0dfd214a33c8c1c0)]:
  - @zag-js/types@1.43.2
  - @zag-js/utils@1.43.2
  - @zag-js/scroll-snap@1.43.2
  - @zag-js/dom-query@1.43.2
  - @zag-js/core@1.43.2
  - @zag-js/anatomy@1.43.2

## 1.43.1

### Patch Changes

- Updated dependencies [[`c42b1d9`](https://github.com/chakra-ui/zag/commit/c42b1d99f22207f9d1958b58a073e79025a0ca21),
  [`9a9381d`](https://github.com/chakra-ui/zag/commit/9a9381d2dff80116623cb408a45f6622d04766b6)]:
  - @zag-js/core@1.43.1
  - @zag-js/dom-query@1.43.1
  - @zag-js/scroll-snap@1.43.1
  - @zag-js/anatomy@1.43.1
  - @zag-js/types@1.43.1
  - @zag-js/utils@1.43.1

## 1.43.0

### Patch Changes

- Updated dependencies [[`0d23ef3`](https://github.com/chakra-ui/zag/commit/0d23ef3b607dc0954de9158db30d18ad236c80d2),
  [`4e06700`](https://github.com/chakra-ui/zag/commit/4e067000907a18d0c77295bf29acf59ff424ca71),
  [`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04)]:
  - @zag-js/dom-query@1.43.0
  - @zag-js/core@1.43.0
  - @zag-js/scroll-snap@1.43.0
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
  - @zag-js/dom-query@1.42.0
  - @zag-js/scroll-snap@1.42.0

## 1.41.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.41.2
  - @zag-js/core@1.41.2
  - @zag-js/types@1.41.2
  - @zag-js/utils@1.41.2
  - @zag-js/dom-query@1.41.2
  - @zag-js/scroll-snap@1.41.2

## 1.41.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.41.1
  - @zag-js/core@1.41.1
  - @zag-js/types@1.41.1
  - @zag-js/utils@1.41.1
  - @zag-js/dom-query@1.41.1
  - @zag-js/scroll-snap@1.41.1

## 1.41.0

### Patch Changes

- Updated dependencies [[`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`84b9e2b`](https://github.com/chakra-ui/zag/commit/84b9e2bdcbdc4e9404da94f13a663e5ff492be28)]:
  - @zag-js/core@1.41.0
  - @zag-js/dom-query@1.41.0
  - @zag-js/scroll-snap@1.41.0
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
  - @zag-js/dom-query@1.40.0
  - @zag-js/scroll-snap@1.40.0

## 1.39.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.39.1
  - @zag-js/core@1.39.1
  - @zag-js/types@1.39.1
  - @zag-js/utils@1.39.1
  - @zag-js/dom-query@1.39.1
  - @zag-js/scroll-snap@1.39.1

## 1.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.39.0
  - @zag-js/core@1.39.0
  - @zag-js/types@1.39.0
  - @zag-js/utils@1.39.0
  - @zag-js/dom-query@1.39.0
  - @zag-js/scroll-snap@1.39.0

## 1.38.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.38.2
  - @zag-js/core@1.38.2
  - @zag-js/types@1.38.2
  - @zag-js/utils@1.38.2
  - @zag-js/dom-query@1.38.2
  - @zag-js/scroll-snap@1.38.2

## 1.38.1

### Patch Changes

- Updated dependencies [[`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6)]:
  - @zag-js/core@1.38.1
  - @zag-js/anatomy@1.38.1
  - @zag-js/types@1.38.1
  - @zag-js/utils@1.38.1
  - @zag-js/dom-query@1.38.1
  - @zag-js/scroll-snap@1.38.1

## 1.38.0

### Patch Changes

- Updated dependencies [[`4a395ad`](https://github.com/chakra-ui/zag/commit/4a395adb51b4ef1516acc7d5b03f78fa5130267c)]:
  - @zag-js/dom-query@1.38.0
  - @zag-js/core@1.38.0
  - @zag-js/scroll-snap@1.38.0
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
  - @zag-js/dom-query@1.37.0
  - @zag-js/scroll-snap@1.37.0

## 1.36.0

### Patch Changes

- [`7edfd5e`](https://github.com/chakra-ui/zag/commit/7edfd5e6ffa0bddde524c9bd43aa157f3fb76b72) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix controlled carousel inside dialog jumping or skipping pages.
  - Fix carousel navigation inside CSS-transformed containers (e.g., dialogs with open/close animations)
  - Fix scroll position drifting when container layout shifts (e.g., scrollbar removal)

- Updated dependencies [[`7edfd5e`](https://github.com/chakra-ui/zag/commit/7edfd5e6ffa0bddde524c9bd43aa157f3fb76b72)]:
  - @zag-js/scroll-snap@1.36.0
  - @zag-js/dom-query@1.36.0
  - @zag-js/core@1.36.0
  - @zag-js/anatomy@1.36.0
  - @zag-js/types@1.36.0
  - @zag-js/utils@1.36.0

## 1.35.3

### Patch Changes

- [`ed1f1bb`](https://github.com/chakra-ui/zag/commit/ed1f1bb59c4b68ec61a4b96ae4cda783b10e00d8) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improved carousel reliability during drag, scroll, and runtime
  config changes.
  - Keeps page and indicators in sync after drag release and scroll settling.
  - Handles rapid mixed interactions (drag, wheel, buttons, indicators) more consistently.
  - Keeps page state valid when `slidesPerPage`, `slidesPerMove`, direction, or orientation change.
  - Makes `slidesPerMove` (`auto`, `1`, `2`) progression more predictable.

- [#2997](https://github.com/chakra-ui/zag/pull/2997)
  [`06ffe77`](https://github.com/chakra-ui/zag/commit/06ffe77a950c364652ad6cc824164ed5f31b0370) Thanks
  [@copilot-swe-agent](https://github.com/apps/copilot-swe-agent)! - Fix issue where carousel inside a Portal (e.g.,
  Dialog) computes incorrect page count due to incomplete DOM layout at mount time. The item-group container is now
  observed with a `ResizeObserver`, so snap points are recalculated when the container resizes (e.g., when a dialog
  opens and layout is complete).

- Updated dependencies []:
  - @zag-js/anatomy@1.35.3
  - @zag-js/core@1.35.3
  - @zag-js/types@1.35.3
  - @zag-js/utils@1.35.3
  - @zag-js/dom-query@1.35.3
  - @zag-js/scroll-snap@1.35.3

## 1.35.2

### Patch Changes

- Updated dependencies [[`01840ee`](https://github.com/chakra-ui/zag/commit/01840ee6f9672bedc784a2c434b84e8741e2dc25)]:
  - @zag-js/utils@1.35.2
  - @zag-js/core@1.35.2
  - @zag-js/anatomy@1.35.2
  - @zag-js/types@1.35.2
  - @zag-js/dom-query@1.35.2
  - @zag-js/scroll-snap@1.35.2

## 1.35.1

### Patch Changes

- Updated dependencies [[`2ab725f`](https://github.com/chakra-ui/zag/commit/2ab725f6cb4631dc8d790a3da53f8fb7713e7ec1)]:
  - @zag-js/core@1.35.1
  - @zag-js/anatomy@1.35.1
  - @zag-js/types@1.35.1
  - @zag-js/utils@1.35.1
  - @zag-js/dom-query@1.35.1
  - @zag-js/scroll-snap@1.35.1

## 1.35.0

### Patch Changes

- Updated dependencies [[`b0149ce`](https://github.com/chakra-ui/zag/commit/b0149cea73d2d975d0920d1a69561b6a85c9baa0)]:
  - @zag-js/core@1.35.0
  - @zag-js/anatomy@1.35.0
  - @zag-js/types@1.35.0
  - @zag-js/utils@1.35.0
  - @zag-js/dom-query@1.35.0
  - @zag-js/scroll-snap@1.35.0

## 1.34.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.34.1
  - @zag-js/core@1.34.1
  - @zag-js/types@1.34.1
  - @zag-js/utils@1.34.1
  - @zag-js/dom-query@1.34.1
  - @zag-js/scroll-snap@1.34.1

## 1.34.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.34.0
  - @zag-js/core@1.34.0
  - @zag-js/types@1.34.0
  - @zag-js/utils@1.34.0
  - @zag-js/dom-query@1.34.0
  - @zag-js/scroll-snap@1.34.0

## 1.33.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.33.1
  - @zag-js/core@1.33.1
  - @zag-js/types@1.33.1
  - @zag-js/utils@1.33.1
  - @zag-js/dom-query@1.33.1
  - @zag-js/scroll-snap@1.33.1

## 1.33.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.33.0
  - @zag-js/core@1.33.0
  - @zag-js/types@1.33.0
  - @zag-js/utils@1.33.0
  - @zag-js/dom-query@1.33.0
  - @zag-js/scroll-snap@1.33.0

## 1.32.0

### Patch Changes

- [`335b1c7`](https://github.com/chakra-ui/zag/commit/335b1c7eea94036f89709b42ffa7a13347503e9a) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where next/prev carousel buttons and indicators don't
  work when `dir="rtl"` is set.

- Updated dependencies [[`335b1c7`](https://github.com/chakra-ui/zag/commit/335b1c7eea94036f89709b42ffa7a13347503e9a)]:
  - @zag-js/scroll-snap@1.32.0
  - @zag-js/anatomy@1.32.0
  - @zag-js/core@1.32.0
  - @zag-js/types@1.32.0
  - @zag-js/utils@1.32.0
  - @zag-js/dom-query@1.32.0

## 1.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.31.1
  - @zag-js/core@1.31.1
  - @zag-js/types@1.31.1
  - @zag-js/utils@1.31.1
  - @zag-js/dom-query@1.31.1
  - @zag-js/scroll-snap@1.31.1

## 1.31.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.31.0
  - @zag-js/core@1.31.0
  - @zag-js/types@1.31.0
  - @zag-js/utils@1.31.0
  - @zag-js/dom-query@1.31.0
  - @zag-js/scroll-snap@1.31.0

## 1.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.30.0
  - @zag-js/core@1.30.0
  - @zag-js/types@1.30.0
  - @zag-js/utils@1.30.0
  - @zag-js/dom-query@1.30.0
  - @zag-js/scroll-snap@1.30.0

## 1.29.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.29.1
  - @zag-js/core@1.29.1
  - @zag-js/types@1.29.1
  - @zag-js/utils@1.29.1
  - @zag-js/dom-query@1.29.1
  - @zag-js/scroll-snap@1.29.1

## 1.29.0

### Patch Changes

- [`e77d2e3`](https://github.com/chakra-ui/zag/commit/e77d2e351a9e381607210a5b29cf58d3cd283f5e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix dragging not working after scrolling with mouse wheel when
  `allowMouseDrag` is enabled.

- Updated dependencies []:
  - @zag-js/anatomy@1.29.0
  - @zag-js/core@1.29.0
  - @zag-js/types@1.29.0
  - @zag-js/utils@1.29.0
  - @zag-js/dom-query@1.29.0
  - @zag-js/scroll-snap@1.29.0

## 1.28.0

### Minor Changes

- [`8b7f4da`](https://github.com/chakra-ui/zag/commit/8b7f4daa514e671af12bc872fdcc72589957b9cc) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for `autoSize` prop to allow variable width/height
  slide items.

### Patch Changes

- [`c59e4f5`](https://github.com/chakra-ui/zag/commit/c59e4f5b9bc43de85649d4de95e8bf270c16acab) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix dragging behavior that stops working after switching browser
  tabs or scrolling the page. The issue was caused by incorrectly checking `event.button` instead of `event.buttons` to
  detect interrupted drag operations.

- [`c656df8`](https://github.com/chakra-ui/zag/commit/c656df8846733f7b6241d152d76b515a95d6841a) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor to use shared `ResizeObserver` implementation across all
  machines. This significantly improves performance by using a single observer instance with `WeakMap` based
  subscriptions instead of creating separate observers for each component instance.
- Updated dependencies [[`c59e4f5`](https://github.com/chakra-ui/zag/commit/c59e4f5b9bc43de85649d4de95e8bf270c16acab),
  [`c656df8`](https://github.com/chakra-ui/zag/commit/c656df8846733f7b6241d152d76b515a95d6841a)]:
  - @zag-js/dom-query@1.28.0
  - @zag-js/core@1.28.0
  - @zag-js/scroll-snap@1.28.0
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
  - @zag-js/dom-query@1.27.1
  - @zag-js/scroll-snap@1.27.1

## 1.27.0

### Patch Changes

- Updated dependencies [[`cf6fb09`](https://github.com/chakra-ui/zag/commit/cf6fb0956aeacc236531ee90de9169a39cdde3a5),
  [`920e727`](https://github.com/chakra-ui/zag/commit/920e727f73940aed3c6d2b886c64200a4a5702d0)]:
  - @zag-js/dom-query@1.27.0
  - @zag-js/utils@1.27.0
  - @zag-js/core@1.27.0
  - @zag-js/scroll-snap@1.27.0
  - @zag-js/anatomy@1.27.0
  - @zag-js/types@1.27.0

## 1.26.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.5
  - @zag-js/core@1.26.5
  - @zag-js/types@1.26.5
  - @zag-js/utils@1.26.5
  - @zag-js/dom-query@1.26.5
  - @zag-js/scroll-snap@1.26.5

## 1.26.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.4
  - @zag-js/core@1.26.4
  - @zag-js/types@1.26.4
  - @zag-js/utils@1.26.4
  - @zag-js/dom-query@1.26.4
  - @zag-js/scroll-snap@1.26.4

## 1.26.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.3
  - @zag-js/core@1.26.3
  - @zag-js/types@1.26.3
  - @zag-js/utils@1.26.3
  - @zag-js/dom-query@1.26.3
  - @zag-js/scroll-snap@1.26.3

## 1.26.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.2
  - @zag-js/core@1.26.2
  - @zag-js/types@1.26.2
  - @zag-js/utils@1.26.2
  - @zag-js/dom-query@1.26.2
  - @zag-js/scroll-snap@1.26.2

## 1.26.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.1
  - @zag-js/core@1.26.1
  - @zag-js/types@1.26.1
  - @zag-js/utils@1.26.1
  - @zag-js/dom-query@1.26.1
  - @zag-js/scroll-snap@1.26.1

## 1.26.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.26.0
  - @zag-js/core@1.26.0
  - @zag-js/types@1.26.0
  - @zag-js/utils@1.26.0
  - @zag-js/dom-query@1.26.0
  - @zag-js/scroll-snap@1.26.0

## 1.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.25.0
  - @zag-js/core@1.25.0
  - @zag-js/types@1.25.0
  - @zag-js/utils@1.25.0
  - @zag-js/dom-query@1.25.0
  - @zag-js/scroll-snap@1.25.0

## 1.24.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.24.2
  - @zag-js/core@1.24.2
  - @zag-js/types@1.24.2
  - @zag-js/utils@1.24.2
  - @zag-js/dom-query@1.24.2
  - @zag-js/scroll-snap@1.24.2

## 1.24.1

### Patch Changes

- Updated dependencies [[`ab0d4f7`](https://github.com/chakra-ui/zag/commit/ab0d4f73d6ca0571cb09ebad5bf724fe81e94ef8)]:
  - @zag-js/core@1.24.1
  - @zag-js/anatomy@1.24.1
  - @zag-js/types@1.24.1
  - @zag-js/utils@1.24.1
  - @zag-js/dom-query@1.24.1
  - @zag-js/scroll-snap@1.24.1

## 1.24.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.24.0
  - @zag-js/core@1.24.0
  - @zag-js/types@1.24.0
  - @zag-js/utils@1.24.0
  - @zag-js/dom-query@1.24.0
  - @zag-js/scroll-snap@1.24.0

## 1.23.0

### Patch Changes

- Updated dependencies [[`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a),
  [`47011ad`](https://github.com/chakra-ui/zag/commit/47011add7c99572aaa162846cf01781ea42d35ac),
  [`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a),
  [`50391e1`](https://github.com/chakra-ui/zag/commit/50391e11eb7f9af1f23f44661a8bc522c591175c)]:
  - @zag-js/dom-query@1.23.0
  - @zag-js/core@1.23.0
  - @zag-js/scroll-snap@1.23.0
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
  - @zag-js/dom-query@1.22.1
  - @zag-js/scroll-snap@1.22.1

## 1.22.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.22.0
  - @zag-js/core@1.22.0
  - @zag-js/types@1.22.0
  - @zag-js/utils@1.22.0
  - @zag-js/dom-query@1.22.0
  - @zag-js/scroll-snap@1.22.0

## 1.21.9

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.9
  - @zag-js/core@1.21.9
  - @zag-js/types@1.21.9
  - @zag-js/utils@1.21.9
  - @zag-js/dom-query@1.21.9
  - @zag-js/scroll-snap@1.21.9

## 1.21.8

### Patch Changes

- Updated dependencies [[`dd1519a`](https://github.com/chakra-ui/zag/commit/dd1519a668f315e2feab7aed51007f3380880229)]:
  - @zag-js/dom-query@1.21.8
  - @zag-js/core@1.21.8
  - @zag-js/scroll-snap@1.21.8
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
  - @zag-js/dom-query@1.21.7
  - @zag-js/scroll-snap@1.21.7

## 1.21.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.6
  - @zag-js/core@1.21.6
  - @zag-js/types@1.21.6
  - @zag-js/utils@1.21.6
  - @zag-js/dom-query@1.21.6
  - @zag-js/scroll-snap@1.21.6

## 1.21.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.5
  - @zag-js/core@1.21.5
  - @zag-js/types@1.21.5
  - @zag-js/utils@1.21.5
  - @zag-js/dom-query@1.21.5
  - @zag-js/scroll-snap@1.21.5

## 1.21.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.4
  - @zag-js/core@1.21.4
  - @zag-js/types@1.21.4
  - @zag-js/utils@1.21.4
  - @zag-js/dom-query@1.21.4
  - @zag-js/scroll-snap@1.21.4

## 1.21.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.3
  - @zag-js/core@1.21.3
  - @zag-js/types@1.21.3
  - @zag-js/utils@1.21.3
  - @zag-js/dom-query@1.21.3
  - @zag-js/scroll-snap@1.21.3

## 1.21.2

### Patch Changes

- [#2625](https://github.com/chakra-ui/zag/pull/2625)
  [`04f4871`](https://github.com/chakra-ui/zag/commit/04f4871fc6deb829f4e6d8ff159a52881954ff8a) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix an issue where the carousel would not update when
  `slideCount` or `autoplay` props change.
  - Fix an issue where `loop: false` was ignored when using autoplay. Now, the carousel will stop when it gets to the
    last slide.

- Updated dependencies []:
  - @zag-js/anatomy@1.21.2
  - @zag-js/core@1.21.2
  - @zag-js/types@1.21.2
  - @zag-js/utils@1.21.2
  - @zag-js/dom-query@1.21.2
  - @zag-js/scroll-snap@1.21.2

## 1.21.1

### Patch Changes

- [`ab109c6`](https://github.com/chakra-ui/zag/commit/ab109c696d235492f6f216c783d5302c0918f988) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where controlled carousel ignores last slide

- Updated dependencies []:
  - @zag-js/anatomy@1.21.1
  - @zag-js/core@1.21.1
  - @zag-js/types@1.21.1
  - @zag-js/utils@1.21.1
  - @zag-js/dom-query@1.21.1
  - @zag-js/scroll-snap@1.21.1

## 1.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.21.0
  - @zag-js/core@1.21.0
  - @zag-js/types@1.21.0
  - @zag-js/utils@1.21.0
  - @zag-js/dom-query@1.21.0
  - @zag-js/scroll-snap@1.21.0

## 1.20.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.20.1
  - @zag-js/core@1.20.1
  - @zag-js/types@1.20.1
  - @zag-js/utils@1.20.1
  - @zag-js/dom-query@1.20.1
  - @zag-js/scroll-snap@1.20.1

## 1.20.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.20.0
  - @zag-js/core@1.20.0
  - @zag-js/types@1.20.0
  - @zag-js/utils@1.20.0
  - @zag-js/dom-query@1.20.0
  - @zag-js/scroll-snap@1.20.0

## 1.19.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.19.0
  - @zag-js/core@1.19.0
  - @zag-js/types@1.19.0
  - @zag-js/utils@1.19.0
  - @zag-js/dom-query@1.19.0
  - @zag-js/scroll-snap@1.19.0

## 1.18.5

### Patch Changes

- [`59a7bfb`](https://github.com/chakra-ui/zag/commit/59a7bfb7215b4c9d13d11487f50ad852cd8347a9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue destructuring returned api could throw an ESLint
  `unbound-method` warning

- Updated dependencies []:
  - @zag-js/anatomy@1.18.5
  - @zag-js/core@1.18.5
  - @zag-js/types@1.18.5
  - @zag-js/utils@1.18.5
  - @zag-js/dom-query@1.18.5
  - @zag-js/scroll-snap@1.18.5

## 1.18.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.4
  - @zag-js/core@1.18.4
  - @zag-js/types@1.18.4
  - @zag-js/utils@1.18.4
  - @zag-js/dom-query@1.18.4
  - @zag-js/scroll-snap@1.18.4

## 1.18.3

### Patch Changes

- [#2547](https://github.com/chakra-ui/zag/pull/2547)
  [`830dc1c`](https://github.com/chakra-ui/zag/commit/830dc1c3e2a997cdd2dfb0d8ecd053461379ede2) Thanks
  [@isBatak](https://github.com/isBatak)! - - update overscrollBehavior to auto in carousel connect
  - Docs: add orientation options to carousel component playground
- Updated dependencies []:
  - @zag-js/anatomy@1.18.3
  - @zag-js/core@1.18.3
  - @zag-js/types@1.18.3
  - @zag-js/utils@1.18.3
  - @zag-js/dom-query@1.18.3
  - @zag-js/scroll-snap@1.18.3

## 1.18.2

### Patch Changes

- Updated dependencies [[`11843e6`](https://github.com/chakra-ui/zag/commit/11843e6adf62b906006890c8003b38da2850c8ee)]:
  - @zag-js/utils@1.18.2
  - @zag-js/core@1.18.2
  - @zag-js/anatomy@1.18.2
  - @zag-js/types@1.18.2
  - @zag-js/dom-query@1.18.2
  - @zag-js/scroll-snap@1.18.2

## 1.18.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.1
  - @zag-js/core@1.18.1
  - @zag-js/types@1.18.1
  - @zag-js/utils@1.18.1
  - @zag-js/dom-query@1.18.1
  - @zag-js/scroll-snap@1.18.1

## 1.18.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.18.0
  - @zag-js/core@1.18.0
  - @zag-js/types@1.18.0
  - @zag-js/utils@1.18.0
  - @zag-js/dom-query@1.18.0
  - @zag-js/scroll-snap@1.18.0

## 1.17.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.4
  - @zag-js/core@1.17.4
  - @zag-js/types@1.17.4
  - @zag-js/utils@1.17.4
  - @zag-js/dom-query@1.17.4
  - @zag-js/scroll-snap@1.17.4

## 1.17.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.3
  - @zag-js/core@1.17.3
  - @zag-js/types@1.17.3
  - @zag-js/utils@1.17.3
  - @zag-js/dom-query@1.17.3
  - @zag-js/scroll-snap@1.17.3

## 1.17.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.2
  - @zag-js/core@1.17.2
  - @zag-js/types@1.17.2
  - @zag-js/utils@1.17.2
  - @zag-js/dom-query@1.17.2
  - @zag-js/scroll-snap@1.17.2

## 1.17.1

### Patch Changes

- Updated dependencies [[`4b6302f`](https://github.com/chakra-ui/zag/commit/4b6302fc9104f1ae8cd89a0f0157884fb775a65a)]:
  - @zag-js/anatomy@1.17.1
  - @zag-js/core@1.17.1
  - @zag-js/types@1.17.1
  - @zag-js/utils@1.17.1
  - @zag-js/dom-query@1.17.1
  - @zag-js/scroll-snap@1.17.1

## 1.17.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.17.0
  - @zag-js/core@1.17.0
  - @zag-js/types@1.17.0
  - @zag-js/utils@1.17.0
  - @zag-js/dom-query@1.17.0
  - @zag-js/scroll-snap@1.17.0

## 1.16.0

### Patch Changes

- Updated dependencies [[`6f6c8f3`](https://github.com/chakra-ui/zag/commit/6f6c8f329d9eb9d9889eff4317c84a4f41d4bfb2)]:
  - @zag-js/types@1.16.0
  - @zag-js/dom-query@1.16.0
  - @zag-js/core@1.16.0
  - @zag-js/scroll-snap@1.16.0
  - @zag-js/anatomy@1.16.0
  - @zag-js/utils@1.16.0

## 1.15.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.7
  - @zag-js/core@1.15.7
  - @zag-js/types@1.15.7
  - @zag-js/utils@1.15.7
  - @zag-js/dom-query@1.15.7
  - @zag-js/scroll-snap@1.15.7

## 1.15.6

### Patch Changes

- [`96adb68`](https://github.com/chakra-ui/zag/commit/96adb68ab9e07828ca4686461eaff487b4e899b0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Ensure pointerdown or click event handlers only execute when the
  main button is clicked

- Updated dependencies []:
  - @zag-js/anatomy@1.15.6
  - @zag-js/core@1.15.6
  - @zag-js/types@1.15.6
  - @zag-js/utils@1.15.6
  - @zag-js/dom-query@1.15.6
  - @zag-js/scroll-snap@1.15.6

## 1.15.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.5
  - @zag-js/core@1.15.5
  - @zag-js/types@1.15.5
  - @zag-js/utils@1.15.5
  - @zag-js/dom-query@1.15.5
  - @zag-js/scroll-snap@1.15.5

## 1.15.4

### Patch Changes

- Updated dependencies [[`e5f698d`](https://github.com/chakra-ui/zag/commit/e5f698d082ea8ae7f9f45958c4e319de7c7b6107)]:
  - @zag-js/dom-query@1.15.4
  - @zag-js/core@1.15.4
  - @zag-js/scroll-snap@1.15.4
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
  - @zag-js/dom-query@1.15.3
  - @zag-js/scroll-snap@1.15.3

## 1.15.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.2
  - @zag-js/core@1.15.2
  - @zag-js/types@1.15.2
  - @zag-js/utils@1.15.2
  - @zag-js/dom-query@1.15.2
  - @zag-js/scroll-snap@1.15.2

## 1.15.1

### Patch Changes

- [#2509](https://github.com/chakra-ui/zag/pull/2509)
  [`698f70b`](https://github.com/chakra-ui/zag/commit/698f70bba6c5a20995c089ea9126959e6202e323) Thanks
  [@miladbn](https://github.com/miladbn)! - Fix issue where carousel crashes when `slidesPerPage` is 0

- Updated dependencies []:
  - @zag-js/anatomy@1.15.1
  - @zag-js/core@1.15.1
  - @zag-js/types@1.15.1
  - @zag-js/utils@1.15.1
  - @zag-js/dom-query@1.15.1
  - @zag-js/scroll-snap@1.15.1

## 1.15.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.15.0
  - @zag-js/core@1.15.0
  - @zag-js/types@1.15.0
  - @zag-js/utils@1.15.0
  - @zag-js/dom-query@1.15.0
  - @zag-js/scroll-snap@1.15.0

## 1.14.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.14.0
  - @zag-js/core@1.14.0
  - @zag-js/types@1.14.0
  - @zag-js/utils@1.14.0
  - @zag-js/dom-query@1.14.0
  - @zag-js/scroll-snap@1.14.0

## 1.13.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.13.1
  - @zag-js/core@1.13.1
  - @zag-js/types@1.13.1
  - @zag-js/utils@1.13.1
  - @zag-js/dom-query@1.13.1
  - @zag-js/scroll-snap@1.13.1

## 1.13.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.13.0
  - @zag-js/core@1.13.0
  - @zag-js/types@1.13.0
  - @zag-js/utils@1.13.0
  - @zag-js/dom-query@1.13.0
  - @zag-js/scroll-snap@1.13.0

## 1.12.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.4
  - @zag-js/core@1.12.4
  - @zag-js/types@1.12.4
  - @zag-js/utils@1.12.4
  - @zag-js/dom-query@1.12.4
  - @zag-js/scroll-snap@1.12.4

## 1.12.3

### Patch Changes

- [`1eef624`](https://github.com/chakra-ui/zag/commit/1eef6244c3c496205d1c2d40129738dfbb980091) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue where focusing on carousel region and navigating with
  keyboard doesn't work as expected.
  - Fix issue when `allowMouseDrag` is set where carousel no longer snaps after mouse interaction.
- Updated dependencies []:
  - @zag-js/anatomy@1.12.3
  - @zag-js/core@1.12.3
  - @zag-js/types@1.12.3
  - @zag-js/utils@1.12.3
  - @zag-js/dom-query@1.12.3
  - @zag-js/scroll-snap@1.12.3

## 1.12.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.2
  - @zag-js/core@1.12.2
  - @zag-js/types@1.12.2
  - @zag-js/utils@1.12.2
  - @zag-js/dom-query@1.12.2
  - @zag-js/scroll-snap@1.12.2

## 1.12.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.1
  - @zag-js/core@1.12.1
  - @zag-js/types@1.12.1
  - @zag-js/utils@1.12.1
  - @zag-js/dom-query@1.12.1
  - @zag-js/scroll-snap@1.12.1

## 1.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.12.0
  - @zag-js/core@1.12.0
  - @zag-js/types@1.12.0
  - @zag-js/utils@1.12.0
  - @zag-js/dom-query@1.12.0
  - @zag-js/scroll-snap@1.12.0

## 1.11.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.11.0
  - @zag-js/core@1.11.0
  - @zag-js/types@1.11.0
  - @zag-js/utils@1.11.0
  - @zag-js/dom-query@1.11.0
  - @zag-js/scroll-snap@1.11.0

## 1.10.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.10.0
  - @zag-js/core@1.10.0
  - @zag-js/types@1.10.0
  - @zag-js/utils@1.10.0
  - @zag-js/dom-query@1.10.0
  - @zag-js/scroll-snap@1.10.0

## 1.9.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.3
  - @zag-js/core@1.9.3
  - @zag-js/types@1.9.3
  - @zag-js/utils@1.9.3
  - @zag-js/dom-query@1.9.3
  - @zag-js/scroll-snap@1.9.3

## 1.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.2
  - @zag-js/core@1.9.2
  - @zag-js/types@1.9.2
  - @zag-js/utils@1.9.2
  - @zag-js/dom-query@1.9.2
  - @zag-js/scroll-snap@1.9.2

## 1.9.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.1
  - @zag-js/core@1.9.1
  - @zag-js/types@1.9.1
  - @zag-js/utils@1.9.1
  - @zag-js/dom-query@1.9.1
  - @zag-js/scroll-snap@1.9.1

## 1.9.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.9.0
  - @zag-js/core@1.9.0
  - @zag-js/types@1.9.0
  - @zag-js/utils@1.9.0
  - @zag-js/dom-query@1.9.0
  - @zag-js/scroll-snap@1.9.0

## 1.8.2

### Patch Changes

- Updated dependencies [[`25d93b8`](https://github.com/chakra-ui/zag/commit/25d93b8be12e8df26ed04c5d298c66f54910fe85)]:
  - @zag-js/dom-query@1.8.2
  - @zag-js/core@1.8.2
  - @zag-js/scroll-snap@1.8.2
  - @zag-js/anatomy@1.8.2
  - @zag-js/types@1.8.2
  - @zag-js/utils@1.8.2

## 1.8.1

### Patch Changes

- Updated dependencies [[`c3c1642`](https://github.com/chakra-ui/zag/commit/c3c164296cd643f2fb7c12c0d1fe9c406eba352f)]:
  - @zag-js/dom-query@1.8.1
  - @zag-js/core@1.8.1
  - @zag-js/scroll-snap@1.8.1
  - @zag-js/anatomy@1.8.1
  - @zag-js/types@1.8.1
  - @zag-js/utils@1.8.1

## 1.8.0

### Patch Changes

- Updated dependencies [[`66f7828`](https://github.com/chakra-ui/zag/commit/66f7828541102fcf4f0fba05bb241e20a5ed45cb)]:
  - @zag-js/core@1.8.0
  - @zag-js/anatomy@1.8.0
  - @zag-js/types@1.8.0
  - @zag-js/utils@1.8.0
  - @zag-js/dom-query@1.8.0
  - @zag-js/scroll-snap@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.7.0
  - @zag-js/core@1.7.0
  - @zag-js/types@1.7.0
  - @zag-js/utils@1.7.0
  - @zag-js/dom-query@1.7.0
  - @zag-js/scroll-snap@1.7.0

## 1.6.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.2
  - @zag-js/core@1.6.2
  - @zag-js/types@1.6.2
  - @zag-js/utils@1.6.2
  - @zag-js/dom-query@1.6.2
  - @zag-js/scroll-snap@1.6.2

## 1.6.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.1
  - @zag-js/core@1.6.1
  - @zag-js/types@1.6.1
  - @zag-js/utils@1.6.1
  - @zag-js/dom-query@1.6.1
  - @zag-js/scroll-snap@1.6.1

## 1.6.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.6.0
  - @zag-js/core@1.6.0
  - @zag-js/types@1.6.0
  - @zag-js/utils@1.6.0
  - @zag-js/dom-query@1.6.0
  - @zag-js/scroll-snap@1.6.0

## 1.5.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.5.0
  - @zag-js/core@1.5.0
  - @zag-js/types@1.5.0
  - @zag-js/utils@1.5.0
  - @zag-js/dom-query@1.5.0
  - @zag-js/scroll-snap@1.5.0

## 1.4.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.2
  - @zag-js/core@1.4.2
  - @zag-js/types@1.4.2
  - @zag-js/utils@1.4.2
  - @zag-js/dom-query@1.4.2
  - @zag-js/scroll-snap@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.1
  - @zag-js/core@1.4.1
  - @zag-js/types@1.4.1
  - @zag-js/utils@1.4.1
  - @zag-js/dom-query@1.4.1
  - @zag-js/scroll-snap@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.4.0
  - @zag-js/core@1.4.0
  - @zag-js/types@1.4.0
  - @zag-js/utils@1.4.0
  - @zag-js/dom-query@1.4.0
  - @zag-js/scroll-snap@1.4.0

## 1.3.3

### Patch Changes

- Updated dependencies [[`66ba41b`](https://github.com/chakra-ui/zag/commit/66ba41bb10b232ff08e3cfbfc6cbf2a1c7449e21)]:
  - @zag-js/utils@1.3.3
  - @zag-js/core@1.3.3
  - @zag-js/anatomy@1.3.3
  - @zag-js/types@1.3.3
  - @zag-js/dom-query@1.3.3
  - @zag-js/scroll-snap@1.3.3

## 1.3.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.3.2
  - @zag-js/core@1.3.2
  - @zag-js/types@1.3.2
  - @zag-js/utils@1.3.2
  - @zag-js/dom-query@1.3.2
  - @zag-js/scroll-snap@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.3.1
  - @zag-js/core@1.3.1
  - @zag-js/types@1.3.1
  - @zag-js/utils@1.3.1
  - @zag-js/dom-query@1.3.1
  - @zag-js/scroll-snap@1.3.1

## 1.3.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.3.0
  - @zag-js/core@1.3.0
  - @zag-js/types@1.3.0
  - @zag-js/utils@1.3.0
  - @zag-js/dom-query@1.3.0
  - @zag-js/scroll-snap@1.3.0

## 1.2.1

### Patch Changes

- Updated dependencies [[`55620d5`](https://github.com/chakra-ui/zag/commit/55620d5b37a5504cb77d8d81bf05b1615be1a016)]:
  - @zag-js/scroll-snap@1.2.1
  - @zag-js/anatomy@1.2.1
  - @zag-js/core@1.2.1
  - @zag-js/types@1.2.1
  - @zag-js/utils@1.2.1
  - @zag-js/dom-query@1.2.1

## 1.2.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.2.0
  - @zag-js/core@1.2.0
  - @zag-js/types@1.2.0
  - @zag-js/utils@1.2.0
  - @zag-js/dom-query@1.2.0
  - @zag-js/scroll-snap@1.2.0

## 1.1.0

### Patch Changes

- [`b42e35e`](https://github.com/chakra-ui/zag/commit/b42e35e745e805bbb9ad2f18cdfd624dc55d06f5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `page` was not consumed in the machine

- Updated dependencies []:
  - @zag-js/anatomy@1.1.0
  - @zag-js/core@1.1.0
  - @zag-js/types@1.1.0
  - @zag-js/utils@1.1.0
  - @zag-js/dom-query@1.1.0
  - @zag-js/scroll-snap@1.1.0

## 1.0.2

### Patch Changes

- [`0a42ea8`](https://github.com/chakra-ui/zag/commit/0a42ea853edcbfdddf60d6b2e90b204a7e7d4419) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Enforce required `slideCount` to ensure machine works as expected

- Updated dependencies []:
  - @zag-js/anatomy@1.0.2
  - @zag-js/core@1.0.2
  - @zag-js/types@1.0.2
  - @zag-js/utils@1.0.2
  - @zag-js/dom-query@1.0.2
  - @zag-js/scroll-snap@1.0.2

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
  - @zag-js/dom-query@1.0.1
  - @zag-js/scroll-snap@1.0.1

## 1.0.0

### Patch Changes

- Updated dependencies [[`b1caa44`](https://github.com/chakra-ui/zag/commit/b1caa44085e7f1da0ad24fc7b25178081811646c)]:
  - @zag-js/core@1.0.0
  - @zag-js/anatomy@1.0.0
  - @zag-js/types@1.0.0
  - @zag-js/utils@1.0.0
  - @zag-js/dom-query@1.0.0
  - @zag-js/scroll-snap@1.0.0

## 0.82.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.82.2
  - @zag-js/core@0.82.2
  - @zag-js/types@0.82.2
  - @zag-js/utils@0.82.2
  - @zag-js/dom-query@0.82.2
  - @zag-js/scroll-snap@0.82.2

## 0.82.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.82.1
  - @zag-js/core@0.82.1
  - @zag-js/types@0.82.1
  - @zag-js/utils@0.82.1
  - @zag-js/dom-query@0.82.1
  - @zag-js/scroll-snap@0.82.1

## 0.82.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.82.0
  - @zag-js/core@0.82.0
  - @zag-js/types@0.82.0
  - @zag-js/utils@0.82.0
  - @zag-js/dom-query@0.82.0
  - @zag-js/scroll-snap@0.82.0

## 0.81.2

### Patch Changes

- Updated dependencies [[`e9313a3`](https://github.com/chakra-ui/zag/commit/e9313a3663285a05c9ac9ac92f1c09fcb27ac818)]:
  - @zag-js/dom-query@0.81.2
  - @zag-js/scroll-snap@0.81.2
  - @zag-js/anatomy@0.81.2
  - @zag-js/core@0.81.2
  - @zag-js/types@0.81.2
  - @zag-js/utils@0.81.2

## 0.81.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.81.1
  - @zag-js/core@0.81.1
  - @zag-js/types@0.81.1
  - @zag-js/utils@0.81.1
  - @zag-js/dom-query@0.81.1
  - @zag-js/scroll-snap@0.81.1

## 0.81.0

### Patch Changes

- [`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor and streamline packages

- Updated dependencies [[`792939f`](https://github.com/chakra-ui/zag/commit/792939f9d9eac5a97cc46f1b0ab286666ba1edd8),
  [`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68)]:
  - @zag-js/dom-query@0.81.0
  - @zag-js/types@0.81.0
  - @zag-js/scroll-snap@0.81.0
  - @zag-js/anatomy@0.81.0
  - @zag-js/core@0.81.0
  - @zag-js/utils@0.81.0

## 0.80.0

### Patch Changes

- Updated dependencies [[`d7617d1`](https://github.com/chakra-ui/zag/commit/d7617d1d95f93b3557eb88ba879737894da42d51)]:
  - @zag-js/dom-query@0.80.0
  - @zag-js/dom-event@0.80.0
  - @zag-js/scroll-snap@0.80.0
  - @zag-js/anatomy@0.80.0
  - @zag-js/core@0.80.0
  - @zag-js/types@0.80.0
  - @zag-js/utils@0.80.0

## 0.79.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.79.3
  - @zag-js/core@0.79.3
  - @zag-js/types@0.79.3
  - @zag-js/utils@0.79.3
  - @zag-js/dom-event@0.79.3
  - @zag-js/dom-query@0.79.3
  - @zag-js/scroll-snap@0.79.3

## 0.79.2

### Patch Changes

- Updated dependencies [[`525e645`](https://github.com/chakra-ui/zag/commit/525e645404f56c10919cc9d36279044dff253a08)]:
  - @zag-js/dom-query@0.79.2
  - @zag-js/dom-event@0.79.2
  - @zag-js/scroll-snap@0.79.2
  - @zag-js/anatomy@0.79.2
  - @zag-js/core@0.79.2
  - @zag-js/types@0.79.2
  - @zag-js/utils@0.79.2

## 0.79.1

### Patch Changes

- [`da214c0`](https://github.com/chakra-ui/zag/commit/da214c015a78ae8783a64991d0025dbcbc650659) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Re-export Orientation type

- Updated dependencies []:
  - @zag-js/anatomy@0.79.1
  - @zag-js/core@0.79.1
  - @zag-js/types@0.79.1
  - @zag-js/utils@0.79.1
  - @zag-js/dom-event@0.79.1
  - @zag-js/dom-query@0.79.1
  - @zag-js/scroll-snap@0.79.1

## 0.79.0

### Minor Changes

- [`0039721`](https://github.com/chakra-ui/zag/commit/00397219548e79bb3c831701051358c3ce20bf24) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - [Breaking] Redesign carousel machine to improve touch handling and
  performance. We changed the implementation to rely on the native CSS `scroll-snap` feature, and added new features.

### Patch Changes

- Updated dependencies [[`33d9d06`](https://github.com/chakra-ui/zag/commit/33d9d06e87aac6496ff0dad84bf550a42cb7c3a1)]:
  - @zag-js/scroll-snap@0.79.0
  - @zag-js/anatomy@0.79.0
  - @zag-js/core@0.79.0
  - @zag-js/types@0.79.0
  - @zag-js/utils@0.79.0
  - @zag-js/dom-event@0.79.0
  - @zag-js/dom-query@0.79.0

## 0.78.3

### Patch Changes

- Updated dependencies [[`5584a83`](https://github.com/chakra-ui/zag/commit/5584a833151ee9f2c2ef9c07b6d699addfbca18e)]:
  - @zag-js/core@0.78.3
  - @zag-js/anatomy@0.78.3
  - @zag-js/types@0.78.3
  - @zag-js/utils@0.78.3
  - @zag-js/dom-query@0.78.3

## 0.78.2

### Patch Changes

- Updated dependencies [[`ce85272`](https://github.com/chakra-ui/zag/commit/ce85272c3d64dd4c7bae911ec4e4b813234850c2)]:
  - @zag-js/dom-query@0.78.2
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
  - @zag-js/dom-query@0.78.1

## 0.78.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.78.0
  - @zag-js/core@0.78.0
  - @zag-js/types@0.78.0
  - @zag-js/utils@0.78.0
  - @zag-js/dom-query@0.78.0

## 0.77.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.77.1
  - @zag-js/core@0.77.1
  - @zag-js/types@0.77.1
  - @zag-js/utils@0.77.1
  - @zag-js/dom-query@0.77.1

## 0.77.0

### Patch Changes

- Updated dependencies [[`a2af4ad`](https://github.com/chakra-ui/zag/commit/a2af4adc6a0d9438e025eadd12eb7eb513131a90)]:
  - @zag-js/dom-query@0.77.0
  - @zag-js/utils@0.77.0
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
  - @zag-js/dom-query@0.76.0

## 0.75.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.75.0
  - @zag-js/core@0.75.0
  - @zag-js/types@0.75.0
  - @zag-js/utils@0.75.0
  - @zag-js/dom-query@0.75.0

## 0.74.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.2
  - @zag-js/core@0.74.2
  - @zag-js/types@0.74.2
  - @zag-js/utils@0.74.2
  - @zag-js/dom-query@0.74.2

## 0.74.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.1
  - @zag-js/core@0.74.1
  - @zag-js/types@0.74.1
  - @zag-js/utils@0.74.1
  - @zag-js/dom-query@0.74.1

## 0.74.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.74.0
  - @zag-js/core@0.74.0
  - @zag-js/types@0.74.0
  - @zag-js/utils@0.74.0
  - @zag-js/dom-query@0.74.0

## 0.73.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.73.1
  - @zag-js/core@0.73.1
  - @zag-js/types@0.73.1
  - @zag-js/utils@0.73.1
  - @zag-js/dom-query@0.73.1

## 0.73.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.73.0
  - @zag-js/core@0.73.0
  - @zag-js/types@0.73.0
  - @zag-js/utils@0.73.0
  - @zag-js/dom-query@0.73.0

## 0.72.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.72.0
  - @zag-js/core@0.72.0
  - @zag-js/types@0.72.0
  - @zag-js/utils@0.72.0
  - @zag-js/dom-query@0.72.0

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
  - @zag-js/dom-query@0.71.0

## 0.70.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.70.0
  - @zag-js/core@0.70.0
  - @zag-js/types@0.70.0
  - @zag-js/utils@0.70.0
  - @zag-js/dom-query@0.70.0

## 0.69.0

### Patch Changes

- Updated dependencies [[`bf57d7b`](https://github.com/chakra-ui/zag/commit/bf57d7b3933daf9974eaefc443da6f3c37706bb4)]:
  - @zag-js/dom-query@0.69.0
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
  - @zag-js/dom-query@0.68.1

## 0.68.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.68.0
  - @zag-js/core@0.68.0
  - @zag-js/types@0.68.0
  - @zag-js/utils@0.68.0
  - @zag-js/dom-query@0.68.0

## 0.67.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.67.0
  - @zag-js/core@0.67.0
  - @zag-js/types@0.67.0
  - @zag-js/utils@0.67.0
  - @zag-js/dom-query@0.67.0

## 0.66.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.66.1
  - @zag-js/core@0.66.1
  - @zag-js/types@0.66.1
  - @zag-js/utils@0.66.1
  - @zag-js/dom-query@0.66.1

## 0.66.0

### Patch Changes

- Updated dependencies []:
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
  - @zag-js/dom-query@0.65.1

## 0.65.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.65.0
  - @zag-js/core@0.65.0
  - @zag-js/types@0.65.0
  - @zag-js/utils@0.65.0
  - @zag-js/dom-query@0.65.0

## 0.64.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.64.0
  - @zag-js/core@0.64.0
  - @zag-js/types@0.64.0
  - @zag-js/utils@0.64.0
  - @zag-js/dom-query@0.64.0

## 0.63.0

### Patch Changes

- Updated dependencies [[`ca437b9`](https://github.com/chakra-ui/zag/commit/ca437b94b49760742bad69aa57a3d6527219782a)]:
  - @zag-js/dom-query@0.63.0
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
  - @zag-js/dom-query@0.62.1

## 0.62.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.62.0
  - @zag-js/core@0.62.0
  - @zag-js/types@0.62.0
  - @zag-js/utils@0.62.0
  - @zag-js/dom-query@0.62.0

## 0.61.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.61.1
  - @zag-js/core@0.61.1
  - @zag-js/types@0.61.1
  - @zag-js/utils@0.61.1
  - @zag-js/dom-query@0.61.1

## 0.61.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.61.0
  - @zag-js/core@0.61.0
  - @zag-js/types@0.61.0
  - @zag-js/utils@0.61.0
  - @zag-js/dom-query@0.61.0

## 0.60.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.60.0
  - @zag-js/anatomy@0.60.0
  - @zag-js/types@0.60.0
  - @zag-js/utils@0.60.0
  - @zag-js/dom-query@0.60.0

## 0.59.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.59.0
  - @zag-js/core@0.59.0
  - @zag-js/types@0.59.0
  - @zag-js/utils@0.59.0
  - @zag-js/dom-query@0.59.0

## 0.58.3

### Patch Changes

- [`83fa8f6`](https://github.com/chakra-ui/zag/commit/83fa8f67f5bb3459c04087df7a665186c188c445) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where next and previous buttons don't loop currently
  when using setting both `slidesPerView` and `loop`

- Updated dependencies []:
  - @zag-js/anatomy@0.58.3
  - @zag-js/core@0.58.3
  - @zag-js/types@0.58.3
  - @zag-js/utils@0.58.3
  - @zag-js/dom-query@0.58.3

## 0.58.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.2
  - @zag-js/core@0.58.2
  - @zag-js/types@0.58.2
  - @zag-js/utils@0.58.2
  - @zag-js/dom-query@0.58.2

## 0.58.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.58.1
  - @zag-js/core@0.58.1
  - @zag-js/types@0.58.1
  - @zag-js/utils@0.58.1
  - @zag-js/dom-query@0.58.1

## 0.58.0

### Minor Changes

- [`9216a62`](https://github.com/chakra-ui/zag/commit/9216a625e1be9f7dd169501515297a8214f12b93) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Ensure consistent application of form related properties like
  `invalid`, `required`, and `readOnly`
  - Export `Service` from all machines for use in Lit based components.

### Patch Changes

- Updated dependencies [[`9216a62`](https://github.com/chakra-ui/zag/commit/9216a625e1be9f7dd169501515297a8214f12b93)]:
  - @zag-js/dom-query@0.58.0
  - @zag-js/anatomy@0.58.0
  - @zag-js/core@0.58.0
  - @zag-js/types@0.58.0
  - @zag-js/utils@0.58.0

## 0.57.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.57.0
  - @zag-js/core@0.57.0
  - @zag-js/types@0.57.0
  - @zag-js/utils@0.57.0
  - @zag-js/dom-query@0.57.0

## 0.56.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.56.1
  - @zag-js/core@0.56.1
  - @zag-js/types@0.56.1
  - @zag-js/utils@0.56.1
  - @zag-js/dom-query@0.56.1

## 0.56.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.56.0
  - @zag-js/core@0.56.0
  - @zag-js/types@0.56.0
  - @zag-js/utils@0.56.0
  - @zag-js/dom-query@0.56.0

## 0.55.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.55.0
  - @zag-js/core@0.55.0
  - @zag-js/types@0.55.0
  - @zag-js/utils@0.55.0
  - @zag-js/dom-query@0.55.0

## 0.54.0

### Patch Changes

- Updated dependencies [[`590c177`](https://github.com/chakra-ui/zag/commit/590c1779f5208fb99114c872175e779508f2f96d)]:
  - @zag-js/core@0.54.0
  - @zag-js/anatomy@0.54.0
  - @zag-js/types@0.54.0
  - @zag-js/utils@0.54.0
  - @zag-js/dom-query@0.54.0

## 0.53.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.53.0
  - @zag-js/core@0.53.0
  - @zag-js/types@0.53.0
  - @zag-js/utils@0.53.0
  - @zag-js/dom-query@0.53.0

## 0.52.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.52.0
  - @zag-js/core@0.52.0
  - @zag-js/types@0.52.0
  - @zag-js/utils@0.52.0
  - @zag-js/dom-query@0.52.0

## 0.51.2

### Patch Changes

- Updated dependencies [[`62eb21b`](https://github.com/chakra-ui/zag/commit/62eb21b60355dd0645936baf4692315134e7488c),
  [`70c2108`](https://github.com/chakra-ui/zag/commit/70c2108928746583687ac50ec51bc701c217ffdc)]:
  - @zag-js/core@0.51.2
  - @zag-js/dom-query@0.51.2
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
  - @zag-js/dom-query@0.51.1

## 0.51.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.51.0
  - @zag-js/core@0.51.0
  - @zag-js/types@0.51.0
  - @zag-js/utils@0.51.0
  - @zag-js/dom-query@0.51.0

## 0.50.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.50.0
  - @zag-js/core@0.50.0
  - @zag-js/types@0.50.0
  - @zag-js/utils@0.50.0
  - @zag-js/dom-query@0.50.0

## 0.49.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.49.0
  - @zag-js/anatomy@0.49.0
  - @zag-js/types@0.49.0
  - @zag-js/utils@0.49.0
  - @zag-js/dom-query@0.49.0

## 0.48.0

### Minor Changes

- [#1435](https://github.com/chakra-ui/zag/pull/1435)
  [`23ed828`](https://github.com/chakra-ui/zag/commit/23ed8283e8190fc9fb6496f4ba8c5eff78bda2d7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Rename `api.getItemState` properties
  - `isCurrent` to `current`
  - `isNext` to `next`
  - `isPrevious` to `previous`
  - `isInView` to `inView`
  - Rename `api.isAutoPlay` to `api.autoPlaying`

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.48.0
  - @zag-js/core@0.48.0
  - @zag-js/types@0.48.0
  - @zag-js/utils@0.48.0
  - @zag-js/dom-query@0.48.0

## 0.47.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.47.0
  - @zag-js/core@0.47.0
  - @zag-js/types@0.47.0
  - @zag-js/utils@0.47.0
  - @zag-js/dom-query@0.47.0

## 0.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.46.0
  - @zag-js/core@0.46.0
  - @zag-js/types@0.46.0
  - @zag-js/utils@0.46.0
  - @zag-js/dom-query@0.46.0

## 0.45.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.45.0
  - @zag-js/core@0.45.0
  - @zag-js/types@0.45.0
  - @zag-js/utils@0.45.0
  - @zag-js/dom-query@0.45.0

## 0.44.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.44.0
  - @zag-js/core@0.44.0
  - @zag-js/types@0.44.0
  - @zag-js/utils@0.44.0
  - @zag-js/dom-query@0.44.0

## 0.43.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.43.0
  - @zag-js/core@0.43.0
  - @zag-js/types@0.43.0
  - @zag-js/utils@0.43.0
  - @zag-js/dom-query@0.43.0

## 0.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.42.0
  - @zag-js/core@0.42.0
  - @zag-js/types@0.42.0
  - @zag-js/utils@0.42.0
  - @zag-js/dom-query@0.42.0

## 0.41.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.41.0
  - @zag-js/core@0.41.0
  - @zag-js/types@0.41.0
  - @zag-js/utils@0.41.0
  - @zag-js/dom-query@0.41.0

## 0.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.40.0
  - @zag-js/core@0.40.0
  - @zag-js/types@0.40.0
  - @zag-js/utils@0.40.0
  - @zag-js/dom-query@0.40.0

## 0.39.0

### Patch Changes

- Updated dependencies []:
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
  - @zag-js/dom-query@0.38.1

## 0.38.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.38.0
  - @zag-js/core@0.38.0
  - @zag-js/types@0.38.0
  - @zag-js/utils@0.38.0
  - @zag-js/dom-query@0.38.0

## 0.37.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.37.3
  - @zag-js/core@0.37.3
  - @zag-js/types@0.37.3
  - @zag-js/utils@0.37.3
  - @zag-js/dom-query@0.37.3

## 0.37.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.37.2
  - @zag-js/core@0.37.2
  - @zag-js/types@0.37.2
  - @zag-js/utils@0.37.2
  - @zag-js/dom-query@0.37.2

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
  - @zag-js/dom-query@0.37.1

## 0.37.0

### Minor Changes

- [`2a024fb`](https://github.com/chakra-ui/zag/commit/2a024fbd2e98343218d4d658e91f1d8c751e1a4d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose all machine context properties as array to improve DX of
  building design system components.

### Patch Changes

- Updated dependencies [[`2a024fb`](https://github.com/chakra-ui/zag/commit/2a024fbd2e98343218d4d658e91f1d8c751e1a4d)]:
  - @zag-js/types@0.37.0
  - @zag-js/anatomy@0.37.0
  - @zag-js/core@0.37.0
  - @zag-js/utils@0.37.0
  - @zag-js/dom-query@0.37.0

## 0.36.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.3
  - @zag-js/core@0.36.3
  - @zag-js/types@0.36.3
  - @zag-js/utils@0.36.3
  - @zag-js/dom-query@0.36.3

## 0.36.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.2
  - @zag-js/core@0.36.2
  - @zag-js/types@0.36.2
  - @zag-js/utils@0.36.2
  - @zag-js/dom-query@0.36.2

## 0.36.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.1
  - @zag-js/core@0.36.1
  - @zag-js/types@0.36.1
  - @zag-js/utils@0.36.1
  - @zag-js/dom-query@0.36.1

## 0.36.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.36.0
  - @zag-js/core@0.36.0
  - @zag-js/types@0.36.0
  - @zag-js/utils@0.36.0
  - @zag-js/dom-query@0.36.0

## 0.35.0

### Patch Changes

- Updated dependencies [[`0216161`](https://github.com/chakra-ui/zag/commit/0216161fd3d429409abc96941d33a0c333ef8d36)]:
  - @zag-js/core@0.35.0
  - @zag-js/anatomy@0.35.0
  - @zag-js/types@0.35.0
  - @zag-js/utils@0.35.0
  - @zag-js/dom-query@0.35.0

## 0.34.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.34.0
  - @zag-js/core@0.34.0
  - @zag-js/types@0.34.0
  - @zag-js/utils@0.34.0
  - @zag-js/dom-query@0.34.0

## 0.33.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.33.2
  - @zag-js/core@0.33.2
  - @zag-js/types@0.33.2
  - @zag-js/utils@0.33.2
  - @zag-js/dom-query@0.33.2

## 0.33.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/core@0.33.1
  - @zag-js/anatomy@0.33.1
  - @zag-js/types@0.33.1
  - @zag-js/utils@0.33.1
  - @zag-js/dom-query@0.33.1

## 0.33.0

### Patch Changes

- Updated dependencies [[`7872cdf`](https://github.com/chakra-ui/zag/commit/7872cdf8aeb28b9a30cd4a016bd12e5366054511)]:
  - @zag-js/core@0.33.0
  - @zag-js/anatomy@0.33.0
  - @zag-js/types@0.33.0
  - @zag-js/utils@0.33.0
  - @zag-js/dom-query@0.33.0

## 0.32.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.32.1
  - @zag-js/core@0.32.1
  - @zag-js/types@0.32.1
  - @zag-js/utils@0.32.1
  - @zag-js/dom-query@0.32.1

## 0.32.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.32.0
  - @zag-js/core@0.32.0
  - @zag-js/types@0.32.0
  - @zag-js/utils@0.32.0
  - @zag-js/dom-query@0.32.0

## 0.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.31.1
  - @zag-js/core@0.31.1
  - @zag-js/types@0.31.1
  - @zag-js/utils@0.31.1
  - @zag-js/dom-query@0.31.1

## 0.31.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.31.0
  - @zag-js/core@0.31.0
  - @zag-js/types@0.31.0
  - @zag-js/utils@0.31.0
  - @zag-js/dom-query@0.31.0

## 0.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.30.0
  - @zag-js/core@0.30.0
  - @zag-js/types@0.30.0
  - @zag-js/utils@0.30.0
  - @zag-js/dom-query@0.30.0

## 0.29.0

### Minor Changes

- [`b34c87f3`](https://github.com/chakra-ui/zag/commit/b34c87f30dd2803fa42551eac135b712814d661c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose more internal for better DX when building component
  libraries.

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.29.0
  - @zag-js/core@0.29.0
  - @zag-js/types@0.29.0
  - @zag-js/utils@0.29.0
  - @zag-js/dom-query@0.29.0

## 0.28.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.28.1
  - @zag-js/core@0.28.1
  - @zag-js/types@0.28.1
  - @zag-js/utils@0.28.1
  - @zag-js/dom-query@0.28.1

## 0.28.0

### Patch Changes

- Updated dependencies [[`e433b3ee`](https://github.com/chakra-ui/zag/commit/e433b3ee5b49a1099b8be2df99a4a5056fc1ecfd)]:
  - @zag-js/utils@0.28.0
  - @zag-js/core@0.28.0
  - @zag-js/anatomy@0.28.0
  - @zag-js/types@0.28.0
  - @zag-js/dom-query@0.28.0

## 0.27.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.27.1
  - @zag-js/core@0.27.1
  - @zag-js/types@0.27.1
  - @zag-js/utils@0.27.1
  - @zag-js/dom-query@0.27.1

## 0.27.0

### Patch Changes

- Updated dependencies [[`152b0a78`](https://github.com/chakra-ui/zag/commit/152b0a78b6ba18442f38164ce90789bc243f6e00)]:
  - @zag-js/core@0.27.0
  - @zag-js/anatomy@0.27.0
  - @zag-js/types@0.27.0
  - @zag-js/utils@0.27.0
  - @zag-js/dom-query@0.27.0

## 0.26.0

### Patch Changes

- [`041a9e00`](https://github.com/chakra-ui/zag/commit/041a9e00e503ce62a198db45ea7b757de7c39263) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `dir` attribute was not applied to all element
  parts

- Updated dependencies []:
  - @zag-js/anatomy@0.26.0
  - @zag-js/core@0.26.0
  - @zag-js/types@0.26.0
  - @zag-js/utils@0.26.0
  - @zag-js/dom-query@0.26.0

## 0.25.0

### Minor Changes

- [`2f386d7e`](https://github.com/chakra-ui/zag/commit/2f386d7e5f02693a56e263626cc3754e346199ac) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rename `onSlideChange` to `onIndexChange`

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.25.0
  - @zag-js/core@0.25.0
  - @zag-js/types@0.25.0
  - @zag-js/utils@0.25.0
  - @zag-js/dom-query@0.25.0

## 0.24.0

### Minor Changes

- [`be34b47d`](https://github.com/chakra-ui/zag/commit/be34b47dcb1e0ed42f9eb889320f7ed4ba2d26f5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor component naming convention
  - `slideGroupProps` -> `itemGroupProps`
  - `getSlideProps` -> `getItemProps`
  - `nextSlideTrigger` -> `nextTrigger`
  - `prevSlideTrigger` -> `prevTrigger`

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.24.0
  - @zag-js/core@0.24.0
  - @zag-js/types@0.24.0
  - @zag-js/utils@0.24.0
  - @zag-js/dom-query@0.24.0

## 0.23.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.23.0
  - @zag-js/core@0.23.0
  - @zag-js/types@0.23.0
  - @zag-js/utils@0.23.0
  - @zag-js/dom-query@0.23.0

## 0.22.0

### Patch Changes

- [`25095948`](https://github.com/chakra-ui/zag/commit/25095948d25c0d5e8d3088de939eacc9961dbfe4) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Ensure `dir` context property is reflected in parts

- Updated dependencies []:
  - @zag-js/anatomy@0.22.0
  - @zag-js/core@0.22.0
  - @zag-js/types@0.22.0
  - @zag-js/utils@0.22.0
  - @zag-js/dom-query@0.22.0

## 0.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.21.0
  - @zag-js/core@0.21.0
  - @zag-js/types@0.21.0
  - @zag-js/utils@0.21.0
  - @zag-js/dom-query@0.21.0

## 0.20.0

### Minor Changes

- [#862](https://github.com/chakra-ui/zag/pull/862)
  [`9a3a82f0`](https://github.com/chakra-ui/zag/commit/9a3a82f0b3738beda59c313fafd51360e6b0322f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - BREAKING: Unify all callbacks to follow a consistent naming
  convention

### Patch Changes

- [`942db6ca`](https://github.com/chakra-ui/zag/commit/942db6caf9f699d6af56929c835b10ae80cfbc85) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove toggle machine

- Updated dependencies [[`9a3a82f0`](https://github.com/chakra-ui/zag/commit/9a3a82f0b3738beda59c313fafd51360e6b0322f),
  [`942db6ca`](https://github.com/chakra-ui/zag/commit/942db6caf9f699d6af56929c835b10ae80cfbc85)]:
  - @zag-js/types@0.20.0
  - @zag-js/anatomy@0.20.0
  - @zag-js/core@0.20.0
  - @zag-js/utils@0.20.0
  - @zag-js/dom-query@0.20.0

## 0.19.1

### Patch Changes

- [`f5dff3f4`](https://github.com/chakra-ui/zag/commit/f5dff3f4e1a13d5315d3bcfcc1295952b46e4016) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where change callbacks could be executed excessively
  when no value changed.

- Updated dependencies [[`f5dff3f4`](https://github.com/chakra-ui/zag/commit/f5dff3f4e1a13d5315d3bcfcc1295952b46e4016),
  [`3f0b6a19`](https://github.com/chakra-ui/zag/commit/3f0b6a19dcf9779846efb2bc093235299301bbdb)]:
  - @zag-js/utils@0.19.1
  - @zag-js/core@0.19.1
  - @zag-js/anatomy@0.19.1
  - @zag-js/types@0.19.1
  - @zag-js/dom-query@0.19.1

## 0.19.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.19.0
  - @zag-js/core@0.19.0
  - @zag-js/types@0.19.0
  - @zag-js/utils@0.19.0
  - @zag-js/dom-query@0.19.0

## 0.18.0

### Patch Changes

- Updated dependencies [[`224cbbb0`](https://github.com/chakra-ui/zag/commit/224cbbb02eef713d81acbee627dd9a0ed745c7fa)]:
  - @zag-js/utils@0.18.0
  - @zag-js/core@0.18.0
  - @zag-js/anatomy@0.18.0
  - @zag-js/types@0.18.0
  - @zag-js/dom-query@0.18.0

## 0.17.0

### Minor Changes

- [#789](https://github.com/chakra-ui/zag/pull/789)
  [`db81eaab`](https://github.com/chakra-ui/zag/commit/db81eaab8c8b06d74cf81d46fa145f4b480b7e82) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor machine event handling and rename `PublicApi` to `Api`

### Patch Changes

- Updated dependencies [[`db81eaab`](https://github.com/chakra-ui/zag/commit/db81eaab8c8b06d74cf81d46fa145f4b480b7e82)]:
  - @zag-js/dom-query@0.17.0
  - @zag-js/anatomy@0.17.0
  - @zag-js/core@0.17.0
  - @zag-js/types@0.17.0
  - @zag-js/utils@0.17.0

## 0.16.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.16.0
  - @zag-js/core@0.16.0
  - @zag-js/types@0.16.0
  - @zag-js/utils@0.16.0
  - @zag-js/dom-query@0.16.0

## 0.15.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.15.0
  - @zag-js/core@0.15.0
  - @zag-js/types@0.15.0
  - @zag-js/utils@0.15.0
  - @zag-js/dom-query@0.15.0

## 0.14.0

### Minor Changes

- [#778](https://github.com/chakra-ui/zag/pull/778)
  [`efa54cc8`](https://github.com/chakra-ui/zag/commit/efa54cc89ac777a1cf47759c523e2174fcf3ee20) Thanks
  [@cschroeter](https://github.com/cschroeter)! - ## Breaking Changes

  Rename nextTrigger, prevTrigger to nextSlideTrigger and prevSlideTrigger to be more explicit.

### Patch Changes

- [`7cf380b0`](https://github.com/chakra-ui/zag/commit/7cf380b0d3019507181b79e0fe99e894d9e83030) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Refactor machines to avoid the use of `dom.queryById`, this
  causes the machine to throw in React when the `key` of an element is reassigned.
  - Remove `queryById` from the `createScope` function.

- Updated dependencies [[`7cf380b0`](https://github.com/chakra-ui/zag/commit/7cf380b0d3019507181b79e0fe99e894d9e83030)]:
  - @zag-js/dom-query@0.14.0
  - @zag-js/anatomy@0.14.0
  - @zag-js/core@0.14.0
  - @zag-js/types@0.14.0
  - @zag-js/utils@0.14.0

## 0.13.0

### Patch Changes

- Updated dependencies [[`4a2d8b77`](https://github.com/chakra-ui/zag/commit/4a2d8b77d1e71ad6b6c10134bc4186db6e6c0414)]:
  - @zag-js/core@0.13.0
  - @zag-js/anatomy@0.13.0
  - @zag-js/types@0.13.0
  - @zag-js/utils@0.13.0
  - @zag-js/dom-query@0.13.0

## 0.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.12.0
  - @zag-js/core@0.12.0
  - @zag-js/types@0.12.0
  - @zag-js/utils@0.12.0
  - @zag-js/dom-query@0.12.0

## 0.11.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.11.2
  - @zag-js/core@0.11.2
  - @zag-js/types@0.11.2
  - @zag-js/utils@0.11.2
  - @zag-js/dom-query@0.11.2

## 0.11.1

### Patch Changes

- [`a88bee43`](https://github.com/chakra-ui/zag/commit/a88bee43969a8dc217619d14bd1b7c26a6305915) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Expose the types and add `onClick` to carousel indicator

- Updated dependencies []:
  - @zag-js/anatomy@0.11.1
  - @zag-js/core@0.11.1
  - @zag-js/types@0.11.1
  - @zag-js/utils@0.11.1
  - @zag-js/dom-query@0.11.1

## 0.11.0

### Patch Changes

- [`4f371874`](https://github.com/chakra-ui/zag/commit/4f3718742dc88a2cd8726bdd889c9bbde94f5bce) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rebuild all packages using tsup

- Updated dependencies [[`4f371874`](https://github.com/chakra-ui/zag/commit/4f3718742dc88a2cd8726bdd889c9bbde94f5bce)]:
  - @zag-js/dom-query@0.11.0
  - @zag-js/utils@0.11.0
  - @zag-js/anatomy@0.11.0
  - @zag-js/types@0.11.0
  - @zag-js/core@0.11.0

## 0.10.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.10.5
  - @zag-js/core@0.10.5
  - @zag-js/types@0.10.5
  - @zag-js/utils@0.10.5
  - @zag-js/dom-query@0.10.5

## 0.10.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.10.4
  - @zag-js/core@0.10.4
  - @zag-js/types@0.10.4
  - @zag-js/utils@0.10.4
  - @zag-js/dom-query@0.10.4

## 0.10.3

### Patch Changes

- [`c59a8dec`](https://github.com/chakra-ui/zag/commit/c59a8dec15ab57d218823bfe7af6d723972be6c7) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Use vite to build packages

- Updated dependencies [[`c59a8dec`](https://github.com/chakra-ui/zag/commit/c59a8dec15ab57d218823bfe7af6d723972be6c7),
  [`775f11c9`](https://github.com/chakra-ui/zag/commit/775f11c96759197fcbad14b5b8a0fbde095efc55)]:
  - @zag-js/anatomy@0.10.3
  - @zag-js/core@0.10.3
  - @zag-js/types@0.10.3
  - @zag-js/utils@0.10.3
  - @zag-js/dom-query@0.10.3

## 0.10.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.10.2
  - @zag-js/core@0.10.2
  - @zag-js/types@0.10.2
  - @zag-js/utils@0.10.2
  - @zag-js/dom-query@0.10.2

## 0.10.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.10.1
  - @zag-js/core@0.10.1
  - @zag-js/types@0.10.1
  - @zag-js/utils@0.10.1
  - @zag-js/dom-query@0.10.1

## 0.10.0

### Patch Changes

- Updated dependencies [[`e8ac03ef`](https://github.com/chakra-ui/zag/commit/e8ac03ef4b820773a5875db861735e2aac8f29da),
  [`d2838286`](https://github.com/chakra-ui/zag/commit/d2838286fc13acae3f0818653d5feee982703f23),
  [`2a1fb4a0`](https://github.com/chakra-ui/zag/commit/2a1fb4a0740e6ad8e2902265e14597f087007675),
  [`a30258e8`](https://github.com/chakra-ui/zag/commit/a30258e8137bfba5811471919e463b79039848b6)]:
  - @zag-js/dom-query@0.10.0
  - @zag-js/anatomy@0.10.0
  - @zag-js/types@0.10.0
  - @zag-js/core@0.10.0
  - @zag-js/utils@0.10.0

## 0.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@0.9.2
  - @zag-js/core@0.9.2
  - @zag-js/types@0.9.2
  - @zag-js/utils@0.9.2
  - @zag-js/dom-query@0.9.2

## 0.9.1

### Patch Changes

- [`8469daa1`](https://github.com/chakra-ui/zag/commit/8469daa15fd7f2c0a80869a8715b0342bd3c355f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Force release every package to fix regression

- Updated dependencies [[`8469daa1`](https://github.com/chakra-ui/zag/commit/8469daa15fd7f2c0a80869a8715b0342bd3c355f)]:
  - @zag-js/anatomy@0.9.1
  - @zag-js/core@0.9.1
  - @zag-js/types@0.9.1
  - @zag-js/utils@0.9.1
  - @zag-js/dom-query@0.9.1

## 0.9.0

### Patch Changes

- Updated dependencies [[`6274ed5e`](https://github.com/chakra-ui/zag/commit/6274ed5e460400ef7038d2b3b6c1f0ce679ca649)]:
  - @zag-js/anatomy@0.9.0

## 0.7.0

### Patch Changes

- [`99b9ba52`](https://github.com/chakra-ui/zag/commit/99b9ba52a56bab0d89948a3f43616a6f44ead7ad) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve support for spacing and slides per view

- [`d3c11c51`](https://github.com/chakra-ui/zag/commit/d3c11c510dedda6d86159ed7e5736d9e7083c028) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Ensure ids of underlying elements can customized based on `ids`
  context property.

- Updated dependencies [[`413cdf18`](https://github.com/chakra-ui/zag/commit/413cdf180f718469c9c8b879a43aa4501d1ae59c)]:
  - @zag-js/core@0.7.0

## 0.5.0

### Patch Changes

- Updated dependencies [[`ec07ff35`](https://github.com/chakra-ui/zag/commit/ec07ff3590916ebcb4450b64207370ee2af9d3d1),
  [`54377b1c`](https://github.com/chakra-ui/zag/commit/54377b1c4ed85deb06453a00648b7c2c1f0c72df)]:
  - @zag-js/core@0.5.0
  - @zag-js/types@0.5.0

## 0.0.4

### Patch Changes

- Updated dependencies [[`30dbeb28`](https://github.com/chakra-ui/zag/commit/30dbeb282f7901c33518097a0e1dd9a857f7efb0)]:
  - @zag-js/utils@0.3.4
  - @zag-js/core@0.2.12

## 0.0.3

### Patch Changes

- [`02519621`](https://github.com/chakra-ui/zag/commit/0251962117aa330d9b47eac70cc613186569fa1c) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Fix issue where carousel anatomy was not exported

- Updated dependencies [[`1e10b1f4`](https://github.com/chakra-ui/zag/commit/1e10b1f40016f5c9bdf0924a3470b9383c0dbce2)]:
  - @zag-js/core@0.2.11

## 0.0.2

### Patch Changes

- Updated dependencies [[`1446d88b`](https://github.com/chakra-ui/zag/commit/1446d88bff3848f2a2ec0a793ee83281cda966e8)]:
  - @zag-js/dom-query@0.1.4

## 0.0.1

### Patch Changes

- [#536](https://github.com/chakra-ui/zag/pull/536)
  [`aabc9aed`](https://github.com/chakra-ui/zag/commit/aabc9aed93ae3f49e2cec8d8b28edd23a337ce99) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor all packages to have proper dependency structure and
  bundle size.

- Updated dependencies [[`aabc9aed`](https://github.com/chakra-ui/zag/commit/aabc9aed93ae3f49e2cec8d8b28edd23a337ce99)]:
  - @zag-js/dom-query@0.1.3
  - @zag-js/core@0.2.10
