# @zag-js/segmented-control

## 2.0.0-next.10

### Patch Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`e40b871`](https://github.com/chakra-ui/zag/commit/e40b8711fd831be740c291b2895e3adebbd1b6e6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix focus, scrolling and keyboard navigation breaking
  when merged props replace an element's `id`.

- [#3921](https://github.com/chakra-ui/zag/pull/3921)
  [`6c86cc5`](https://github.com/chakra-ui/zag/commit/6c86cc5e2853f661ade35cfa4ddabc7aa541cbf7) Thanks
  [@Adebesin-Cell](https://github.com/Adebesin-Cell)! - - Fix extra re-renders in Vue on mount and when the indicator
  resizes.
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

### Minor Changes

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`4da12bd`](https://github.com/chakra-ui/zag/commit/4da12bdb3ce5ece77e67fa955e16f139f54dc072) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add a `toolbar` prop. Pass the toolbar's api and merge
  its `getItemProps` on each item; the toolbar's arrow keys then move across the segments without selecting.

  - Fix the arrow keys, Home and End landing on hidden items.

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
