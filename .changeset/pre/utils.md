---
"@zag-js/utils": major
---

- **Breaking:** Fold the utility packages into `@zag-js/utils` entrypoints. The old packages are removed.

  | Removed package                                           | Import from               |
  | --------------------------------------------------------- | ------------------------- |
  | `@zag-js/color-utils`                                     | `@zag-js/utils/color`     |
  | `@zag-js/date-utils`                                      | `@zag-js/utils/date`      |
  | `@zag-js/file-utils`                                      | `@zag-js/utils/file`      |
  | `@zag-js/i18n-utils`                                      | `@zag-js/utils/i18n`      |
  | `@zag-js/fuzzy`, `@zag-js/highlight-word`, `createFilter` | `@zag-js/utils/search`    |
  | `@zag-js/rect-utils`                                      | `@zag-js/utils/geometry`  |
  | `@zag-js/json-tree-utils`                                 | `@zag-js/utils/json-tree` |

  `@internationalized/date` is an optional peer dependency, needed only for `@zag-js/utils/date`. The root also has
  `array`, `functions`, `guard`, `number`, `object` and `store` entrypoints, and still exports them all.

- **Breaking:** Move rect-utils' box helpers to `@zag-js/utils/interaction` and rename them.

  ```diff
  - import { applyMove, applyResize, getHandleStyle, getHandleCursor } from "@zag-js/rect-utils"
  + import { moveBox, resizeBox, handleStyle, handleCursor } from "@zag-js/utils/interaction"
  ```

  The keyboard and centering helpers are `arrowDelta`, `resizeKeyDelta`, `centerIn`, `centerOn` and `clampBetween`.
  `hasEdge` and `isCorner` replace the seven handle checks, `HandlePosition` is now `HandlePlacement`, and
  `getDirectionDelta` is removed.

- **Breaking:** Remove `clampPoint`, `clampSize` and `constrainRect` from `@zag-js/utils/geometry`. Use `moveBox` and
  `fitBox(rect, { boundary })` from `@zag-js/utils/interaction`.

- **Breaking:** Remove the unused geometry helpers `alignRect`, `closest`, `closestSideToRect`, `collisions`,
  `contains`, `containsRect`, `distanceBtwEdges`, `distanceFromRect`, `expand`, `getRectCenters`, `getRectEdges`,
  `getRectFromPoints`, `getRotationRect`, `inset`, `intersection`, `intersects`, `isPoint`, `isRect`, `isSymmetric`,
  `rotate`, `shift`, `shrink`, `toRad` and `union`, and the types only they used.

- **Breaking:** Rename the keys `getRectCorners` returns to `topLeft`, `topRight`, `bottomRight` and `bottomLeft`.

- **Breaking:** Remove the `OklabColor` and `OklchColor` classes and the OKLab math helpers. `Color` is now a type.

- **Breaking:** Remove `fromLength`, `isValueAtMax`, `isValueAtMin`, `getNextStepValue`, `getPreviousStepValue`,
  `getValueSetterAtIndex`, `getClosestValue`, `getClosestValueIndex`, `getMinValueAtIndex`, `getMaxValueAtIndex`,
  `getValueTransformer` and `roundValue`.

- **Breaking:** Remove `createFuzzyMatcher` and `prepareFuzzyTarget`; use `createFuzzySearch` or `fuzzyScore`.

- **Breaking:** Remove `first`, `last`, `isEmpty`, `has`, `add`, `remove`, `removeAt`, `insertAt`, `uniq` and `clear`
  from `@zag-js/utils/array`. Use plain array expressions, like `v[0]`, `[...v, item]` or `Array.from(new Set(v))`.

- **Breaking:** Move the `Teardown` and `TeardownReason` types to `@zag-js/types`.

- **Breaking:** Make `isEqual` compare functions by reference and read only an object's own properties.

- Add CSS Color 4 parsing for `hwb()`, `lab()`, `lch()`, `color()` and the space-separated syntax, like
  `rgb(255 0 0 / 50%)`.

- Add `getContrastRatio`, `getColorDistance`, `mixColors`, `toGamut`, `getChannelColor`, `getChannelGradient`,
  `getChannelThumbColor`, `getSrgbGamutPath`, `getColorName` and `prefixHex`.

- Add `withHueOf`, `withSaturationOf`, `isHuePowerless` and `getVividColor` to keep a gray's hue and saturation.

- Add `toDisplayP3Hsb`, `fromDisplayP3Hsb`, and a `displayP3` option on `getColorAreaGradient`.

- Add the `lightgray` and `transparent` color names, and match color names in any case.

