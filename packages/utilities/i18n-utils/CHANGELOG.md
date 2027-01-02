# @zag-js/i18n-utils

## 1.50.1

### Patch Changes

- Updated dependencies [[`80685f3`](https://github.com/chakra-ui/zag/commit/80685f363f579ceb9c696c392ad2b456f369fa1c),
  [`40017e4`](https://github.com/chakra-ui/zag/commit/40017e40cdda2432e8a9f8ace771af914c209ca6)]:
  - @zag-js/dom-query@1.50.1

## 1.50.0

### Patch Changes

- [#3912](https://github.com/chakra-ui/zag/pull/3912)
  [`28bea6a`](https://github.com/chakra-ui/zag/commit/28bea6afa4595196bb51918ac43c466f1cc70f58) Thanks
  [@seifeddineamireche](https://github.com/seifeddineamireche)! - - Fix `formatDate` throwing in every locale without an
  "AM" or "PM", such as `fr-FR` and `en-GB`.

  - Fix `formatDate` formatting the letters of an inserted name, and skipping keys separated by one character.

  - Fix `formatDate` using `timeZone` only for the zone name, and not for the date and time.

  - Format only the requested part: `h` is `4` instead of `4 AM`, `a` is `AM` instead of `4 AM`, `G` is `AD` instead of
    the full date, and `H` is `4` instead of `04`.

  - Fix `formatDate` ignoring the calendar and digits of the locale in numbers.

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

- [#3720](https://github.com/chakra-ui/zag/pull/3720)
  [`0e4a9e7`](https://github.com/chakra-ui/zag/commit/0e4a9e7c72083e5d23b5311378dbdc1cec42f0d5) Thanks
  [@Asimmirzac](https://github.com/Asimmirzac)! - - Fix `formatBytes` showing values like `1,000 kB` instead of `1 MB`
  when rounding reaches the next unit.
  - Fix `formatBytes` rounding away whole digits in binary units, so 1,023 KiB no longer shows as `1,020 kB`.

- [#3690](https://github.com/chakra-ui/zag/pull/3690)
  [`7ed2e03`](https://github.com/chakra-ui/zag/commit/7ed2e03fddedfc1c88edabb4939171a9dde6f54f) Thanks
  [@AlexRixten](https://github.com/AlexRixten)! - - Fix `formatDate` not padding single-digit minutes and seconds for
  the `mm` and `ss` tokens.

- [`94028e5`](https://github.com/chakra-ui/zag/commit/94028e50976eea7c07dc400d24132ca94c6b315e) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - - Fix `formatTime` returning a time for malformed strings like
  `12:30:abc`, `12::30` or `1e1:30`. They now return `null`.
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

- [`104b197`](https://github.com/chakra-ui/zag/commit/104b197c1976a0ef424a5340470d7b4cd83f4e83) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - `formatTime` now accepts `amLabel` and `pmLabel` as separate
  options instead of the previous `amPmLabels` object.

  This is a breaking API change for consumers using the old option shape. It also allows overriding AM and PM labels
  independently.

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

- [`687ea36`](https://github.com/chakra-ui/zag/commit/687ea366ed0204c57686b4f581e1a4e2413b0f19) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `formatTime` utility for locale-aware 12h/24h time formatting
  with optional seconds.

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

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@1.25.0

## 1.24.2

### Patch Changes

- [#2723](https://github.com/chakra-ui/zag/pull/2723)
  [`55197c8`](https://github.com/chakra-ui/zag/commit/55197c89fa86daa10c8ac0a7f2f4726c88584211) Thanks
  [@IvanKalinin](https://github.com/IvanKalinin)! - - **formatBytes**: Support `unitSystem` property to allow changing
  between decimal (1000 bytes) and binary (1024 bytes) systems.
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

- [`e5fc0cd`](https://github.com/chakra-ui/zag/commit/e5fc0cde746e8baeb400f2b18acc5829941f4862) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add new `createCollator` function for locale sensitive string
  comparison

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

### Minor Changes

- [`cdeaed6`](https://github.com/chakra-ui/zag/commit/cdeaed620f918a1684934081815e94ed76a8c388) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for internationalized `filter` function based on
  Intl.Collator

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

- Updated dependencies []:
  - @zag-js/dom-query@0.68.0

## 0.67.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.67.0

## 0.66.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.66.1

## 0.66.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.66.0

## 0.65.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.65.1

## 0.65.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.65.0

## 0.64.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.64.0

## 0.63.0

### Patch Changes

- Updated dependencies [[`ca437b9`](https://github.com/chakra-ui/zag/commit/ca437b94b49760742bad69aa57a3d6527219782a)]:
  - @zag-js/dom-query@0.63.0

## 0.62.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.62.1

## 0.62.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.62.0

## 0.61.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.61.1

## 0.61.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.61.0

## 0.60.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.60.0

## 0.59.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.59.0

## 0.58.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.58.3

## 0.58.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.58.2

## 0.58.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.58.1

## 0.58.0

### Patch Changes

- Updated dependencies [[`9216a62`](https://github.com/chakra-ui/zag/commit/9216a625e1be9f7dd169501515297a8214f12b93)]:
  - @zag-js/dom-query@0.58.0

## 0.57.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.57.0

## 0.56.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.56.1

## 0.56.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.56.0

## 0.55.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.55.0

## 0.54.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.54.0

## 0.53.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.53.0

## 0.52.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.52.0

## 0.51.2

### Patch Changes

- Updated dependencies [[`70c2108`](https://github.com/chakra-ui/zag/commit/70c2108928746583687ac50ec51bc701c217ffdc)]:
  - @zag-js/dom-query@0.51.2

## 0.51.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.51.1

## 0.51.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.51.0

## 0.50.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.50.0

## 0.49.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.49.0

## 0.48.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.48.0

## 0.47.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.47.0

## 0.46.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.46.0

## 0.45.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.45.0

## 0.44.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.44.0

## 0.43.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.43.0

## 0.42.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.42.0

## 0.41.0

### Minor Changes

- [`d19851a`](https://github.com/chakra-ui/zag/commit/d19851adf36ee291b8e3284def27700864304a50) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for `formatDate` and `formatList` functions that use
  the underlying `Intl.*` implementations

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.41.0

## 0.40.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.40.0

## 0.39.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.39.0

## 0.38.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.38.1

## 0.38.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.38.0

## 0.37.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.37.3

## 0.37.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.37.2

## 0.37.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.37.1

## 0.37.0

### Minor Changes

- [`170c115`](https://github.com/chakra-ui/zag/commit/170c115afe6f1e5f5bf744508ddb98230a741391) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add support for `formatNumber`, `formatRelativeTime` and
  `formatBytes` functions

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.37.0

## 0.36.3

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.36.3

## 0.36.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.36.2

## 0.36.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.36.1

## 0.36.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.36.0

## 0.35.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.35.0

## 0.34.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.34.0

## 0.33.2

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.33.2

## 0.33.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.33.1

## 0.33.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.33.0

## 0.32.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.32.1

## 0.32.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.32.0

## 0.31.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.31.1

## 0.31.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.31.0

## 0.30.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.30.0

## 0.29.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.29.0

## 0.28.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.28.1

## 0.28.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.28.0

## 0.27.1

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.27.1

## 0.27.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.27.0

## 0.26.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.26.0

## 0.25.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.25.0

## 0.24.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.24.0

## 0.23.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.23.0

## 0.22.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.22.0

## 0.21.0

### Patch Changes

- Updated dependencies []:
  - @zag-js/dom-query@0.21.0
