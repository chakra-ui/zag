# @zag-js/segmented-control

## 2.0.0-next.8

### Patch Changes

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`4da12bd`](https://github.com/chakra-ui/zag/commit/4da12bdb3ce5ece77e67fa955e16f139f54dc072) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix the arrow keys, Home and End landing on items the
  page hides.
- Updated dependencies [[`0693751`](https://github.com/chakra-ui/zag/commit/06937512f30dcf46852b069673bcca7b797c7bf0),
  [`1093dd2`](https://github.com/chakra-ui/zag/commit/1093dd2487d3708006c9d02a1317272e8577b7a4),
  [`3b84aee`](https://github.com/chakra-ui/zag/commit/3b84aeec88294a278811c00c90d51d5d4b10ebf1),
  [`58ba4b8`](https://github.com/chakra-ui/zag/commit/58ba4b883c46559c17779ab191a96b2226d05bc2)]:
  - @zag-js/utils@2.0.0-next.8
  - @zag-js/dom-query@2.0.0-next.8
  - @zag-js/core@2.0.0-next.8
  - @zag-js/anatomy@2.0.0-next.8
  - @zag-js/types@2.0.0-next.8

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

### Minor Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`067c3ff`](https://github.com/chakra-ui/zag/commit/067c3ff8203c298a3fcfab5eb839cb24f8951714) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `@zag-js/segmented-control`: pick one option from a
  small set, with an indicator that slides to the selected item. It moves the indicator logic out of
  `@zag-js/radio-group` and is horizontal by default.

  - Render items as buttons with the `radio` role, and the value in one `api.getHiddenInputProps()` input (the
    `hiddenInput` part). With `required`, an empty submit focuses the first enabled item.

  - Add `Home` and `End`, and `loopFocus` (on by default) to stop arrow keys at the ends. With `readOnly`, arrow keys
    move focus without changing the value.

  - Add `previewOnHover` to move the indicator to the hovered item until the pointer leaves the control. The indicator
    gets `data-hover` while it previews.

  - Snap the indicator instead of sliding on first placement, after nothing was selected, on resize, when items change,
    and when the orientation or direction changes.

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