- Add the `@zag-js/utils/range` entrypoint for editing ranges on tracks, like bookings or clips: `createRangeEdit`,
  `stepRange`, `createRangeScale`, `moveRange`, `resizeRange`, `drawRange`, `moveRanges`, `rippleRange`,
  `checkRangeChanges`, `applyRangeEdit`, `stackRanges`, `getRangeTicks` and `getNearestTrack`. Edits honor bounds, a
  snap grid, size limits, snap targets, `allowed` stretches, `validate` and an `overlap` policy, and report `changes` as
  `{ before, after }` with a `reason` when they can't be saved.

- Add `createBoxEdit` for pointer moves and resizes, `stepBox` for the keyboard, and `fitBox` to pull a box back inside
  its limits, boundary and aspect ratio.

- Add box snapping: `createSnapIndex`, `snapMove`, `snapResize` and `getGuides`.

- Add 2D transforms to `@zag-js/utils/geometry`: `translateMatrix`, `scaleMatrix`, `rotateMatrix`, `composeMatrix`,
  `invertMatrix`, `applyMatrix`, `getTransformedBounds` and `toCssMatrix`, plus `getPointsBounds`, `containSize`,
  `getCropMatrix`, `getConvexHull`, `getRectPolygon`, and a `padding` argument to `containsPoint`.

- Add `decimalsOf`, `snapValueToStepDirection`, and an optional `scale` to `getValuePercent` and `getPercentValue`.

- Add `createTypeahead`, `findByText` and `isTypeaheadKey` to `@zag-js/utils/search`, and `prefixLength` to
  `createFilter`.

- Add `createSegmenter`, and export `getNumberFormat` from `@zag-js/utils/i18n`.

- Add a `fallback` argument to `getDefaultLocale`, used on the server or for an invalid language instead of `"en-US"`.

- Add `matchesDate` to `@zag-js/utils/date`, to test a date against dates, spans, weekdays or functions.

- Add `isAcceptedDragType`, `readDroppedFiles`, `getDroppedFiles`, `getDragDetails` and `isFile` to
  `@zag-js/utils/file`.

- Add the `@zag-js/utils/qr-code` entrypoint: `encode` makes a QR module grid, and `getPaths` turns it into SVG paths
  with `square`, `rounded` or `circle` shapes.

- Add the `@zag-js/utils/query` entrypoint with `createGrammar`, which tokenizes, suggests, validates and parses
  `key:value` search queries, with multiple values, ranges, grouping with parentheses and `NOT`.

- Add `isPromiseLike`.

- Make `nodeToValue` return the node's path, like `$.user.name`, instead of a hash, and `jsonPathToValue` return it
  unchanged, so tree view collections build about 40% faster.

- Snap `gridSize` to grid lines rather than whole steps in moves and resizes, and keep fractional moves without a grid.

- Fix `toString("rgb" | "hsl" | "hsb")` throwing for OKLab and OKLCH colors.

- Fix `rgb()` percentage channels and alpha parsing as `0`, and invalid `rgb()`, `hsl()` and `hsb()` being accepted.

- Fix float noise and decimals in color strings and hex output, and OKLab and OKLCH losing precision from HSL or HSB.

- Fix grays converted to OKLCH getting a random hue. Their hue is now `0`.

- Fix the `mediumpurple` and `palevioletred` values, and use the exact Display P3 matrix for the sRGB gamut line.

- Fix step snapping returning float noise and miscounting steps written as `1e-7`.

- Fix `getValuePercent` returning `NaN` when min and max are equal.

- Fix `createFilter`'s `startsWith` missing matches of another length, like "Straße" for "strasse", and matching part of
  an accented letter or emoji.

- Fix `highlightWord` highlighting the wrong characters after text that changes length when lowercased, like "İ", and
  throwing for an array query with `matchAll: false`.

- Fix `formatDate` tokens: `G`, `h`, `hh`, `H`, `mm`, `ss` and `z` now format correctly, and text inside formatted
  values is no longer replaced.

- Fix `getEndOfWeek` ignoring the locale's first day of the week, and ISO week numbers reading `53` instead of `1` for
  weeks starting in late December.

- Fix `parseDateString` turning a day the month doesn't have, like Feb 31, into another date.

- Fix non-Gregorian month labels shifting to the previous month when the focused date is the first of the month.

- Fix `formatTime` returning a time for malformed strings like `12:30:abc`. They now return `null`.

- Fix `isRTL` throwing on an invalid locale tag.

- Fix `trackLocale` ignoring its `locale` option, throwing on the server, and calling `onLocaleChange` when the language
  didn't change.

- Fix `formatBytes` output: small sizes read "179 B", zero follows the locale, rounding moves to the next unit (`1 MB`
  not `1,000 kB`), and binary units keep their digits.

- Fix file types with parameters, like `text/plain;charset=utf-8`, failing the `accept` check.

- Fix `relativePath` missing the `/` between nested directory names in dropped folders.

- Fix JSON tree breaking on `Object.create(null)` objects and throwing getters, and showing a repeated object as
  circular.

- Fix JSON tree previews for typed arrays, empty values, buffers, classes, React elements and circular references.
