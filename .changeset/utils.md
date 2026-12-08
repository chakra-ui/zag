---
"@zag-js/utils": major
---

**Breaking:** Fold the utility packages into `@zag-js/utils` entrypoints. The old packages are removed.

| Removed package                                           | Import from               |
| --------------------------------------------------------- | ------------------------- |
| `@zag-js/color-utils`                                     | `@zag-js/utils/color`     |
| `@zag-js/date-utils`                                      | `@zag-js/utils/date`      |
| `@zag-js/file-utils`                                      | `@zag-js/utils/file`      |
| `@zag-js/i18n-utils`                                      | `@zag-js/utils/i18n`      |
| `@zag-js/fuzzy`, `@zag-js/highlight-word`, `createFilter` | `@zag-js/utils/search`    |
| `@zag-js/rect-utils`                                      | `@zag-js/utils/geometry`  |
| `@zag-js/json-tree-utils`                                 | `@zag-js/utils/json-tree` |

```diff
- import { parseColor } from "@zag-js/color-utils"
+ import { parseColor } from "@zag-js/utils/color"
```

`@internationalized/date` is an optional peer dependency, needed only for `@zag-js/utils/date`. The root also has
entrypoints by topic: `array`, `functions`, `guard`, `number`, `object` and `store`, and still exports them all.

**Color**

- **Breaking:** Remove the `OklabColor` and `OklchColor` classes and the OKLab math helpers. `Color` is now a type.

- Add CSS Color 4 parsing for `hwb()`, `lab()`, `lch()` and `color()`, and the space-separated syntax, like
  `rgb(255 0 0 / 50%)`.

- Add `getContrastRatio`, `getColorDistance`, `mixColors`, `toGamut`, `getChannelColor`, `getChannelGradient`,
  `getChannelThumbColor` and `getSrgbGamutPath`.

- Add the `lightgray` and `transparent` names, and match color names in any case.

- Fix `toString("rgb" | "hsl" | "hsb")` throwing for OKLab and OKLCH colors.

- Fix `rgb()` percentage channels and alpha being parsed as `0`, and invalid `rgb()`, `hsl()` and `hsb()` being
  accepted.

- Fix hex output containing decimals, float noise in color strings, and OKLab and OKLCH losing precision from HSL or
  HSB.

- Fix the `mediumpurple` and `palevioletred` values, and use the exact Display P3 matrix for the sRGB gamut line.

- Add `withHueOf` and `withSaturationOf`, which give a gray, black or white the hue and saturation of the color it came
  from, `isHuePowerless`, and `getVividColor`, a vivid color at the same hue.

- Add `toDisplayP3Hsb` and `fromDisplayP3Hsb`, and a `displayP3` option on `getColorAreaGradient`, for an HSB plane read
  as Display P3.

- Add `getColorName`, an English description of a color like "dark vibrant blue".

- Add `prefixHex`, which adds the `#` that typed hex digits leave off.

- Fix grays converted to OKLCH getting a random hue from float noise. Their hue is now `0`.

**Range** (`@zag-js/utils/range`, for editing ranges on tracks)

- Add the `range` entrypoint for bookings, calendar events and video clips: `createRangeEdit` for pointer edits,
  `stepRange` for keys, `createRangeScale` to map values to positions, and `moveRange`, `resizeRange` and `drawRange`.
  Rules cover bounds, a snap grid, size limits, snap targets, `allowed` stretches like opening hours, a `validate`
  check, and overlaps that are allowed, rejected, clamped or pushed along.

  Every result is checked against all the rules: `range` keeps the item's own fields, `reason` says why an edit can't be
  saved, and `changes` lists every range the edit touches as `{ before, after }`. `applyRangeEdit` applies them, for the
  preview and the save alike. To undo, put each `before` back and remove the inserts, the changes without one.

  ```ts
  const edit = createRangeEdit({ type: "move", range: booking, value: scale.valueAt(point) })
  const draft = edit.update(scale.valueAt(nextPoint), { track: room, step: 15, overlap: "reject", others })
  const shown = applyRangeEdit(bookings, draft.changes)
  ```

  Edits across tracks share one check: `moveRanges` moves a selection, each range to its own track, `rippleRange` trims
  an end and shifts the later ranges, and `checkRangeChanges` checks any edit you build, like a roll. Also `stackRanges`
  for overlapping ranges, `getRangeTicks` for axis labels and `getNearestTrack`.

**Geometry**

