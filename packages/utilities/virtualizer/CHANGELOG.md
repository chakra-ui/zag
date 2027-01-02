# @zag-js/virtualizer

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

### Major Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Replace the style, ARIA and measurement
  helpers with prop getters, and measure rendered items automatically. `handleScroll`, the `measure*` refs,
  `getItemState`, `getRenderedRange`, `setScrollElement` and `getScrollHandler` are removed.

  ```diff
  - <div ref={ref} onScroll={virtualizer.handleScroll} style={virtualizer.getContainerStyle()}>
  -   <div style={{ height: virtualizer.getTotalSize(), position: "relative" }}>
  + <div ref={ref} {...virtualizer.getRootProps()}>
  +   <div {...virtualizer.getContentProps()}>
        {virtualizer.getVirtualItems().map((item) => (
  -       <div key={item.key} ref={item.measureElement} style={virtualizer.getItemStyle(item)}>
  +       <div key={item.key} {...virtualizer.getItemProps(item)}>
  ```

  - **Breaking:** Rename `estimatedSize` to `estimatedItemSize`, and default `scrollToIndex` and the grid's scroll
    methods to `align: "auto"`.

  - Add `TableVirtualizer` for native tables, with column windowing and pinned columns.

  - Add `stickToEnd`, `onStickToEndChange`, `scrollToEnd()` and `getStickToEndState()` for chat and log views, keeping
    the newest item in view as items arrive until the user scrolls up.

  - Add `itemSize`, `retainedIndexes`, `onEndReached`, `getTrailingProps`, `getItemMetrics`, `getIndexAtOffset`,
    `remeasure`, `aria: false`, and development warnings for common setup mistakes.

  - Keep measured sizes by `indexToKey` through inserts, sorts and prepends, and keep the view still when rows above it
    are measured.

  - Fit waterfall columns to the client width, so they no longer sit under the scrollbar.

  - Fix items rendered during a fast scroll overlapping at their estimated positions until scrolling stopped.

  - Fix `scrollToIndex` ignoring the scrollbar, `padding` and `scroll-padding`.

  - Fix `updateOptions` re-rendering for options rebuilt with the same content.

### Patch Changes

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

## 2.0.0-next.3

### Patch Changes

- [#3308](https://github.com/chakra-ui/zag/pull/3308)
  [`2233444`](https://github.com/chakra-ui/zag/commit/22334447b60d1640c004f088a828e9de39d48de2) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Fixed issue where a grid virtualizer reused after
  `destroy()` reported a total size of zero, leaving the scroller with nothing to scroll (React Strict Mode remount).
  `init()` now rebuilds the size trackers `destroy()` released, and notifies subscribers so they re-render with the
  restored size.

- [#3308](https://github.com/chakra-ui/zag/pull/3308)
  [`aa2b456`](https://github.com/chakra-ui/zag/commit/aa2b45686df65373557eabbfac967ae1e7ac090f) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Fixed issues with the generated style helpers.

  - Fixed issue where `getContentStyle()` and related helpers returned unitless numbers that browsers ignore as CSS.
  - Fixed issue where the content element shrank inside a flex scroller. `getContentStyle()` now sets `flex-shrink: 0`.

- Updated dependencies []:
  - @zag-js/dom-query@2.0.0-next.3

## 2.0.0-next.2

### Patch Changes

- [`8b3f4e5`](https://github.com/chakra-ui/zag/commit/8b3f4e5e03adcad5ff5e37e573d2e00822f340c7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fixed issue where `init()` after `destroy()` left the instance
  inert (React Strict Mode remount). Scroll and store updates are ignored while `isDestroyed` is true, and `init()` did
  not clear that flag.
- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`06ddeb3`](https://github.com/chakra-ui/zag/commit/06ddeb3a01fb418cdfcb583b5e7e2308cc378b05),
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb)]:
  - @zag-js/dom-query@2.0.0-next.2

## 2.0.0-next.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@2.0.0-next.1

## 2.0.0-next.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@2.0.0-next.0
