# @zag-js/codemod

## 2.0.0-next.10

### Patch Changes

- [#3905](https://github.com/chakra-ui/zag/pull/3905)
  [`2287eee`](https://github.com/chakra-ui/zag/commit/2287eeeb47491aef6167b48389fe0dcafcff312a) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Report `@zag-js/cascade-select` imports, which have no
  v2 version, with what to use instead.

## 2.0.0-next.9

No changes in this release.

## 2.0.0-next.8

### Minor Changes

- [#3818](https://github.com/chakra-ui/zag/pull/3818)
  [`9b38f34`](https://github.com/chakra-ui/zag/commit/9b38f341dbb0eebed3e140f1f6c2432a132dcb19) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add Phoenix LiveView support to the v2 codemod. It
  rewrites `data-scope` and `data-part` pairs in `.ex`, `.exs` and `.heex` files to `data-x-y`, and reports pairs it
  can't match. It skips `deps` and `_build`.

## 2.0.0-next.7

No changes in this release.

## 2.0.0-next.6

### Patch Changes

- [#3779](https://github.com/chakra-ui/zag/pull/3779)
  [`693c99e`](https://github.com/chakra-ui/zag/commit/693c99e4c432f9363aee4e231bb5771d34103293) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Rename the carousel `getItemGroupProps`,
  `[data-carousel-item-group]` and `ids.itemGroup` to their `viewport` names.

## 2.0.0-next.5

### Patch Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`bd969b6`](https://github.com/chakra-ui/zag/commit/bd969b6d13a3eaaad0e15cb430029a0b2e1030df) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add a note when a stylesheet targets
  `[data-radio-group-indicator]`, pointing to `@zag-js/segmented-control`.

  - Add a rewrite for toggle's `onPressedChange`, which now receives `{ pressed }` instead of a boolean.

  - Remove tooltip's `closeOnPointerDown` and report the new `interactive` default.

  - Report tooltip's removed `aria-label` prop.

  - Remove tooltip's `closeOnEscape` and `closeOnScroll`, with a note on the new behavior.

  - Rewrite marquee's `paused` and `defaultPaused` to `playing` and `defaultPlaying` with the value flipped, rename
    `api.resume()`, `api.togglePause()` and `PauseStatusDetails`, and report `onPauseChange`.

## 2.0.0-next.4

### Minor Changes

- [#3342](https://github.com/chakra-ui/zag/pull/3342)
  [`d6089c3`](https://github.com/chakra-ui/zag/commit/d6089c3f31a0952f7f35a0b8c08427770b43aac9) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `@zag-js/codemod`. Run `npx @zag-js/codemod v2 src`
  to upgrade a v1 project: it rewrites `data-scope`/`data-part` selectors in CSS, Tailwind classes, templates and tests,
  renames props and API members, and lists what needs a manual change.