- **Breaking:** Remove the unused rect helpers: `alignRect`, `closest`, `closestSideToRect`, `collisions`, `contains`,
  `containsRect`, `distanceBtwEdges`, `distanceFromRect`, `expand`, `getRectCenters`, `getRectEdges`,
  `getRectFromPoints`, `getRotationRect`, `inset`, `intersection`, `intersects`, `isPoint`, `isRect`, `isSymmetric`,
  `rotate`, `shift`, `shrink`, `toRad` and `union`, and the types only they used.

**Interaction** (`@zag-js/utils/interaction`, for moving and resizing a box)

- **Breaking:** Rename rect-utils' helpers.

  ```diff
  - import { applyMove, applyResize, getHandleStyle, getHandleCursor } from "@zag-js/rect-utils"
  + import { moveBox, resizeBox, handleStyle, handleCursor } from "@zag-js/utils/interaction"
  ```

  The keyboard and centering helpers are `arrowDelta`, `resizeKeyDelta`, `centerIn`, `centerOn` and `clampBetween`.
  `hasEdge` and `isCorner` replace the seven handle checks, `HandlePosition` is now `HandlePlacement`, and
  `getDirectionDelta` is removed.

- Snap `gridSize` to grid lines rather than whole steps, in moves and resizes, and keep fractional moves without a grid.

- Add `createBoxEdit` for pointer moves and resizes. It keeps the starting box and turns each pointer position into the
  next box, inside the given limits. Add `stepBox` for the keyboard: arrows move or resize by a step, and `Home` and
  `End` on a resize handle reach the smallest and largest size.

  ```ts
  const edit = createBoxEdit({ type: "resize", box, handle: "se", point })
  const next = edit.update(pointer, { boundary, minSize, maxSize })
  ```

- Remove `clampPoint` and `clampSize` from `@zag-js/utils/geometry`. Use `moveBox` and `fitBox` from
  `@zag-js/utils/interaction`.

- Add `getConvexHull` and `getRectPolygon` to `@zag-js/utils/geometry`, and a `padding` argument to `containsPoint`.

- **Breaking:** Rename the keys `getRectCorners` returns to `topLeft`, `topRight`, `bottomRight` and `bottomLeft`.

- Remove `constrainRect` from `@zag-js/utils/geometry`. Use `fitBox(rect, { boundary })` from
  `@zag-js/utils/interaction`.

- Add 2D transforms to `@zag-js/utils/geometry`: `translateMatrix`, `scaleMatrix`, `rotateMatrix` (in degrees),
  `composeMatrix` (in CSS order), `invertMatrix`, `applyMatrix`, `getTransformedBounds` and `toCssMatrix`. Also add
  `getPointsBounds`, `containSize`, and `getCropMatrix`, which maps an image into crop space once it is flipped and
  rotated.

  ```ts
  const worldToScreen = composeMatrix(translateMatrix(pan.x, pan.y), scaleMatrix(zoom), rotateMatrix(angle))
  const point = applyMatrix(invertMatrix(worldToScreen)!, screenPoint)
  ```

- Add `fitBox` to pull a box back inside its limits, boundary and aspect ratio after its surroundings change. A box that
  breaks its ratio shrinks to fit inside itself.

- Add snapping to other boxes and to guide lines: `createSnapIndex` collects the targets once per drag, `snapMove` and
  `snapResize` return the nudge to add to the pointer, and `getGuides` returns the lines to draw for the final box.

  ```ts
  const index = createSnapIndex(otherBoxes, { x: [canvasCenter] })
  const { nudge } = snapMove(edit.update(point), index, { threshold: 8 / zoom })
  const box = edit.update(addPoints(point, nudge), { boundary })
  const guides = getGuides(box, index)
  ```

**Number**

- **Breaking:** Remove `fromLength`, `isValueAtMax`, `isValueAtMin`, `getNextStepValue`, `getPreviousStepValue`,
  `getValueSetterAtIndex`, `getClosestValue`, `getClosestValueIndex`, `getMinValueAtIndex`, `getMaxValueAtIndex`,
  `getValueTransformer` and `roundValue`.

- Add `decimalsOf`, `snapValueToStepDirection`, and an optional `scale` to `getValuePercent` and `getPercentValue`.

- Fix step snapping returning float noise like `0.9999999999999992`, and counting steps written as `1e-7`.

- Fix `getValuePercent` returning `NaN` when min and max are equal.

**Search**

