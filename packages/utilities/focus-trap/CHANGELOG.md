# @zag-js/focus-trap

## 1.50.1

### Patch Changes

- [`9375e43`](https://github.com/chakra-ui/zag/commit/9375e43d4c7104e8651b06ea09a3bb4090862224) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix Tab wrapping to an off-screen element in Dialog, Drawer,
  Popover, or Tour without scrolling to it.

- [`40017e4`](https://github.com/chakra-ui/zag/commit/40017e40cdda2432e8a9f8ace771af914c209ca6) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Let frame and timer helpers, like `raf` and `Timeout`, run in a
  given window instead of the main page.
- Updated dependencies [[`80685f3`](https://github.com/chakra-ui/zag/commit/80685f363f579ceb9c696c392ad2b456f369fa1c),
  [`40017e4`](https://github.com/chakra-ui/zag/commit/40017e40cdda2432e8a9f8ace771af914c209ca6)]:
  - @zag-js/dom-query@1.50.1

## 1.50.0

### Patch Changes

- [#3875](https://github.com/chakra-ui/zag/pull/3875)
  [`861d5e7`](https://github.com/chakra-ui/zag/commit/861d5e77a2d36bd84bcc194a0435a39974ac4fa3) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix a tooltip on the trigger opening when the popup closes and
  returns focus to it.
- Updated dependencies [[`59b2ac9`](https://github.com/chakra-ui/zag/commit/59b2ac91064ef7c6dc2b257cf79f63d0d54be2c1),
  [`861d5e7`](https://github.com/chakra-ui/zag/commit/861d5e77a2d36bd84bcc194a0435a39974ac4fa3)]:
  - @zag-js/dom-query@1.50.0

## 1.49.5

### Patch Changes

- Updated dependencies [[`4d0662e`](https://github.com/chakra-ui/zag/commit/4d0662ef98c387d3ef66340a19074dae38d74b39)]:
  - @zag-js/dom-query@1.49.5

## 1.49.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.49.4

## 1.49.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.49.3

## 1.49.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.49.2

## 1.49.1

### Patch Changes

- [#3696](https://github.com/chakra-ui/zag/pull/3696)
  [`c58de07`](https://github.com/chakra-ui/zag/commit/c58de070c4c9f35a4064fdd3a67d34e7c1ff2cbc) Thanks
  [@alexpuertasr](https://github.com/alexpuertasr)! - - Fix the iOS keyboard not opening for the initially focused field
  when a dialog, drawer, popover or tour mounts its content through presence.
- Updated dependencies []:
  - @zag-js/dom-query@1.49.1

## 1.49.0

### Patch Changes

- Updated dependencies [[`23e2c35`](https://github.com/chakra-ui/zag/commit/23e2c35b773702c0209e09f14db1280286c97826)]:
  - @zag-js/dom-query@1.49.0

## 1.48.0

### Patch Changes

- Updated dependencies [[`fbd42d3`](https://github.com/chakra-ui/zag/commit/fbd42d37fd2d0b6f8fe5031451e1dc02615b93eb)]:
  - @zag-js/dom-query@1.48.0

## 1.47.0

### Patch Changes

- Updated dependencies [[`94fbd51`](https://github.com/chakra-ui/zag/commit/94fbd51c20586f78c5df2db4811bb252ba099bf1)]:
  - @zag-js/dom-query@1.47.0

## 1.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.46.0

## 1.45.0

### Patch Changes

- Updated dependencies [[`cfb5874`](https://github.com/chakra-ui/zag/commit/cfb5874ed6b1b3128f308ba47aa445d13fe5c631)]:
  - @zag-js/dom-query@1.45.0

## 1.44.0

### Patch Changes

- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`de9aeaa`](https://github.com/chakra-ui/zag/commit/de9aeaaf89ab8a6cc8e693fb068870a6f3d55205)]:
  - @zag-js/dom-query@1.44.0

## 1.43.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.43.3

## 1.43.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.43.2

## 1.43.1

### Patch Changes

- Updated dependencies [[`9a9381d`](https://github.com/chakra-ui/zag/commit/9a9381d2dff80116623cb408a45f6622d04766b6)]:
  - @zag-js/dom-query@1.43.1

## 1.43.0

### Patch Changes

- [`2b19978`](https://github.com/chakra-ui/zag/commit/2b199781b1a8d9b8a57b03dff443cf5dbf55c912) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fixed issue where returning focus on deactivate could silently
  steal focus back from an element the app legitimately focused in the meantime (e.g. opening a follow-up dialog right
  after closing the current one, or a parent trap reclaiming its own initial focus after being unpaused).

  - Fixed issue where deactivating a nested trap (e.g. a popover inside a dialog) could throw an uncaught error if the
    outer trap's container had no connected focusable element at that exact instant, even though the outer trap was
    still fully active.
  - Pass `focusVisible: true` when returning focus after a keyboard-driven deactivation (e.g. `Escape`), so the focus
    ring reliably shows on the returned-to element.
  - Added a `persistentElements` option so portalled content that isn't discoverable via `aria-controls`/`aria-expanded`
    can be declared as part of the trap, matching the option of the same name in `@zag-js/dismissable`.

- Updated dependencies [[`0d23ef3`](https://github.com/chakra-ui/zag/commit/0d23ef3b607dc0954de9158db30d18ad236c80d2),
  [`4e06700`](https://github.com/chakra-ui/zag/commit/4e067000907a18d0c77295bf29acf59ff424ca71),
  [`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04)]:
  - @zag-js/dom-query@1.43.0

## 1.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.42.0

## 1.41.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.41.2

## 1.41.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.41.1

## 1.41.0

### Patch Changes

- Updated dependencies [[`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`84b9e2b`](https://github.com/chakra-ui/zag/commit/84b9e2bdcbdc4e9404da94f13a663e5ff492be28)]:
  - @zag-js/dom-query@1.41.0

## 1.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.40.0

## 1.39.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.39.1

## 1.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.39.0

## 1.38.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.38.2

## 1.38.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.38.1

## 1.38.0

### Patch Changes

- [`4a395ad`](https://github.com/chakra-ui/zag/commit/4a395adb51b4ef1516acc7d5b03f78fa5130267c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix focus trapping when the content has a single effective tab
  stop, such as a native radio group.
  - Handle disconnected `initialFocus` nodes more safely.
- Updated dependencies [[`4a395ad`](https://github.com/chakra-ui/zag/commit/4a395adb51b4ef1516acc7d5b03f78fa5130267c)]:
  - @zag-js/dom-query@1.38.0

## 1.37.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.37.0

## 1.36.0

### Patch Changes

- Updated dependencies [[`7edfd5e`](https://github.com/chakra-ui/zag/commit/7edfd5e6ffa0bddde524c9bd43aa157f3fb76b72)]:
  - @zag-js/dom-query@1.36.0

## 1.35.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.35.3

## 1.35.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.35.2

## 1.35.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.35.1

## 1.35.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.35.0

## 1.34.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.34.1

## 1.34.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.34.0

## 1.33.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.33.1

## 1.33.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.33.0

## 1.32.0

### Patch Changes

- [`99e18ef`](https://github.com/chakra-ui/zag/commit/99e18ef42866febf205c226ecad3d9210081cdbb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix focus trap crash when clicking labels in dialogs

- [`f824bea`](https://github.com/chakra-ui/zag/commit/f824beac2dcb4c21bdad7520a678d3ae8d208923) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where input elements inside the spotlight target were
  not interactive. The focus trap now includes both the tour content and the spotlight target as containers, allowing
  users to interact with elements inside the highlighted area.

- Updated dependencies []:
  - @zag-js/dom-query@1.32.0

## 1.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.31.1

## 1.31.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.31.0

## 1.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.30.0

## 1.29.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.29.1

## 1.29.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.29.0

## 1.28.0

### Patch Changes

- Updated dependencies [[`c59e4f5`](https://github.com/chakra-ui/zag/commit/c59e4f5b9bc43de85649d4de95e8bf270c16acab),
  [`c656df8`](https://github.com/chakra-ui/zag/commit/c656df8846733f7b6241d152d76b515a95d6841a)]:
  - @zag-js/dom-query@1.28.0

## 1.27.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.27.1

## 1.27.0

### Minor Changes

- [`cf6fb09`](https://github.com/chakra-ui/zag/commit/cf6fb0956aeacc236531ee90de9169a39cdde3a5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve support for shadow DOM in all focus trap components
  (dialog, popover, tour, etc.)

### Patch Changes

- Updated dependencies [[`cf6fb09`](https://github.com/chakra-ui/zag/commit/cf6fb0956aeacc236531ee90de9169a39cdde3a5)]:
  - @zag-js/dom-query@1.27.0

## 1.26.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.26.5

## 1.26.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.26.4

## 1.26.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.26.3

## 1.26.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.26.2

## 1.26.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.26.1

## 1.26.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.26.0

## 1.25.0

### Minor Changes

- [`b5460d3`](https://github.com/chakra-ui/zag/commit/b5460d3659635c692e9a0e5ae77b0db32af65d46) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve focus trap and aria-hidden to handle `aria-controls`
  elements
  - Focus trap now includes elements referenced by `aria-controls` as part of the trap
  - Aria-hidden now preserves controlled elements when their controller is visible
  - Makes select/popover components work seamlessly inside modal dialogs

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.25.0

## 1.24.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.24.2

## 1.24.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.24.1

## 1.24.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.24.0

## 1.23.0

### Patch Changes

- [#2697](https://github.com/chakra-ui/zag/pull/2697)
  [`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a) Thanks
  [@nikparo](https://github.com/nikparo)! - Fix issue where `isActiveElement` checks don't consider the Shadow DOM.

- Updated dependencies [[`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a),
  [`47011ad`](https://github.com/chakra-ui/zag/commit/47011add7c99572aaa162846cf01781ea42d35ac),
  [`92c0bf5`](https://github.com/chakra-ui/zag/commit/92c0bf5f5e283451c6be989e63ff02188054be9a)]:
  - @zag-js/dom-query@1.23.0

## 1.22.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.22.1

## 1.22.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.22.0

## 1.21.9

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.21.9

## 1.21.8

### Patch Changes

- Updated dependencies [[`dd1519a`](https://github.com/chakra-ui/zag/commit/dd1519a668f315e2feab7aed51007f3380880229)]:
  - @zag-js/dom-query@1.21.8

## 1.21.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.21.7

## 1.21.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.21.6

## 1.21.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.21.5

## 1.21.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.21.4

## 1.21.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.21.3

## 1.21.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.21.2

## 1.21.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.21.1

## 1.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.21.0

## 1.20.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.20.1

## 1.20.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.20.0

## 1.19.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.19.0

## 1.18.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.18.5

## 1.18.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.18.4

## 1.18.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.18.3

## 1.18.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.18.2

## 1.18.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.18.1

## 1.18.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.18.0

## 1.17.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.17.4

## 1.17.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.17.3

## 1.17.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.17.2

## 1.17.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.17.1

## 1.17.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.17.0

## 1.16.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.16.0

## 1.15.7

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.15.7

## 1.15.6

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.15.6

## 1.15.5

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.15.5

## 1.15.4

### Patch Changes

- Updated dependencies [[`e5f698d`](https://github.com/chakra-ui/zag/commit/e5f698d082ea8ae7f9f45958c4e319de7c7b6107)]:
  - @zag-js/dom-query@1.15.4

## 1.15.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.15.3

## 1.15.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.15.2

## 1.15.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.15.1

## 1.15.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.15.0

## 1.14.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.14.0

## 1.13.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.13.1

## 1.13.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.13.0

## 1.12.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.12.4

## 1.12.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.12.3

## 1.12.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.12.2

## 1.12.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.12.1

## 1.12.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.12.0

## 1.11.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.11.0

## 1.10.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.10.0

## 1.9.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.9.3

## 1.9.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.9.2

## 1.9.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.9.1

## 1.9.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.9.0

## 1.8.2

### Patch Changes

- Updated dependencies [[`25d93b8`](https://github.com/chakra-ui/zag/commit/25d93b8be12e8df26ed04c5d298c66f54910fe85)]:
  - @zag-js/dom-query@1.8.2

## 1.8.1

### Patch Changes

- Updated dependencies [[`c3c1642`](https://github.com/chakra-ui/zag/commit/c3c164296cd643f2fb7c12c0d1fe9c406eba352f)]:
  - @zag-js/dom-query@1.8.1

## 1.8.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.8.0

## 1.7.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.7.0

## 1.6.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.6.2

## 1.6.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.6.1

## 1.6.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.6.0

## 1.5.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.5.0

## 1.4.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.4.2

## 1.4.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.4.1

## 1.4.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.4.0

## 1.3.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.3.3

## 1.3.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.3.2

## 1.3.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.3.1

## 1.3.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.3.0

## 1.2.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.2.1

## 1.2.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.2.0

## 1.1.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.1.0

## 1.0.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.0.2

## 1.0.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.0.1

## 1.0.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.0.0

## 0.82.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.82.2

## 0.82.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.82.1

## 0.82.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.82.0

## 0.81.2

### Patch Changes

- Updated dependencies [[`e9313a3`](https://github.com/chakra-ui/zag/commit/e9313a3663285a05c9ac9ac92f1c09fcb27ac818)]:
  - @zag-js/dom-query@0.81.2

## 0.81.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.81.1

## 0.81.0

### Patch Changes

- Updated dependencies [[`792939f`](https://github.com/chakra-ui/zag/commit/792939f9d9eac5a97cc46f1b0ab286666ba1edd8),
  [`552e55d`](https://github.com/chakra-ui/zag/commit/552e55db4ec8c0fa86c5b7e5ce3ad08eb350ca68)]:
  - @zag-js/dom-query@0.81.0

## 0.80.0

### Patch Changes

- Updated dependencies [[`d7617d1`](https://github.com/chakra-ui/zag/commit/d7617d1d95f93b3557eb88ba879737894da42d51)]:
  - @zag-js/dom-query@0.80.0

## 0.79.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.79.3

## 0.79.2

### Patch Changes

- [`525e645`](https://github.com/chakra-ui/zag/commit/525e645404f56c10919cc9d36279044dff253a08) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue where dialog or popover closes when the focused
  element is removed from the DOM.
  - Improve touch device outside interaction detection.

- [`5bfca99`](https://github.com/chakra-ui/zag/commit/5bfca9934030eac6b25dd1fd78db2371a74c3b33) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Clean up `requestAnimationFrame` properly to avoid memory leaks.

- Updated dependencies [[`525e645`](https://github.com/chakra-ui/zag/commit/525e645404f56c10919cc9d36279044dff253a08)]:
  - @zag-js/dom-query@0.79.2

## 0.79.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.79.1

## 0.79.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.79.0

## 0.78.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.78.3

## 0.78.2

### Patch Changes

- Updated dependencies [[`ce85272`](https://github.com/chakra-ui/zag/commit/ce85272c3d64dd4c7bae911ec4e4b813234850c2)]:
  - @zag-js/dom-query@0.78.2

## 0.78.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.78.1

## 0.78.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.78.0

## 0.77.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.77.1

## 0.77.0

### Patch Changes

- Updated dependencies [[`a2af4ad`](https://github.com/chakra-ui/zag/commit/a2af4adc6a0d9438e025eadd12eb7eb513131a90)]:
  - @zag-js/dom-query@0.77.0

## 0.76.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.76.0

## 0.75.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.75.0

## 0.74.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.74.2

## 0.74.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.74.1

## 0.74.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.74.0

## 0.73.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.73.1

## 0.73.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.73.0

## 0.72.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.72.0

## 0.71.0

### Minor Changes

- [`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - We no longer ship `src` files in the packages.

### Patch Changes

- Updated dependencies [[`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9)]:
  - @zag-js/dom-query@0.71.0

## 0.70.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.70.0

## 0.69.0

### Patch Changes

- Updated dependencies [[`bf57d7b`](https://github.com/chakra-ui/zag/commit/bf57d7b3933daf9974eaefc443da6f3c37706bb4)]:
  - @zag-js/dom-query@0.69.0

## 0.68.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.68.1

## 0.68.0

### Patch Changes

- [`13eef3e`](https://github.com/chakra-ui/zag/commit/13eef3e85e37c7a772ba9fdf7541d851c7e35c9c) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Initial release

- Updated dependencies []:
  - @zag-js/dom-query@0.68.0
