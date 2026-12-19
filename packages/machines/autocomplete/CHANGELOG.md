# @zag-js/autocomplete

## 2.0.0-next.8

### Patch Changes

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`21c69f8`](https://github.com/chakra-ui/zag/commit/21c69f8731cb50b0651933c425dc2a22cf03bf80) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Close the list on Android's Back, with reason
  `close-watcher`. Pass `dismissable: false` to let Back navigate instead.

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`bbefebf`](https://github.com/chakra-ui/zag/commit/bbefebfbeb2cabf2abd468bb040f0403eae058a4) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix tapping the trigger, an item or the clear trigger
  opening the on-screen keyboard when the input wasn't focused. A touch press now leaves focus where it is; a mouse
  press or a press while typing still focuses the input.
- Updated dependencies [[`0693751`](https://github.com/chakra-ui/zag/commit/06937512f30dcf46852b069673bcca7b797c7bf0),
  [`1093dd2`](https://github.com/chakra-ui/zag/commit/1093dd2487d3708006c9d02a1317272e8577b7a4),
  [`3b84aee`](https://github.com/chakra-ui/zag/commit/3b84aeec88294a278811c00c90d51d5d4b10ebf1),
  [`58ba4b8`](https://github.com/chakra-ui/zag/commit/58ba4b883c46559c17779ab191a96b2226d05bc2)]:
  - @zag-js/utils@2.0.0-next.8
  - @zag-js/dom-query@2.0.0-next.8
  - @zag-js/core@2.0.0-next.8
  - @zag-js/collection@2.0.0-next.8
  - @zag-js/popper@2.0.0-next.8
  - @zag-js/anatomy@2.0.0-next.8
  - @zag-js/types@2.0.0-next.8

## 2.0.0-next.7

### Patch Changes

- Updated dependencies [[`738a63e`](https://github.com/chakra-ui/zag/commit/738a63ef18e3675ce0127d67b900e8722a73d184),
  [`abb83bf`](https://github.com/chakra-ui/zag/commit/abb83bfdc29472c9595b392d4700cb26301a7752)]:
  - @zag-js/dom-query@2.0.0-next.7
  - @zag-js/utils@2.0.0-next.7
  - @zag-js/core@2.0.0-next.7
  - @zag-js/popper@2.0.0-next.7
  - @zag-js/collection@2.0.0-next.7
  - @zag-js/anatomy@2.0.0-next.7
  - @zag-js/types@2.0.0-next.7

## 2.0.0-next.6

### Patch Changes

- Updated dependencies [[`35088b6`](https://github.com/chakra-ui/zag/commit/35088b6c8f317d87d201bb4037972c0b51f830e6),
  [`1b22d1d`](https://github.com/chakra-ui/zag/commit/1b22d1d59260481f7475bc54a8528f3ab02e28ca)]:
  - @zag-js/dom-query@2.0.0-next.6
  - @zag-js/core@2.0.0-next.6
  - @zag-js/popper@2.0.0-next.6
  - @zag-js/anatomy@2.0.0-next.6
  - @zag-js/types@2.0.0-next.6
  - @zag-js/collection@2.0.0-next.6
  - @zag-js/utils@2.0.0-next.6

## 2.0.0-next.5

### Major Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - **Breaking:** Replace `onInteractOutside`,
  `onPointerDownOutside` and `onFocusOutside` with `dismissable`: a boolean, or a function given the `reason` and
  `target`. Return `false` to keep it open.

  - Add the autocomplete machine: a text input with suggestions, where the value is the text. It takes over inline
    completion and submit-on-Enter search fields from combobox.

  - Add `mode` to control filtering and inline completion, and `submitOnSelect` to submit the form on selection.

  - Add `locale` to match inline completions with the language's rules.

  - Add `data-align` next to `data-side`, and `align` to the part states that have `side`.

  - Add `reason` to `onHighlightChange` details: `pointer`, `keyboard` or `script`.

  - Add `data-disabled` and `data-readonly` to the input.

  - Add `field` to take a surrounding field's label, descriptions and disabled, invalid, required and read-only state.

  - Add `"agent"` to the open change reasons, for a change an agent makes on the user's behalf.

  - Fix mounting open moving focus into the input. Focus moves on mount only with `autoFocus`.

### Patch Changes

- Updated dependencies [[`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`d2eea73`](https://github.com/chakra-ui/zag/commit/d2eea73a92378e76e6202d1464610dc47e3419e5),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`257839c`](https://github.com/chakra-ui/zag/commit/257839ccc00d23af27a429392f5957da105d599e),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6)]:
  - @zag-js/collection@2.0.0-next.5
  - @zag-js/core@2.0.0-next.5
  - @zag-js/dom-query@2.0.0-next.5
  - @zag-js/popper@2.0.0-next.5
  - @zag-js/types@2.0.0-next.5
  - @zag-js/utils@2.0.0-next.5
  - @zag-js/anatomy@2.0.0-next.5
