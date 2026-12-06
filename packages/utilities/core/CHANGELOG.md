# @zag-js/utils

## 2.0.0-next.5

### Major Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`3193852`](https://github.com/chakra-ui/zag/commit/3193852eb312d15617838f053e37783a5bf194f6) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - **Breaking:** Fold the utility packages into
  `@zag-js/utils` entrypoints. The old packages are removed.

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

  **Range** (`@zag-js/utils/range`, for editing ranges on tracks)

  - Add the `range` entrypoint for bookings, calendar events and video clips: `createRangeEdit` for pointer edits,
    `stepRange` for keys, `createRangeScale` to map values to positions, and `moveRange`, `resizeRange` and `drawRange`.
    Rules cover bounds, a snap grid, size limits, snap targets, `allowed` stretches like opening hours, a `validate`
    check, and overlaps that are allowed, rejected, clamped or pushed along.

    Every result is checked against all the rules: `range` keeps the item's own fields, `reason` says why an edit can't
    be saved, and `changes` lists every range the edit touches as `{ before, after }`. `applyRangeEdit` applies them,
    for the preview and the save alike. To undo, put each `before` back and remove the inserts, the changes without one.

    ```ts
    const edit = createRangeEdit({ type: "move", range: booking, value: scale.valueAt(point) })
    const draft = edit.update(scale.valueAt(nextPoint), { track: room, step: 15, overlap: "reject", others })
    const shown = applyRangeEdit(bookings, draft.changes)
    ```

    Edits across tracks share one check: `moveRanges` moves a selection, each range to its own track, `rippleRange`
    trims an end and shifts the later ranges, and `checkRangeChanges` checks any edit you build, like a roll. Also
    `stackRanges` for overlapping ranges, `getRangeTicks` for axis labels and `getNearestTrack`.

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

  - Snap `gridSize` to grid lines rather than whole steps, in moves and resizes, and keep fractional moves without a
    grid.

  - Add `createBoxEdit` for pointer moves and resizes. It keeps the starting box and turns each pointer position into
    the next box, inside the given limits. Add `stepBox` for the keyboard: arrows move or resize by a step, and `Home`
    and `End` on a resize handle reach the smallest and largest size.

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

  - Add `fitBox` to pull a box back inside its limits, boundary and aspect ratio after its surroundings change. A box
    that breaks its ratio shrinks to fit inside itself.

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

  - Add `prefixLength` to `createFilter`: how much of a text its matching start covers, which can differ from the
    query's length.

  - Fix `startsWith` in `createFilter` missing text whose match has another length, like "Straße" for "strasse" or "ﬁ"
    for "fi", and matching only part of an accented letter or emoji.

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

  - Make `nodeToValue` return the node's path, like `$.user.name`, instead of a hash of it, so tree view collections
    build about 40% faster. `jsonPathToValue` returns the path unchanged to match.

  - Fix objects made with `Object.create(null)` and getters that throw breaking the whole tree, and an object that
    appears twice showing as circular the second time.

  - Fix previews: typed arrays read `Uint8Array(7)` instead of `undefined(7)`, empty values read `{}`, buffers show
    their size, classes their name, React elements their children, and circular references read `[Circular]`.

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

### Patch Changes

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`ad2ca94`](https://github.com/chakra-ui/zag/commit/ad2ca942d9021d07e0db448b34b2b69fa85b1636) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix non-Gregorian month labels shifting to the previous
  month when the focused date is the first of the month.

- [#3648](https://github.com/chakra-ui/zag/pull/3648)
  [`8459e4e`](https://github.com/chakra-ui/zag/commit/8459e4e1182354d237a4debe8b187ee59eacd83c) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - - Fix `formatBytes` showing values like `1,000 kB`
  instead of `1 MB` when rounding reaches the next unit.
  - Fix `formatBytes` rounding away whole digits in binary units, so 1,023 KiB no longer shows as `1,020 kB`.

## 2.0.0-next.4

No changes in this release.

## 2.0.0-next.3

## 2.0.0-next.2

### Patch Changes

- [#3252](https://github.com/chakra-ui/zag/pull/3252)
  [`734b5e8`](https://github.com/chakra-ui/zag/commit/734b5e8e43f03402f5c3d0c283a79d4615e4868b) Thanks
  [@github-actions](https://github.com/apps/github-actions)! - Improved performance of state machine hot paths, and
  fixed an equality bug that could leave derived values stale.

  - Cached state chains and tag lookups per machine config, so nested state transitions and `hasTag` no longer rebuild
    the chain on every call.
  - Made `isEqual` cheaper by comparing arrays in place instead of copying them.
  - Fixed issue where a value that lost a key compared equal to its wider previous value. Removing a key from an object
    now correctly invalidates memoized values and restarts `watchEffect` effects that depend on it.
  - Fixed issue where the date input rebuilt its segments on every render when a `translations` object was passed
    inline.

  `isEqual` now compares functions by reference rather than by source text, and only considers an object's own
  properties. Values that relied on the previous behavior (a function recreated inline, or a property inherited from a
  prototype) now compare as unequal.

- [#3304](https://github.com/chakra-ui/zag/pull/3304)
  [`2859ef6`](https://github.com/chakra-ui/zag/commit/2859ef675d0b58fc485ef83f040c5feb6ec216bb) Thanks
  [@segunadebayo](https://github.com/segunadebayo)! - Add `Teardown` and `TeardownReason`. A `Teardown` receives
  `"restart"` when it is about to be set up again, or `"exit"` when it is torn down for good. Plain `VoidFunction`
  cleanups still work.

## 2.0.0-next.1

## 2.0.0-next.0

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
