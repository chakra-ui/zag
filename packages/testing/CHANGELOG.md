# @zag-js/testing

## 2.0.0-next.5

### Minor Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`d072cd2`](https://github.com/chakra-ui/zag/commit/d072cd246a7cb89bd3f870dbdbbaf3df5309bf75) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Add `@zag-js/testing`: a model for every component
  (`SelectModel`, `MenuModel`, `DatePickerModel`, …) that drives and checks it through its DOM, with the same methods in
  Vitest (`/vitest`, `/dom`) and Playwright (`/playwright`).

  - Add `playwrightModel` and `domModel` to bind a model you write on `Model` to each runner.

  - Add `startMachine` and `mountMachine` (`/machine`) to test a machine with no markup, or with real elements and no
    framework.

  - Add `checkAccessibility` on every model, which runs axe-core on the component and its portalled parts.

  - Add `installDomShims` (`/dom`) to run models in jsdom or happy-dom.

### Patch Changes

- Updated dependencies [[`d2eea73`](https://github.com/chakra-ui/zag/commit/d2eea73a92378e76e6202d1464610dc47e3419e5),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6),
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6)]:
  - @zag-js/core@2.0.0-next.5
  - @zag-js/types@2.0.0-next.5
  - @zag-js/vanilla@2.0.0-next.5
