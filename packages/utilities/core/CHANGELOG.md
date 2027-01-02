# @zag-js/utils

## 1.50.1

### Patch Changes

- [`40017e4`](https://github.com/chakra-ui/zag/commit/40017e40cdda2432e8a9f8ace771af914c209ca6) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Let frame and timer helpers, like `raf` and `Timeout`, run in a
  given window instead of the main page.

## 1.50.0

### Patch Changes

- [#3929](https://github.com/chakra-ui/zag/pull/3929)
  [`7999188`](https://github.com/chakra-ui/zag/commit/79991889bca2ebced6200d4ab1e586977760b98c) Thanks
  [@seifeddineamireche](https://github.com/seifeddineamireche)! - - Fix `isEqual` throwing on objects without a
  prototype.

- [#3888](https://github.com/chakra-ui/zag/pull/3888)
  [`592f53f`](https://github.com/chakra-ui/zag/commit/592f53fd04be5549d9f755f51357ed97831b542e) Thanks
  [@zaidazmi](https://github.com/zaidazmi)! - - Fix `setRafInterval` running on after being stopped from its own
  callback.

- [#3879](https://github.com/chakra-ui/zag/pull/3879)
  [`f71cbaf`](https://github.com/chakra-ui/zag/commit/f71cbafb230d5abdd46af6ee84fb2c9e98897911) Thanks
  [@Ayush277](https://github.com/Ayush277)! - - Fix `isEqual` treating different dates, maps, sets and files as equal.

## 1.49.5

No changes in this release.

## 1.49.4

No changes in this release.

## 1.49.3

### Patch Changes

- [#3799](https://github.com/chakra-ui/zag/pull/3799)
  [`c8b66be`](https://github.com/chakra-ui/zag/commit/c8b66bed0973598554ea0201d93b454e9a23cfb4) Thanks
  [@SwastikTripathi](https://github.com/SwastikTripathi)! - - Fix `snapValueToStep` rounding values to the step's
  decimals only. With a fractional `min` (for example `min: 0.125`, `step: 0.5`) the slider now lands on `0.625` and
  `1.125` instead of `0.63` and `1.13`.
  - Fix float noise in range slider thumb bounds, such as `0.30000000000000004` from `0.1 + 0.2`, leaking into snapped
    values.

## 1.49.2

No changes in this release.

## 1.49.1

No changes in this release.

## 1.49.0

No changes in this release.

## 1.48.0

### Patch Changes

- [#3562](https://github.com/chakra-ui/zag/pull/3562)
  [`10b5bad`](https://github.com/chakra-ui/zag/commit/10b5bad00ee09c1cdc93dd9c1a7633eb88082690) Thanks
  [@tad-bit-better](https://github.com/tad-bit-better)! - - Fix stepping past `max` with a decimal `step` moving the
  value down a step.

## 1.47.0

No changes in this release.

## 1.46.0

No changes in this release.

## 1.45.0

### Patch Changes

- [#3372](https://github.com/chakra-ui/zag/pull/3372)
  [`a125167`](https://github.com/chakra-ui/zag/commit/a1251671fcee3e2d3f61ec7cb661dff7cc8ba51c) Thanks
  [@aaron-easygo](https://github.com/aaron-easygo)! - Fix `isEqual` treating an object as equal to one with extra keys
  when the extra keys are on the first argument. `memo` deps compared this way, so a progress instance whose
  `formatOptions` were a subset of the previous instance's reused that instance's formatter.

## 1.44.0

## 1.43.3

## 1.43.2

### Patch Changes

- [`3d019ee`](https://github.com/chakra-ui/zag/commit/3d019eede4ddd578be08f4d097e063b50481224f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix the `translations` prop requiring every `IntlTranslations`
  message. You can pass one key and the rest fall back to the defaults (fixes
  [#3287](https://github.com/chakra-ui/zag/issues/3287)).

  `@zag-js/types` now exports a `Partial` that allows `undefined` on optional keys, matching
  `exactOptionalPropertyTypes`.

## 1.43.1

## 1.43.0

## 1.42.0

## 1.41.2

## 1.41.1

## 1.41.0

## 1.40.0

## 1.39.1

## 1.39.0

## 1.38.2

## 1.38.1

## 1.38.0

## 1.37.0

## 1.36.0

## 1.35.3

## 1.35.2

### Patch Changes

- [`01840ee`](https://github.com/chakra-ui/zag/commit/01840ee6f9672bedc784a2c434b84e8741e2dc25) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix CJS build by configuring `esbuild-plugin-file-path-extensions`
  to use `.js` extension for CJS output instead of `.cjs`, matching the actual output filenames from tsup.

## 1.35.1

## 1.35.0

## 1.34.1

## 1.34.0

## 1.33.1

## 1.33.0

## 1.32.0

## 1.31.1

## 1.31.0

## 1.30.0

## 1.29.1

## 1.29.0

## 1.28.0

## 1.27.1

## 1.27.0

### Patch Changes

- [#2814](https://github.com/chakra-ui/zag/pull/2814)
  [`920e727`](https://github.com/chakra-ui/zag/commit/920e727f73940aed3c6d2b886c64200a4a5702d0) Thanks
  [@Hugos68](https://github.com/Hugos68)! - fix: support `Symbol` keys in `splitProps`

## 1.26.5

## 1.26.4

## 1.26.3

## 1.26.2

## 1.26.1

## 1.26.0

## 1.25.0

## 1.24.2

## 1.24.1

## 1.24.0

## 1.23.0

## 1.22.1

## 1.22.0

## 1.21.9

## 1.21.8

## 1.21.7

## 1.21.6

## 1.21.5

## 1.21.4

## 1.21.3

## 1.21.2

## 1.21.1

## 1.21.0

## 1.20.1

## 1.20.0

## 1.19.0

## 1.18.5

## 1.18.4

## 1.18.3

## 1.18.2

### Patch Changes

- [`11843e6`](https://github.com/chakra-ui/zag/commit/11843e6adf62b906006890c8003b38da2850c8ee) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where toast title or description could not accept React
  or Vue elements.

## 1.18.1

## 1.18.0

## 1.17.4

## 1.17.3

## 1.17.2

## 1.17.1

## 1.17.0

## 1.16.0

## 1.15.7

## 1.15.6

## 1.15.5

## 1.15.4

## 1.15.3

## 1.15.2

## 1.15.1

## 1.15.0

## 1.14.0

## 1.13.1

## 1.13.0

## 1.12.4

## 1.12.3

## 1.12.2

## 1.12.1

## 1.12.0

## 1.11.0

## 1.10.0

## 1.9.3

## 1.9.2

## 1.9.1

## 1.9.0

## 1.8.2

## 1.8.1

## 1.8.0

## 1.7.0

## 1.6.2

## 1.6.1

## 1.6.0

## 1.5.0

## 1.4.2

## 1.4.1

## 1.4.0

## 1.3.3

### Patch Changes

- [`66ba41b`](https://github.com/chakra-ui/zag/commit/66ba41bb10b232ff08e3cfbfc6cbf2a1c7449e21) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix issue where timer slows down when switching tabs/windows
  - Set default interval value from `250` to `1000`

## 1.3.2

## 1.3.1

## 1.3.0

## 1.2.1

## 1.2.0

## 1.1.0

## 1.0.2

## 1.0.1

## 1.0.0

## 0.82.2

## 0.82.1

## 0.82.0

## 0.81.2

## 0.81.1

## 0.81.0

## 0.80.0

## 0.79.3

## 0.79.2

## 0.79.1

## 0.79.0

## 0.78.3

## 0.78.2

## 0.78.1

## 0.78.0

## 0.77.1

## 0.77.0

### Minor Changes

- [`a2af4ad`](https://github.com/chakra-ui/zag/commit/a2af4adc6a0d9438e025eadd12eb7eb513131a90) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor treeview to use the new tree collection for better
  rendering and logic management.

## 0.76.0

## 0.75.0

## 0.74.2

## 0.74.1

## 0.74.0

## 0.73.1

## 0.73.0

## 0.72.0

## 0.71.0

### Minor Changes

- [`b3a251e`](https://github.com/chakra-ui/zag/commit/b3a251e5e10b9b27af353e0f41117329846b14e9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - We no longer ship `src` files in the packages.

## 0.70.0

## 0.69.0

## 0.68.1

## 0.68.0

## 0.67.0

## 0.66.1

## 0.66.0

## 0.65.1

## 0.65.0

## 0.64.0

## 0.63.0

## 0.62.1

## 0.62.0

## 0.61.1

## 0.61.0

## 0.60.0

## 0.59.0

## 0.58.3

## 0.58.2

## 0.58.1

## 0.58.0

## 0.57.0

## 0.56.1

## 0.56.0

## 0.55.0

## 0.54.0

## 0.53.0

## 0.52.0

## 0.51.2

## 0.51.1

## 0.51.0

## 0.50.0

## 0.49.0

## 0.48.0

## 0.47.0

## 0.46.0

## 0.45.0

## 0.44.0

## 0.43.0

## 0.42.0

## 0.41.0

## 0.40.0

## 0.39.0

## 0.38.1

## 0.38.0

## 0.37.3

## 0.37.2

## 0.37.1

## 0.37.0

## 0.36.3

## 0.36.2

## 0.36.1

## 0.36.0

## 0.35.0

## 0.34.0

## 0.33.2

## 0.33.1

## 0.33.0

## 0.32.1

## 0.32.0

## 0.31.1

## 0.31.0

## 0.30.0

## 0.29.0

## 0.28.1

## 0.28.0

### Patch Changes

- [`e433b3ee`](https://github.com/chakra-ui/zag/commit/e433b3ee5b49a1099b8be2df99a4a5056fc1ecfd) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `remove` and `removeAt` utilities doesn't triger a
  context update

## 0.27.1

## 0.27.0

## 0.26.0

## 0.25.0

## 0.24.0

## 0.23.0

## 0.22.0

## 0.21.0

## 0.20.0

### Patch Changes

- [`942db6ca`](https://github.com/chakra-ui/zag/commit/942db6caf9f699d6af56929c835b10ae80cfbc85) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Remove toggle machine

## 0.19.1

### Patch Changes

- [`f5dff3f4`](https://github.com/chakra-ui/zag/commit/f5dff3f4e1a13d5315d3bcfcc1295952b46e4016) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where change callbacks could be executed excessively
  when no value changed.

## 0.19.0

## 0.18.0

### Minor Changes

- [#826](https://github.com/chakra-ui/zag/pull/826)
  [`224cbbb0`](https://github.com/chakra-ui/zag/commit/224cbbb02eef713d81acbee627dd9a0ed745c7fa) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - > Breaking Changes 💥

  Redesign select and combobox API to allow passing value as `string` and `collection`

  Prior to this change, Zag computes the label and value from the DOM element. While this worked, it makes it
  challenging to manage complex objects that don't match the `label` and `value` convention.

  ```jsx
  // Create the collection
  const collection = select.collection({
    items: [],
    itemToString(item) {
      return item.label
    },
    itemToValue(item) {
      return item.value
    },
  })

  // Pass the collection to the select machine
  const [state, send] = useMachine(
    select.machine({
      collection,
      id: useId(),
    }),
  )
  ```

## 0.17.0

## 0.16.0

## 0.15.0

## 0.14.0

## 0.13.0

## 0.12.0

## 0.11.2

## 0.11.1

## 0.11.0

### Patch Changes

- [`4f371874`](https://github.com/chakra-ui/zag/commit/4f3718742dc88a2cd8726bdd889c9bbde94f5bce) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Rebuild all packages using tsup

## 0.10.5

## 0.10.4

## 0.10.3

### Patch Changes

- [`c59a8dec`](https://github.com/chakra-ui/zag/commit/c59a8dec15ab57d218823bfe7af6d723972be6c7) Thanks
  [@cschroeter](https://github.com/cschroeter)! - Use vite to build packages

## 0.10.2

## 0.10.1

## 0.10.0

## 0.9.2

## 0.9.1

### Patch Changes

- [`8469daa1`](https://github.com/chakra-ui/zag/commit/8469daa15fd7f2c0a80869a8715b0342bd3c355f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Force release every package to fix regression

## 0.3.4

### Patch Changes

- [`30dbeb28`](https://github.com/chakra-ui/zag/commit/30dbeb282f7901c33518097a0e1dd9a857f7efb0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where `machine.getState` returned a snapshot that is
  incompatible with Solid.js

## 0.3.3

### Patch Changes

- [`6957678d`](https://github.com/chakra-ui/zag/commit/6957678d2f00f4d219e791dffed91446e64211e7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Switch to `es2020` to support `import.meta.env`

## 0.3.2

### Patch Changes

- [#462](https://github.com/chakra-ui/zag/pull/462)
  [`f8c47a2b`](https://github.com/chakra-ui/zag/commit/f8c47a2b4442bfadc4d98315a8c1ac4aa4020822) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Update packages to use explicit `exports` field in `package.json`

## 0.3.1

### Patch Changes

- [#378](https://github.com/chakra-ui/zag/pull/378)
  [`65976dd5`](https://github.com/chakra-ui/zag/commit/65976dd51902b1c4a4460cd196467156a705a999) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add function to convert `Proxy` to JS object

## 0.3.0

### Minor Changes

- [`6092a10f`](https://github.com/chakra-ui/zag/commit/6092a10f51d2b7fabe503cf4bb3506c02d4ee201) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - `compact`: Add utility to deeply filter `undefined` value in
  objects

## 0.2.0

### Minor Changes

- [#375](https://github.com/chakra-ui/zag/pull/375)
  [`9cb4e9de`](https://github.com/chakra-ui/zag/commit/9cb4e9de28a3c6666860bc068c86be67a3b1a2ca) Thanks
  [@darrylblake](https://github.com/darrylblake)! - Ensures code is transpiled with `es2019` target for environments
  that don't support `es2020` and up, i.e. Cypress.

## 0.1.6

### Patch Changes

- [`52552156`](https://github.com/chakra-ui/zag/commit/52552156ded1b00f873576f52b11d0414f5dfee7) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Force new release

## 0.1.5

### Patch Changes

- [`61c11646`](https://github.com/chakra-ui/zag/commit/61c116467c1758bdda7efe1f27d4ed26e7d44624) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix TypeScript issues emitted by v4.8

- [#325](https://github.com/chakra-ui/zag/pull/325)
  [`c0cc303e`](https://github.com/chakra-ui/zag/commit/c0cc303e9824ea395c06d9faa699d23e19ef6538) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Switch packages to use ESM and `type=module`

## 0.1.4

### Patch Changes

- [`55e6a55c`](https://github.com/chakra-ui/zag/commit/55e6a55c37a60eea5caa446270cd1f6012d7363d) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Bump all packages

## 0.1.3

### Patch Changes

- [`2a2566b8`](https://github.com/chakra-ui/zag/commit/2a2566b8be1441ae98215bec594e4c996f3b8aaf) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Trigger new version due to changes in build chain

## 0.1.2

### Patch Changes

- [`e2f62c7a`](https://github.com/chakra-ui/zag/commit/e2f62c7a30266e7e2c8b1b10b55a22fb979199ed) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor package structure

* [`ef2872d7`](https://github.com/chakra-ui/zag/commit/ef2872d7b291fa39c6b6293ae12f522d811a2190) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Refactor utility functions and add fire event utils

## 0.1.1

### Patch Changes

- [#74](https://github.com/chakra-ui/zag/pull/74)
  [`6e175c6`](https://github.com/chakra-ui/zag/commit/6e175c6a69bb70fb78ccdd77a25d83a164298888) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Improve `isModifiedEvent` helper function

## 0.1.0

### Minor Changes

- [`157aadc`](https://github.com/chakra-ui/zag/commit/157aadc3ac572d2289432efe32ae3f15a2be4ad1) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Initial release
