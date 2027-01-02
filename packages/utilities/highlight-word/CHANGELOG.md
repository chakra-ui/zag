# @zag-js/highlight-word

## 1.50.1

No changes in this release.

## 1.50.0

### Patch Changes

- [#3918](https://github.com/chakra-ui/zag/pull/3918)
  [`0cb8285`](https://github.com/chakra-ui/zag/commit/0cb8285758a2ce250e432caef184154a68460979) Thanks
  [@baimocn](https://github.com/baimocn)! - - Fix `highlightWord` highlighting the wrong characters with `ignoreCase`
  when lowercasing the text changes its length, like `İ`.

  - Fix `highlightWord` splitting the text in two for an empty query with `exactMatch`.

- [#3858](https://github.com/chakra-ui/zag/pull/3858)
  [`1771fa7`](https://github.com/chakra-ui/zag/commit/1771fa70e0b85adc0b31230ab678d82b6f411cc4) Thanks
  [@romespancer](https://github.com/romespancer)! - - Fix `highlightWord` highlighting only part of a word when a
  shorter query that starts it is listed first.

## 1.49.5

No changes in this release.

## 1.49.4

No changes in this release.

## 1.49.3

No changes in this release.

## 1.49.2

No changes in this release.

## 1.49.1

### Patch Changes

- [#3686](https://github.com/chakra-ui/zag/pull/3686)
  [`9a64731`](https://github.com/chakra-ui/zag/commit/9a647318e51c4274545e58cb089fd55fc6782534) Thanks
  [@anubhavlal07](https://github.com/anubhavlal07)! - - Fix `highlightWord` splitting the text into one chunk per
  character when every item in a `query` array is empty.

## 1.49.0

No changes in this release.

## 1.48.0

No changes in this release.

## 1.47.0

### Patch Changes

- [#3484](https://github.com/chakra-ui/zag/pull/3484)
  [`887445d`](https://github.com/chakra-ui/zag/commit/887445d10e3768e8ef6ff2624d2f1ca363f4e253) Thanks
  [@rjsgud49](https://github.com/rjsgud49)! - - Fix `exactMatch` for non-ASCII words and for queries that start or end
  with punctuation (e.g. `C++`).

## 1.46.0

No changes in this release.

## 1.45.0

## 1.44.0

## 1.43.3

## 1.43.2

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

### Patch Changes

- [#2650](https://github.com/chakra-ui/zag/pull/2650)
  [`77833f3`](https://github.com/chakra-ui/zag/commit/77833f364f75a5460a6c4ca1b4d660d0801a3a4a) Thanks
  [@julienbenac](https://github.com/julienbenac)! - Add `exactMatch` option that enables whole-word matching using regex
  word boundaries. This enhancement provides more precise text highlighting when users need to avoid partial matches
  within larger words.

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

### Minor Changes

- [#1838](https://github.com/chakra-ui/zag/pull/1838)
  [`934aac6`](https://github.com/chakra-ui/zag/commit/934aac6f222c215767dcc47b201870cfabef425f) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Initial release
