---
"@zag-js/testing": minor
---

- Add `@zag-js/testing`: a model for every component (`SelectModel`, `MenuModel`, `DatePickerModel`, …) that drives and
  checks it through its DOM, with the same methods in Vitest (`/vitest`, `/dom`) and Playwright (`/playwright`).
- Add `playwrightModel` and `domModel` to bind a model you write on `Model` to each runner.
- Add `startMachine` and `mountMachine` (`/machine`) to test a machine with no markup, or with real elements and no
  framework.
- Add `checkAccessibility` on every model, which runs axe-core on the component and its portalled parts.
- Add `installDomShims` (`/dom`) to run models in jsdom or happy-dom: layout rects for visible elements, no-op
  `ResizeObserver` and `IntersectionObserver`, and `scrollTo`/`scrollIntoView`.