- **Breaking:** Remove `createFuzzyMatcher` and `prepareFuzzyTarget`; use `createFuzzySearch` or `fuzzyScore`.

- Add `createTypeahead`, which collects typed keys and forgets them after a pause, and `findByText`, which finds the
  next item whose text starts with them. Repeating one key cycles through the matches.

- Add `isTypeaheadKey`. It ignores keys pressed with Ctrl, Meta or Alt.

- Add `prefixLength` to `createFilter`: how much of a text its matching start covers, which can differ from the query's
  length.

- Fix `startsWith` in `createFilter` missing text whose match has another length, like "Straße" for "strasse" or "ﬁ" for
  "fi", and matching only part of an accented letter or emoji.

- Fix `highlightWord` highlighting the wrong characters after text that changes length when lowercased, like "İ".

- Fix `highlightWord` throwing for an array query with `matchAll: false`; it highlights the first match of any term.

**Date and i18n**

- Fix `formatDate`: `G` returned the whole date, `h` and `hh` included the day period, `H` was zero-padded, `mm` and
  `ss` weren't, `z` threw in 24-hour locales, and text inside already formatted values was replaced.

- Fix `getEndOfWeek` ignoring the locale's first day of the week, and ISO week numbers reading `53` instead of `1` for
  weeks starting in late December.

- Fix `parseDateString` turning a day the month doesn't have, like Feb 31, into another date.

- Fix `isRTL` throwing on an invalid locale tag.

- Fix `formatBytes` writing small sizes as "179 byte"; they now read "179 B". Zero now follows the locale and
  `unitDisplay` too, like "0 o" in French.

- Add `createSegmenter`, which returns a cached `Intl.Segmenter`.

**File**

- Add `isAcceptedDragType` to check a dragged file's type against `accept`.

- Add `readDroppedFiles`, which reads a drop's files: plain files right away, folders asynchronously. Also add
  `getDroppedFiles`, `getDragDetails` and `isFile`.

- Fix file types with parameters, like `text/plain;charset=utf-8`, failing the `accept` check.

- Fix `relativePath` missing the `/` between nested directory names in dropped folders.

**JSON tree**

- Make `nodeToValue` return the node's path, like `$.user.name`, instead of a hash of it, so tree view collections build
  about 40% faster. `jsonPathToValue` returns the path unchanged to match.

- Fix objects made with `Object.create(null)` and getters that throw breaking the whole tree, and an object that appears
  twice showing as circular the second time.

- Fix previews: typed arrays read `Uint8Array(7)` instead of `undefined(7)`, empty values read `{}`, buffers show their
  size, classes their name, React elements their children, and circular references read `[Circular]`.

**Other**

- **Breaking:** Move the `Teardown` and `TeardownReason` types to `@zag-js/types`.

- Add `isPromiseLike`.

- **Breaking:** Remove `first`, `last`, `isEmpty`, `has`, `add`, `remove`, `removeAt`, `insertAt`, `uniq` and `clear`
  from `@zag-js/utils/array`. Each is a one-line array expression, like `v[0]`, `[...v, item]` or
  `Array.from(new Set(v))`.

- Add `matchesDate` to `@zag-js/utils/date`, to test a date against dates, spans, weekdays or functions.

- Export `getNumberFormat` from `@zag-js/utils/i18n`, a cached `Intl.NumberFormat` per locale and options.

- Add the `@zag-js/utils/qr-code` entrypoint: `encode` turns text into a QR module grid, and `getPaths` turns the grid
  into SVG paths with `square`, `rounded` or `circle` shapes.

- Fix `formatTime` returning a time for malformed strings like `12:30:abc`, `12.5:30` or `1e1:30`. They now return
  `null`.

- Add `@zag-js/utils/query` with `createGrammar`, which tokenizes, suggests, validates and parses `key:value` search
  queries from a list of filters. Filters can take several values (`label:bug,docs`), ranges (`comments:10..20`) and
  their own value check. `parentheses` groups terms, and `NOT` excludes the filter after it:
  `NOT is:open (label:bug OR label:docs)`. Errors list the accepted values and the closest name for a mistyped key.

- Fix `trackLocale` ignoring its `locale` option. It's now the fallback reported on the server or for an invalid
  language.
- Fix `trackLocale` throwing on the server, and calling `onLocaleChange` again when the language didn't change.
- Add a `fallback` argument to `getDefaultLocale`, used on the server or for an invalid language instead of `"en-US"`.
- **Breaking:** Make `isEqual` compare functions by reference and read only an object's own properties.
