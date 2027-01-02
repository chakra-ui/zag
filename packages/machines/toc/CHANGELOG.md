# @zag-js/toc

## 1.50.1

### Patch Changes

- Updated dependencies [[`80685f3`](https://github.com/chakra-ui/zag/commit/80685f363f579ceb9c696c392ad2b456f369fa1c),
  [`40017e4`](https://github.com/chakra-ui/zag/commit/40017e40cdda2432e8a9f8ace771af914c209ca6)]:
  - @zag-js/dom-query@1.50.1
  - @zag-js/utils@1.50.1
  - @zag-js/core@1.50.1
  - @zag-js/anatomy@1.50.1
  - @zag-js/types@1.50.1

## 1.50.0

### Patch Changes

- Updated dependencies [[`59b2ac9`](https://github.com/chakra-ui/zag/commit/59b2ac91064ef7c6dc2b257cf79f63d0d54be2c1),
  [`7999188`](https://github.com/chakra-ui/zag/commit/79991889bca2ebced6200d4ab1e586977760b98c),
  [`592f53f`](https://github.com/chakra-ui/zag/commit/592f53fd04be5549d9f755f51357ed97831b542e),
  [`861d5e7`](https://github.com/chakra-ui/zag/commit/861d5e77a2d36bd84bcc194a0435a39974ac4fa3),
  [`f71cbaf`](https://github.com/chakra-ui/zag/commit/f71cbafb230d5abdd46af6ee84fb2c9e98897911)]:
  - @zag-js/dom-query@1.50.0
  - @zag-js/utils@1.50.0
  - @zag-js/core@1.50.0
  - @zag-js/anatomy@1.50.0
  - @zag-js/types@1.50.0

## 1.49.5

### Patch Changes

- Updated dependencies [[`4d0662e`](https://github.com/chakra-ui/zag/commit/4d0662ef98c387d3ef66340a19074dae38d74b39)]:
  - @zag-js/dom-query@1.49.5
  - @zag-js/core@1.49.5
  - @zag-js/anatomy@1.49.5
  - @zag-js/types@1.49.5
  - @zag-js/utils@1.49.5

## 1.49.4

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.49.4
  - @zag-js/core@1.49.4
  - @zag-js/types@1.49.4
  - @zag-js/utils@1.49.4
  - @zag-js/dom-query@1.49.4

## 1.49.3

### Patch Changes

- Updated dependencies [[`c8b66be`](https://github.com/chakra-ui/zag/commit/c8b66bed0973598554ea0201d93b454e9a23cfb4)]:
  - @zag-js/utils@1.49.3
  - @zag-js/core@1.49.3
  - @zag-js/anatomy@1.49.3
  - @zag-js/types@1.49.3
  - @zag-js/dom-query@1.49.3

## 1.49.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.49.2
  - @zag-js/core@1.49.2
  - @zag-js/types@1.49.2
  - @zag-js/utils@1.49.2
  - @zag-js/dom-query@1.49.2

## 1.49.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.49.1
  - @zag-js/core@1.49.1
  - @zag-js/types@1.49.1
  - @zag-js/utils@1.49.1
  - @zag-js/dom-query@1.49.1

## 1.49.0

### Patch Changes

- Updated dependencies [[`23e2c35`](https://github.com/chakra-ui/zag/commit/23e2c35b773702c0209e09f14db1280286c97826),
  [`e9254a1`](https://github.com/chakra-ui/zag/commit/e9254a1b7d0f86b95b33c25c1488abd5f36b477c)]:
  - @zag-js/dom-query@1.49.0
  - @zag-js/types@1.49.0
  - @zag-js/core@1.49.0
  - @zag-js/anatomy@1.49.0
  - @zag-js/utils@1.49.0

## 1.48.0

### Patch Changes

- Updated dependencies [[`fbd42d3`](https://github.com/chakra-ui/zag/commit/fbd42d37fd2d0b6f8fe5031451e1dc02615b93eb),
  [`10b5bad`](https://github.com/chakra-ui/zag/commit/10b5bad00ee09c1cdc93dd9c1a7633eb88082690)]:
  - @zag-js/dom-query@1.48.0
  - @zag-js/utils@1.48.0
  - @zag-js/core@1.48.0
  - @zag-js/anatomy@1.48.0
  - @zag-js/types@1.48.0

## 1.47.0

### Minor Changes

- [#3520](https://github.com/chakra-ui/zag/pull/3520)
  [`4a2c1bb`](https://github.com/chakra-ui/zag/commit/4a2c1bb6a1e01f45baa6f69bb56b8fd96aa6298f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add a `multiple` prop. Set it to `false` to keep only the
  topmost visible heading active.
  - Activate the clicked item right away and keep it active while the page scrolls to it.
  - Activate the section the reader is in when its heading has scrolled out of view, instead of keeping a stale item.
  - Fix `autoScroll` interrupting the smooth scroll to a heading when the TOC sits inside the content's scroll
    container.

### Patch Changes

- Updated dependencies [[`94fbd51`](https://github.com/chakra-ui/zag/commit/94fbd51c20586f78c5df2db4811bb252ba099bf1)]:
  - @zag-js/dom-query@1.47.0
  - @zag-js/core@1.47.0
  - @zag-js/anatomy@1.47.0
  - @zag-js/types@1.47.0
  - @zag-js/utils@1.47.0

## 1.46.0

### Minor Changes

- [#3403](https://github.com/chakra-ui/zag/pull/3403)
  [`803909e`](https://github.com/chakra-ui/zag/commit/803909e72edbd811b5935fd9b25e9468d571dee0) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Added a `nav` part (`getNavProps()`) so the root can wrap the
  page content without sharing the nav's id or label.
  - Moved `aria-labelledby` from `getRootProps()` to `getNavProps()`.

  ```tsx
  <div {...api.getRootProps()}>
    <nav {...api.getNavProps()}>...</nav>
  </div>
  ```

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.46.0
  - @zag-js/core@1.46.0
  - @zag-js/types@1.46.0
  - @zag-js/utils@1.46.0
  - @zag-js/dom-query@1.46.0

## 1.45.0

### Patch Changes

- [#3379](https://github.com/chakra-ui/zag/pull/3379)
  [`636e4ec`](https://github.com/chakra-ui/zag/commit/636e4ec929bc3cdc6ebfb0f9ac0681cbc93049ac) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Fix `onActiveChange` reporting the previous `activeIds` and
  `activeItems`. In controlled mode this kept the TOC stuck on the old section when the payload was written back to
  `activeIds`.
- Updated dependencies [[`cfb5874`](https://github.com/chakra-ui/zag/commit/cfb5874ed6b1b3128f308ba47aa445d13fe5c631),
  [`a125167`](https://github.com/chakra-ui/zag/commit/a1251671fcee3e2d3f61ec7cb661dff7cc8ba51c),
  [`647e225`](https://github.com/chakra-ui/zag/commit/647e225e087f3646a1dffdb02594ca6a11548641)]:
  - @zag-js/dom-query@1.45.0
  - @zag-js/utils@1.45.0
  - @zag-js/core@1.45.0
  - @zag-js/anatomy@1.45.0
  - @zag-js/types@1.45.0

## 1.44.0

### Patch Changes

- Updated dependencies [[`2668edc`](https://github.com/chakra-ui/zag/commit/2668edc73d4179656b0f56e3cb91c5d009be2ee4),
  [`de9aeaa`](https://github.com/chakra-ui/zag/commit/de9aeaaf89ab8a6cc8e693fb068870a6f3d55205),
  [`06be915`](https://github.com/chakra-ui/zag/commit/06be9152837570cfed4037985fb285e30ffef2c5)]:
  - @zag-js/dom-query@1.44.0
  - @zag-js/core@1.44.0
  - @zag-js/anatomy@1.44.0
  - @zag-js/types@1.44.0
  - @zag-js/utils@1.44.0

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
  - @zag-js/anatomy@1.43.3
  - @zag-js/utils@1.43.3

## 1.43.2

### Patch Changes

- Updated dependencies [[`3d019ee`](https://github.com/chakra-ui/zag/commit/3d019eede4ddd578be08f4d097e063b50481224f)]:
  - @zag-js/types@1.43.2
  - @zag-js/utils@1.43.2
  - @zag-js/dom-query@1.43.2
  - @zag-js/core@1.43.2
  - @zag-js/anatomy@1.43.2

## 1.43.1

### Patch Changes

- Updated dependencies [[`c42b1d9`](https://github.com/chakra-ui/zag/commit/c42b1d99f22207f9d1958b58a073e79025a0ca21),
  [`9a9381d`](https://github.com/chakra-ui/zag/commit/9a9381d2dff80116623cb408a45f6622d04766b6)]:
  - @zag-js/core@1.43.1
  - @zag-js/dom-query@1.43.1
  - @zag-js/anatomy@1.43.1
  - @zag-js/types@1.43.1
  - @zag-js/utils@1.43.1

## 1.43.0

### Patch Changes

- Updated dependencies [[`0d23ef3`](https://github.com/chakra-ui/zag/commit/0d23ef3b607dc0954de9158db30d18ad236c80d2),
  [`4e06700`](https://github.com/chakra-ui/zag/commit/4e067000907a18d0c77295bf29acf59ff424ca71),
  [`53944e0`](https://github.com/chakra-ui/zag/commit/53944e02589f410f0d4540560b0cf0faa2843b04)]:
  - @zag-js/dom-query@1.43.0
  - @zag-js/core@1.43.0
  - @zag-js/anatomy@1.43.0
  - @zag-js/types@1.43.0
  - @zag-js/utils@1.43.0

## 1.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.42.0
  - @zag-js/core@1.42.0
  - @zag-js/types@1.42.0
  - @zag-js/utils@1.42.0
  - @zag-js/dom-query@1.42.0

## 1.41.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.41.2
  - @zag-js/core@1.41.2
  - @zag-js/types@1.41.2
  - @zag-js/utils@1.41.2
  - @zag-js/dom-query@1.41.2

## 1.41.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.41.1
  - @zag-js/core@1.41.1
  - @zag-js/types@1.41.1
  - @zag-js/utils@1.41.1
  - @zag-js/dom-query@1.41.1

## 1.41.0

### Patch Changes

- [`84b9e2b`](https://github.com/chakra-ui/zag/commit/84b9e2bdcbdc4e9404da94f13a663e5ff492be28) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Add `api.scrollTo(value, details?)` for programmatically
  scrolling to a heading. The optional `details.behavior` controls the scroll behavior; when omitted, the platform
  default applies.

  ```tsx
  api.scrollTo("installation", { behavior: "smooth" })
  ```

  - Rename `getScrollEl` context prop to `scrollEl` for consistency with other machines (e.g. `initialFocusEl`,
    `finalFocusEl`).

- Updated dependencies [[`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`13cd5d5`](https://github.com/chakra-ui/zag/commit/13cd5d5141022a7212987bd7ccfd9d0999cb905f),
  [`84b9e2b`](https://github.com/chakra-ui/zag/commit/84b9e2bdcbdc4e9404da94f13a663e5ff492be28)]:
  - @zag-js/core@1.41.0
  - @zag-js/dom-query@1.41.0
  - @zag-js/anatomy@1.41.0
  - @zag-js/types@1.41.0
  - @zag-js/utils@1.41.0

## 1.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.40.0
  - @zag-js/core@1.40.0
  - @zag-js/types@1.40.0
  - @zag-js/utils@1.40.0
  - @zag-js/dom-query@1.40.0

## 1.39.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.39.1
  - @zag-js/core@1.39.1
  - @zag-js/types@1.39.1
  - @zag-js/utils@1.39.1
  - @zag-js/dom-query@1.39.1

## 1.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.39.0
  - @zag-js/core@1.39.0
  - @zag-js/types@1.39.0
  - @zag-js/utils@1.39.0
  - @zag-js/dom-query@1.39.0

## 1.38.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.38.2
  - @zag-js/core@1.38.2
  - @zag-js/types@1.38.2
  - @zag-js/utils@1.38.2
  - @zag-js/dom-query@1.38.2

## 1.38.1

### Patch Changes

- Updated dependencies [[`2b4818c`](https://github.com/chakra-ui/zag/commit/2b4818c3b82ed1ca8ffd2cb44110a4a195ac68d6)]:
  - @zag-js/core@1.38.1
  - @zag-js/anatomy@1.38.1
  - @zag-js/types@1.38.1
  - @zag-js/utils@1.38.1
  - @zag-js/dom-query@1.38.1

## 1.38.0

### Patch Changes

- Updated dependencies [[`4a395ad`](https://github.com/chakra-ui/zag/commit/4a395adb51b4ef1516acc7d5b03f78fa5130267c)]:
  - @zag-js/dom-query@1.38.0
  - @zag-js/core@1.38.0
  - @zag-js/anatomy@1.38.0
  - @zag-js/types@1.38.0
  - @zag-js/utils@1.38.0

## 1.37.0

### Minor Changes

- [#3024](https://github.com/chakra-ui/zag/pull/3024)
  [`1072aa3`](https://github.com/chakra-ui/zag/commit/1072aa312e2f8f14bd237c6bc6a51316a02bd9fe) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add table of contents machine that highlights active headings as
  you scroll

### Patch Changes

- Updated dependencies []:
  - @zag-js/anatomy@1.37.0
  - @zag-js/core@1.37.0
  - @zag-js/types@1.37.0
  - @zag-js/utils@1.37.0
  - @zag-js/dom-query@1.37.0
