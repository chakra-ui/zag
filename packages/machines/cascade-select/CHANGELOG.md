# @zag-js/cascade-select

## 1.50.1

### Patch Changes

- [`40017e4`](https://github.com/chakra-ui/zag/commit/40017e40cdda2432e8a9f8ace771af914c209ca6) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix popups rendered into another window not being placed,
  focused or dismissed while the main page is hidden.
  - Run their open and close delays on time in that window.
- Updated dependencies [[`e02172d`](https://github.com/chakra-ui/zag/commit/e02172d11e10b5eb6434dbbc4d1310a72ed0d9c4),
  [`62a04e1`](https://github.com/chakra-ui/zag/commit/62a04e19e59ccc9d9584eb8cd31d4a6dc89f62cd),
  [`80685f3`](https://github.com/chakra-ui/zag/commit/80685f363f579ceb9c696c392ad2b456f369fa1c),
  [`40017e4`](https://github.com/chakra-ui/zag/commit/40017e40cdda2432e8a9f8ace771af914c209ca6)]:
  - @zag-js/collection@1.50.1
  - @zag-js/dom-query@1.50.1
  - @zag-js/dismissable@1.50.1
  - @zag-js/popper@1.50.1
  - @zag-js/utils@1.50.1
  - @zag-js/core@1.50.1
  - @zag-js/focus-visible@1.50.1
  - @zag-js/anatomy@1.50.1
  - @zag-js/types@1.50.1
  - @zag-js/rect-utils@1.50.1

## 1.50.0

### Patch Changes

- [`81b1f71`](https://github.com/chakra-ui/zag/commit/81b1f710e30a1cf8a5904d226f66243b181e5f58) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Cancel a pending focus when the machine stops.

- [#3877](https://github.com/chakra-ui/zag/pull/3877)
  [`0d75052`](https://github.com/chakra-ui/zag/commit/0d7505214d75439ec83eb4c1d6e6cc735f920184) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix missing `aria-invalid` on the trigger.

- [`ab58a34`](https://github.com/chakra-ui/zag/commit/ab58a341e7b62e7ccdaa53351a7b77cfd22eaf34) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix opening highlighting a selected item that is disabled. The
  nearest enabled parent is highlighted instead.

  - Fix Enter choosing or removing a highlighted item that is disabled.

- [`03401bf`](https://github.com/chakra-ui/zag/commit/03401bf178c13f5ccc5b4dfdd01d66bd8bafb02e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix a partial `positioning`, like `{ gutter: 4 }`, dropping the
  default `bottom-start` placement.

- [`bd134df`](https://github.com/chakra-ui/zag/commit/bd134df4e0a05c5ea6ed6d50e2c8fcf4c6ccb2f9) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix Space not choosing the highlighted item.

  - Fix the value text and `selectedItems` missing a default value, or a controlled value changed from outside.

- [`81b1f71`](https://github.com/chakra-ui/zag/commit/81b1f710e30a1cf8a5904d226f66243b181e5f58) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix a late focus frame taking focus back from the field the user
  moved to.

- [#3875](https://github.com/chakra-ui/zag/pull/3875)
  [`861d5e7`](https://github.com/chakra-ui/zag/commit/861d5e77a2d36bd84bcc194a0435a39974ac4fa3) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix a tooltip on the trigger opening when the popup closes and
  returns focus to it.
- Updated dependencies [[`998651c`](https://github.com/chakra-ui/zag/commit/998651c845a1454f5ac1dbbbcc43929abe014953),
  [`3df96fa`](https://github.com/chakra-ui/zag/commit/3df96fa98a59617021d60d556739e015c734bd1f),
  [`9738b6f`](https://github.com/chakra-ui/zag/commit/9738b6fd3f69e3c162c9b759d7056f5be0f94a39),
  [`59b2ac9`](https://github.com/chakra-ui/zag/commit/59b2ac91064ef7c6dc2b257cf79f63d0d54be2c1),
  [`a894f3f`](https://github.com/chakra-ui/zag/commit/a894f3fb8bcb91062b1fe79cd7c377934b119444),
  [`7999188`](https://github.com/chakra-ui/zag/commit/79991889bca2ebced6200d4ab1e586977760b98c),
  [`3a528d9`](https://github.com/chakra-ui/zag/commit/3a528d9e39ce08c47a2a12faa3c077f933174eb1),
  [`592f53f`](https://github.com/chakra-ui/zag/commit/592f53fd04be5549d9f755f51357ed97831b542e),
  [`861d5e7`](https://github.com/chakra-ui/zag/commit/861d5e77a2d36bd84bcc194a0435a39974ac4fa3),
  [`8a1fc7b`](https://github.com/chakra-ui/zag/commit/8a1fc7bdb107f382d88c62b0e8e1eb9a88db2eb2),
  [`f71cbaf`](https://github.com/chakra-ui/zag/commit/f71cbafb230d5abdd46af6ee84fb2c9e98897911)]:
  - @zag-js/collection@1.50.0
  - @zag-js/dismissable@1.50.0
  - @zag-js/dom-query@1.50.0
  - @zag-js/utils@1.50.0
  - @zag-js/core@1.50.0
  - @zag-js/focus-visible@1.50.0
  - @zag-js/popper@1.50.0
  - @zag-js/anatomy@1.50.0
  - @zag-js/types@1.50.0
  - @zag-js/rect-utils@1.50.0

## 1.49.5

### Patch Changes

- Updated dependencies [[`9af65fc`](https://github.com/chakra-ui/zag/commit/9af65fc9b7ec077f0b12f670b1f7b8af7c5b294a),
  [`4d0662e`](https://github.com/chakra-ui/zag/commit/4d0662ef98c387d3ef66340a19074dae38d74b39)]:
  - @zag-js/focus-visible@1.49.5
  - @zag-js/dom-query@1.49.5
  - @zag-js/core@1.49.5
  - @zag-js/dismissable@1.49.5
  - @zag-js/popper@1.49.5
  - @zag-js/anatomy@1.49.5
  - @zag-js/types@1.49.5
  - @zag-js/collection@1.49.5
  - @zag-js/utils@1.49.5
  - @zag-js/rect-utils@1.49.5

## 1.49.4

### Patch Changes

- [#3814](https://github.com/chakra-ui/zag/pull/3814)
  [`2408aee`](https://github.com/chakra-ui/zag/commit/2408aee027c9fbd230394a1629c57a2ab1d86dc1) Thanks
  [@sikhunit10](https://github.com/sikhunit10)! - - Fix the select and cascade-select clear trigger erasing the value
  when `readOnly` is set.
  - Fix pin input Backspace, Delete and paste changing the value when `readOnly` is set.
- Updated dependencies []:
  - @zag-js/anatomy@1.49.4
  - @zag-js/core@1.49.4
  - @zag-js/types@1.49.4
  - @zag-js/collection@1.49.4
  - @zag-js/utils@1.49.4
  - @zag-js/dismissable@1.49.4
  - @zag-js/dom-query@1.49.4
  - @zag-js/focus-visible@1.49.4
  - @zag-js/popper@1.49.4
  - @zag-js/rect-utils@1.49.4

## 1.49.3

### Patch Changes

- Updated dependencies [[`c8b66be`](https://github.com/chakra-ui/zag/commit/c8b66bed0973598554ea0201d93b454e9a23cfb4)]:
  - @zag-js/utils@1.49.3
  - @zag-js/core@1.49.3
  - @zag-js/collection@1.49.3
  - @zag-js/dismissable@1.49.3
  - @zag-js/popper@1.49.3
  - @zag-js/anatomy@1.49.3
  - @zag-js/types@1.49.3
  - @zag-js/dom-query@1.49.3
  - @zag-js/focus-visible@1.49.3
  - @zag-js/rect-utils@1.49.3

## 1.49.2

### Patch Changes

- [#3774](https://github.com/chakra-ui/zag/pull/3774)
  [`ac8b397`](https://github.com/chakra-ui/zag/commit/ac8b397f510dd82a22ef6e613e579b80cf5dba2f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix the list jumping to the top while its exit animation plays.
  It now resets when the list opens again.
- Updated dependencies []:
  - @zag-js/anatomy@1.49.2
  - @zag-js/core@1.49.2
  - @zag-js/types@1.49.2
  - @zag-js/collection@1.49.2
  - @zag-js/utils@1.49.2
  - @zag-js/dismissable@1.49.2
  - @zag-js/dom-query@1.49.2
  - @zag-js/focus-visible@1.49.2
  - @zag-js/popper@1.49.2
  - @zag-js/rect-utils@1.49.2

## 1.49.1

### Patch Changes

- [#3624](https://github.com/chakra-ui/zag/pull/3624)
  [`39ddb7b`](https://github.com/chakra-ui/zag/commit/39ddb7ba64f2de6905cc7b7d71c04221ca269e39) Thanks
  [@Xapollon430](https://github.com/Xapollon430)! - - Fix selecting an item in an open cascade select after its
  enclosing fieldset becomes disabled.
- Updated dependencies [[`76a6c81`](https://github.com/chakra-ui/zag/commit/76a6c8142cfc85c26b4cd0d5c32df35f419b8ae6)]:
  - @zag-js/dismissable@1.49.1
  - @zag-js/anatomy@1.49.1
  - @zag-js/core@1.49.1
  - @zag-js/types@1.49.1
  - @zag-js/collection@1.49.1
  - @zag-js/utils@1.49.1
  - @zag-js/dom-query@1.49.1
  - @zag-js/focus-visible@1.49.1
  - @zag-js/popper@1.49.1
  - @zag-js/rect-utils@1.49.1

## 1.49.0

### Patch Changes

- Updated dependencies [[`23e2c35`](https://github.com/chakra-ui/zag/commit/23e2c35b773702c0209e09f14db1280286c97826),
  [`e9254a1`](https://github.com/chakra-ui/zag/commit/e9254a1b7d0f86b95b33c25c1488abd5f36b477c)]:
  - @zag-js/dom-query@1.49.0
  - @zag-js/types@1.49.0
  - @zag-js/core@1.49.0
  - @zag-js/dismissable@1.49.0
  - @zag-js/focus-visible@1.49.0
  - @zag-js/popper@1.49.0
  - @zag-js/anatomy@1.49.0
  - @zag-js/collection@1.49.0
  - @zag-js/utils@1.49.0
  - @zag-js/rect-utils@1.49.0

## 1.48.0

### Patch Changes

- [#3574](https://github.com/chakra-ui/zag/pull/3574)
  [`05ec7e2`](https://github.com/chakra-ui/zag/commit/05ec7e2329ccfcf4583c96e6daec05e79b37371b) Thanks
  [@lord-0011](https://github.com/lord-0011)! - - Fix the page scrolling when the highlighted item is scrolled into
  view.
- Updated dependencies [[`fbd42d3`](https://github.com/chakra-ui/zag/commit/fbd42d37fd2d0b6f8fe5031451e1dc02615b93eb),
  [`fbd42d3`](https://github.com/chakra-ui/zag/commit/fbd42d37fd2d0b6f8fe5031451e1dc02615b93eb),
  [`3a7857a`](https://github.com/chakra-ui/zag/commit/3a7857a9581187f84708594ceb1d75769b2cc20e),
  [`10b5bad`](https://github.com/chakra-ui/zag/commit/10b5bad00ee09c1cdc93dd9c1a7633eb88082690)]:
  - @zag-js/dismissable@1.48.0
  - @zag-js/dom-query@1.48.0
  - @zag-js/collection@1.48.0
  - @zag-js/utils@1.48.0
  - @zag-js/core@1.48.0
  - @zag-js/focus-visible@1.48.0
  - @zag-js/popper@1.48.0
  - @zag-js/anatomy@1.48.0
  - @zag-js/types@1.48.0
  - @zag-js/rect-utils@1.48.0

## 1.47.0

### Patch Changes

- [#3531](https://github.com/chakra-ui/zag/pull/3531)
  [`cfdcfb7`](https://github.com/chakra-ui/zag/commit/cfdcfb7a1fc03b7de458f2282532948903455f35) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix the content taking focus after closing right after it
  opened.
  - Fix leaving an item clearing the next item's grace area early, which could switch the highlighted item.
  - Fix a pending scroll to the highlighted item running after the content closes.
  - Fix the trigger missing its focus ring in Firefox after closing with Escape.
  - Fix Escape not closing the content right after it opens.
- Updated dependencies [[`d597306`](https://github.com/chakra-ui/zag/commit/d5973062d830ea2128c27f5eb1807f5807e076e8),
  [`94fbd51`](https://github.com/chakra-ui/zag/commit/94fbd51c20586f78c5df2db4811bb252ba099bf1),
  [`81992a5`](https://github.com/chakra-ui/zag/commit/81992a56b8600c0b2403e486059a41d66bad4ea4),
  [`b8c35b6`](https://github.com/chakra-ui/zag/commit/b8c35b69b03bf094fe99fe2df67abbaa72dabcbb)]:
  - @zag-js/dismissable@1.47.0
  - @zag-js/dom-query@1.47.0
  - @zag-js/focus-visible@1.47.0
  - @zag-js/popper@1.47.0
  - @zag-js/core@1.47.0
  - @zag-js/anatomy@1.47.0
  - @zag-js/types@1.47.0
  - @zag-js/collection@1.47.0
  - @zag-js/utils@1.47.0
  - @zag-js/rect-utils@1.47.0

## 1.46.0

### Patch Changes

- [#3426](https://github.com/chakra-ui/zag/pull/3426)
  [`656f677`](https://github.com/chakra-ui/zag/commit/656f6770c719f447427f583ca924f954a6e47d93) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix nested popups rendering behind their parent layer when using
  `--layer-index` with `lazyMount` or `unmountOnExit`. Keep the positioner's z-index synchronized with its dismissable
  layer and preserve it during exit animations.
- Updated dependencies [[`0afddfa`](https://github.com/chakra-ui/zag/commit/0afddfae6e4f9fea790d4321bf2d0bb37160f4a1),
  [`656f677`](https://github.com/chakra-ui/zag/commit/656f6770c719f447427f583ca924f954a6e47d93)]:
  - @zag-js/focus-visible@1.46.0
  - @zag-js/dismissable@1.46.0
  - @zag-js/anatomy@1.46.0
  - @zag-js/core@1.46.0
  - @zag-js/types@1.46.0
  - @zag-js/collection@1.46.0
  - @zag-js/utils@1.46.0
  - @zag-js/dom-query@1.46.0
  - @zag-js/popper@1.46.0
  - @zag-js/rect-utils@1.46.0

## 1.45.0

### Patch Changes

- Updated dependencies [[`8a204a3`](https://github.com/chakra-ui/zag/commit/8a204a33f1e7074ea5aab394bd4682745e7125ed),
  [`cfb5874`](https://github.com/chakra-ui/zag/commit/cfb5874ed6b1b3128f308ba47aa445d13fe5c631),
  [`a125167`](https://github.com/chakra-ui/zag/commit/a1251671fcee3e2d3f61ec7cb661dff7cc8ba51c),
  [`9a21994`](https://github.com/chakra-ui/zag/commit/9a21994abaa44bfec4e3afbe942da6bf6eddba68),
  [`647e225`](https://github.com/chakra-ui/zag/commit/647e225e087f3646a1dffdb02594ca6a11548641),
  [`6688282`](https://github.com/chakra-ui/zag/commit/668828229eb47730be2a9da78956ff3fd01317fb)]:
  - @zag-js/focus-visible@1.45.0
  - @zag-js/dom-query@1.45.0
  - @zag-js/utils@1.45.0
  - @zag-js/collection@1.45.0
  - @zag-js/core@1.45.0
  - @zag-js/popper@1.45.0
  - @zag-js/dismissable@1.45.0
  - @zag-js/anatomy@1.45.0
  - @zag-js/types@1.45.0
  - @zag-js/rect-utils@1.45.0

## 1.44.0

### Patch Changes

- [`06be915`](https://github.com/chakra-ui/zag/commit/06be9152837570cfed4037985fb285e30ffef2c5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `api.setOpen` ignoring a second call made in the same tick.
  `setOpen(true)` immediately followed by `setOpen(false)` left the component open instead of closed, and only worked if
  you awaited a microtask between the two calls.

  The last call in a tick now wins, and calling `setOpen` repeatedly with the same value still invokes `onOpenChange`
  once. Drawer's `api.setSnapPoint` had the same problem and behaves the same way now.

- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`de9aeaa`](https://github.com/chakra-ui/zag/commit/de9aeaaf89ab8a6cc8e693fb068870a6f3d55205),
  [`82692cd`](https://github.com/chakra-ui/zag/commit/82692cd7307923c9648ece5ff4532b31108cf9f8),
  [`06be915`](https://github.com/chakra-ui/zag/commit/06be9152837570cfed4037985fb285e30ffef2c5)]:
  - @zag-js/dom-query@1.44.0
  - @zag-js/dismissable@1.44.0
  - @zag-js/focus-visible@1.44.0
  - @zag-js/core@1.44.0
  - @zag-js/popper@1.44.0
  - @zag-js/anatomy@1.44.0
  - @zag-js/types@1.44.0
  - @zag-js/collection@1.44.0
  - @zag-js/utils@1.44.0
  - @zag-js/rect-utils@1.44.0

## 1.43.3

### Patch Changes

- [`49ef963`](https://github.com/chakra-ui/zag/commit/49ef96354bb412690feacdb7ce7ba0a001b15c13) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Write optional properties as explicit `?: T | undefined` instead
  of wrapping them in `Partial` from `@zag-js/types`.

  That export shadowed the built-in `Partial`, which changed what `Partial<T>` meant in every file importing it and
  broke `@vue/compiler-sfc` on `interface X extends Partial<Y>`. Types like `IntlTranslations` and `ElementIds` are now
  plain interfaces. Passing a single translation key still works.

- Updated dependencies [[`49ef963`](https://github.com/chakra-ui/zag/commit/49ef96354bb412690feacdb7ce7ba0a001b15c13)]:
  - @zag-js/types@1.43.3
  - @zag-js/dom-query@1.43.3
  - @zag-js/core@1.43.3
  - @zag-js/dismissable@1.43.3
  - @zag-js/focus-visible@1.43.3
  - @zag-js/popper@1.43.3
  - @zag-js/anatomy@1.43.3
  - @zag-js/collection@1.43.3
  - @zag-js/utils@1.43.3
  - @zag-js/rect-utils@1.43.3

## 1.43.2

### Patch Changes

- Updated dependencies [[`3d019ee`](https://github.com/chakra-ui/zag/commit/3d019eede4ddd578be08f4d097e063b50481224f)]:
  - @zag-js/types@1.43.2
  - @zag-js/utils@1.43.2
  - @zag-js/dom-query@1.43.2
  - @zag-js/core@1.43.2
  - @zag-js/collection@1.43.2
  - @zag-js/dismissable@1.43.2
  - @zag-js/popper@1.43.2
  - @zag-js/focus-visible@1.43.2
  - @zag-js/anatomy@1.43.2
  - @zag-js/rect-utils@1.43.2

## 1.43.1

### Patch Changes

- [`96f21cd`](https://github.com/chakra-ui/zag/commit/96f21cd0d1fe556ff3b8e3f2b7d4a564054162eb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix keyboard navigation losing the highlighted item when scrolling
  shifts content beneath a resting pointer. The pointer events fired by that scroll were treated as a real hover and
  overrode the keyboard highlight. Affects listboxes with `highlightOnHover` and cascade selects with
  `highlightTrigger: "hover"`.
- Updated dependencies [[`c42b1d9`](https://github.com/chakra-ui/zag/commit/c42b1d99f22207f9d1958b58a073e79025a0ca21),
  [`9a9381d`](https://github.com/chakra-ui/zag/commit/9a9381d2dff80116623cb408a45f6622d04766b6),
  [`96f21cd`](https://github.com/chakra-ui/zag/commit/96f21cd0d1fe556ff3b8e3f2b7d4a564054162eb),
  [`11926f0`](https://github.com/chakra-ui/zag/commit/11926f0724f1be2ff26df18c1d498fd8742f3b00)]:
  - @zag-js/core@1.43.1
  - @zag-js/dom-query@1.43.1
  - @zag-js/dismissable@1.43.1
  - @zag-js/focus-visible@1.43.1
  - @zag-js/popper@1.43.1
  - @zag-js/anatomy@1.43.1
  - @zag-js/types@1.43.1
  - @zag-js/collection@1.43.1
  - @zag-js/utils@1.43.1
  - @zag-js/rect-utils@1.43.1

## 1.43.0

### Patch Changes

- Updated dependencies [[`0d23ef3`](https://github.com/chakra-ui/zag/commit/0d23ef3b607dc0954de9158db30d18ad236c80d2),
  [`5b2117e`](https://github.com/chakra-ui/zag/commit/5b2117e2cc10555768e668cf614b7e3599c87901),
  [`4e06700`](https://github.com/chakra-ui/zag/commit/4e067000907a18d0c77295bf29acf59ff424ca71),
  [`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04)]:
  - @zag-js/dom-query@1.43.0
  - @zag-js/popper@1.43.0
  - @zag-js/core@1.43.0
  - @zag-js/dismissable@1.43.0
  - @zag-js/focus-visible@1.43.0
  - @zag-js/anatomy@1.43.0
  - @zag-js/types@1.43.0
  - @zag-js/collection@1.43.0
  - @zag-js/utils@1.43.0
  - @zag-js/rect-utils@1.43.0

## 1.42.0

### Patch Changes

- [`aef8880`](https://github.com/chakra-ui/zag/commit/aef8880b8a1b471dfa2966d5da8b06c1677086d5) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix issue where pressing `Enter` on a highlighted leaf node did
  not select it in non-React frameworks.

- Updated dependencies []:
  - @zag-js/anatomy@1.42.0
  - @zag-js/core@1.42.0
  - @zag-js/types@1.42.0
  - @zag-js/collection@1.42.0
  - @zag-js/utils@1.42.0
  - @zag-js/dismissable@1.42.0
  - @zag-js/dom-query@1.42.0
  - @zag-js/focus-visible@1.42.0
  - @zag-js/popper@1.42.0
  - @zag-js/rect-utils@1.42.0

## 1.41.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.41.2
  - @zag-js/core@1.41.2
  - @zag-js/types@1.41.2
  - @zag-js/collection@1.41.2
  - @zag-js/utils@1.41.2
  - @zag-js/dismissable@1.41.2
  - @zag-js/dom-query@1.41.2
  - @zag-js/focus-visible@1.41.2
  - @zag-js/popper@1.41.2
  - @zag-js/rect-utils@1.41.2

## 1.41.1

### Patch Changes

- Updated dependencies [[`b39524c`](https://github.com/chakra-ui/zag/commit/b39524c181ca435e304a02f146a121d0184baf1f)]:
  - @zag-js/dismissable@1.41.1
  - @zag-js/anatomy@1.41.1
  - @zag-js/core@1.41.1
  - @zag-js/types@1.41.1
  - @zag-js/collection@1.41.1
  - @zag-js/utils@1.41.1
  - @zag-js/dom-query@1.41.1
  - @zag-js/focus-visible@1.41.1
  - @zag-js/popper@1.41.1
  - @zag-js/rect-utils@1.41.1

## 1.41.0

### Patch Changes

- [#3130](https://github.com/chakra-ui/zag/pull/3130)
  [`005e8fa`](https://github.com/chakra-ui/zag/commit/005e8fafdcb1226fd2a3a07617a47cc76c2d823f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `data-side` to placement-aware parts based on the current
  placement.

- Updated dependencies [[`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`027d513`](https://github.com/chakra-ui/zag/commit/027d5139da08fe0bf628c40e31dd488f1dde17d1),
  [`352f21e`](https://github.com/chakra-ui/zag/commit/352f21e170334a3fb50c2d9252ed45d1540ddd71),
  [`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`0973473`](https://github.com/chakra-ui/zag/commit/09734734e78624f13b1a2d0fcf56c94a3b3ed6a7),
  [`020d79d`](https://github.com/chakra-ui/zag/commit/020d79d057438ba841c9fe1a88504938c23efe73),
  [`84b9e2b`](https://github.com/chakra-ui/zag/commit/84b9e2bdcbdc4e9404da94f13a663e5ff492be28)]:
  - @zag-js/core@1.41.0
  - @zag-js/dismissable@1.41.0
  - @zag-js/dom-query@1.41.0
  - @zag-js/popper@1.41.0
  - @zag-js/focus-visible@1.41.0
  - @zag-js/anatomy@1.41.0
  - @zag-js/types@1.41.0
  - @zag-js/collection@1.41.0
  - @zag-js/utils@1.41.0
  - @zag-js/rect-utils@1.41.0

## 1.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.40.0
  - @zag-js/core@1.40.0
  - @zag-js/types@1.40.0
  - @zag-js/collection@1.40.0
  - @zag-js/utils@1.40.0
  - @zag-js/dismissable@1.40.0
  - @zag-js/dom-query@1.40.0
  - @zag-js/focus-visible@1.40.0
  - @zag-js/popper@1.40.0
  - @zag-js/rect-utils@1.40.0

## 1.39.1

### Patch Changes

- Updated dependencies [[`44367ff`](https://github.com/chakra-ui/zag/commit/44367ffcf11d76953cae1eb4be5ebbaaf9439b82)]:
  - @zag-js/popper@1.39.1
  - @zag-js/anatomy@1.39.1
  - @zag-js/core@1.39.1
  - @zag-js/types@1.39.1
  - @zag-js/collection@1.39.1
  - @zag-js/utils@1.39.1
  - @zag-js/dismissable@1.39.1
  - @zag-js/dom-query@1.39.1
  - @zag-js/focus-visible@1.39.1
  - @zag-js/rect-utils@1.39.1

## 1.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.39.0
  - @zag-js/core@1.39.0
  - @zag-js/types@1.39.0
  - @zag-js/collection@1.39.0
  - @zag-js/utils@1.39.0
  - @zag-js/dismissable@1.39.0
  - @zag-js/dom-query@1.39.0
  - @zag-js/focus-visible@1.39.0
  - @zag-js/popper@1.39.0
  - @zag-js/rect-utils@1.39.0

## 1.38.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.38.2
  - @zag-js/core@1.38.2
  - @zag-js/types@1.38.2
  - @zag-js/collection@1.38.2
  - @zag-js/utils@1.38.2
  - @zag-js/dismissable@1.38.2
  - @zag-js/dom-query@1.38.2
  - @zag-js/focus-visible@1.38.2
  - @zag-js/popper@1.38.2
  - @zag-js/rect-utils@1.38.2

## 1.38.1

### Patch Changes

- Updated dependencies [[`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6),
  [`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6)]:
  - @zag-js/core@1.38.1
  - @zag-js/popper@1.38.1
  - @zag-js/anatomy@1.38.1
  - @zag-js/types@1.38.1
  - @zag-js/collection@1.38.1
  - @zag-js/utils@1.38.1
  - @zag-js/dismissable@1.38.1
  - @zag-js/dom-query@1.38.1
  - @zag-js/focus-visible@1.38.1
  - @zag-js/rect-utils@1.38.1

## 1.38.0

### Patch Changes

- Updated dependencies [[`4a395ad`](https://github.com/chakra-ui/zag/commit/4a395adb51b4ef1516acc7d5b03f78fa5130267c)]:
  - @zag-js/dom-query@1.38.0
  - @zag-js/core@1.38.0
  - @zag-js/dismissable@1.38.0
  - @zag-js/focus-visible@1.38.0
  - @zag-js/popper@1.38.0
  - @zag-js/anatomy@1.38.0
  - @zag-js/types@1.38.0
  - @zag-js/collection@1.38.0
  - @zag-js/utils@1.38.0
  - @zag-js/rect-utils@1.38.0

## 1.37.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.37.0
  - @zag-js/core@1.37.0
  - @zag-js/types@1.37.0
  - @zag-js/collection@1.37.0
  - @zag-js/utils@1.37.0
  - @zag-js/dismissable@1.37.0
  - @zag-js/dom-query@1.37.0
  - @zag-js/focus-visible@1.37.0
  - @zag-js/popper@1.37.0
  - @zag-js/rect-utils@1.37.0

## 1.36.0

### Patch Changes

- Updated dependencies [[`7edfd5e`](https://github.com/chakra-ui/zag/commit/7edfd5e6ffa0bddde524c9bd43aa157f3fb76b72)]:
  - @zag-js/dom-query@1.36.0
  - @zag-js/core@1.36.0
  - @zag-js/dismissable@1.36.0
  - @zag-js/focus-visible@1.36.0
  - @zag-js/popper@1.36.0
  - @zag-js/anatomy@1.36.0
  - @zag-js/types@1.36.0
  - @zag-js/collection@1.36.0
  - @zag-js/utils@1.36.0
  - @zag-js/rect-utils@1.36.0

## 1.35.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.35.3
  - @zag-js/core@1.35.3
  - @zag-js/types@1.35.3
  - @zag-js/collection@1.35.3
  - @zag-js/utils@1.35.3
  - @zag-js/dismissable@1.35.3
  - @zag-js/dom-query@1.35.3
  - @zag-js/focus-visible@1.35.3
  - @zag-js/popper@1.35.3
  - @zag-js/rect-utils@1.35.3

## 1.35.2

### Patch Changes

- Updated dependencies [[`01840ee`](https://github.com/chakra-ui/zag/commit/01840ee6f9672bedc784a2c434b84e8741e2dc25)]:
  - @zag-js/utils@1.35.2
  - @zag-js/core@1.35.2
  - @zag-js/collection@1.35.2
  - @zag-js/dismissable@1.35.2
  - @zag-js/popper@1.35.2
  - @zag-js/anatomy@1.35.2
  - @zag-js/types@1.35.2
  - @zag-js/dom-query@1.35.2
  - @zag-js/focus-visible@1.35.2
  - @zag-js/rect-utils@1.35.2

## 1.35.1

### Patch Changes

- Updated dependencies [[`2ab725f`](https://github.com/chakra-ui/zag/commit/2ab725f6cb4631dc8d790a3da53f8fb7713e7ec1)]:
  - @zag-js/core@1.35.1
  - @zag-js/anatomy@1.35.1
  - @zag-js/types@1.35.1
  - @zag-js/collection@1.35.1
  - @zag-js/utils@1.35.1
  - @zag-js/dismissable@1.35.1
  - @zag-js/dom-query@1.35.1
  - @zag-js/focus-visible@1.35.1
  - @zag-js/popper@1.35.1
  - @zag-js/rect-utils@1.35.1

## 1.35.0

### Patch Changes

- Updated dependencies [[`b0149ce`](https://github.com/chakra-ui/zag/commit/b0149cea73d2d975d0920d1a69561b6a85c9baa0)]:
  - @zag-js/core@1.35.0
  - @zag-js/anatomy@1.35.0
  - @zag-js/types@1.35.0
  - @zag-js/collection@1.35.0
  - @zag-js/utils@1.35.0
  - @zag-js/dismissable@1.35.0
  - @zag-js/dom-query@1.35.0
  - @zag-js/focus-visible@1.35.0
  - @zag-js/popper@1.35.0
  - @zag-js/rect-utils@1.35.0

## 1.34.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.34.1
  - @zag-js/core@1.34.1
  - @zag-js/types@1.34.1
  - @zag-js/collection@1.34.1
  - @zag-js/utils@1.34.1
  - @zag-js/dismissable@1.34.1
  - @zag-js/dom-query@1.34.1
  - @zag-js/focus-visible@1.34.1
  - @zag-js/popper@1.34.1
  - @zag-js/rect-utils@1.34.1

## 1.34.0

### Minor Changes

- [#2945](https://github.com/chakra-ui/zag/pull/2945)
  [`5f294a2`](https://github.com/chakra-ui/zag/commit/5f294a2963a237539513cf60967d609d0f68e503) Thanks
  [@anubra266](https://github.com/anubra266)! - **Cascade Select [New]**: Initial release of cascade select state
  machine

### Patch Changes

- [`f64e81f`](https://github.com/chakra-ui/zag/commit/f64e81f9f024db30c24d06ed33fbd0e4764393ed) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - **Cascade Select**: Fix API inconsistencies
  - Fix ElementIds: `list` param type (number → string), add `valuePath` param names with JSDoc for `list` and `item`
  - Rename `highlightedItem` to `highlightedItems` in API and context for consistency with HighlightChangeDetails
    callback
  - Fix `shouldCloseOnSelectHighlighted` guard: use last item in path for branch check (was passing array to
    isBranchNode)

- Updated dependencies [[`a20094f`](https://github.com/chakra-ui/zag/commit/a20094f6816a8a7899c82f7c866c632bb922b53c)]:
  - @zag-js/popper@1.34.0
  - @zag-js/anatomy@1.34.0
  - @zag-js/core@1.34.0
  - @zag-js/types@1.34.0
  - @zag-js/collection@1.34.0
  - @zag-js/utils@1.34.0
  - @zag-js/dismissable@1.34.0
  - @zag-js/dom-query@1.34.0
  - @zag-js/focus-visible@1.34.0
  - @zag-js/rect-utils@1.34.0
