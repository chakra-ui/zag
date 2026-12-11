# @zag-js/scroll-picker

## 2.0.0-next.5

### Minor Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`436c4f0`](https://github.com/chakra-ui/zag/commit/436c4f0bb532a67a47d9fcd40e40f5c3738dabfd) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add the scroll picker machine: native scroll snapping
  with spinbutton semantics, keyboard, typeahead, mouse dragging, disabled items, change reasons and form support.

  - Add a `hiddenInput` part to the hidden input.

  - Fix a quick drag firing `onValueChange` more than once, or resting on a different item than it reported.

  - Fix the picker stopping short of a value set from code when the browser dropped its smooth scroll.

  - Fix the arrow keys stepping from the old target after a drag that grabbed the picker mid-glide.

  - Fix a scroll that stops on a disabled item settling past it instead of on the nearest enabled item.

  - Fix a picker mounted hidden showing the first item instead of its value once shown.

### Patch Changes

- Updated dependencies [[`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`d2eea73`](https://github.com/chakra-ui/zag/commit/d2eea73a92378e76e6202d1464610dc47e3419e5),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6)]:
  - @zag-js/collection@2.0.0-next.5
  - @zag-js/core@2.0.0-next.5
  - @zag-js/dom-query@2.0.0-next.5
  - @zag-js/types@2.0.0-next.5
  - @zag-js/utils@2.0.0-next.5
  - @zag-js/anatomy@2.0.0-next.5
