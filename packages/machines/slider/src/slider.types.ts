import type { EventObject, Machine, Service } from "@zag-js/core"
import type { AnimationFrame } from "@zag-js/dom-query"
import type { CommonProperties, DirectionProperty, FieldProperty, PropTypes } from "@zag-js/types"
import type { NumberScale } from "@zag-js/utils/number"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

export type ThumbCollisionBehavior = "none" | "push" | "swap"

export type ThumbAlignment = "contain" | "center"

export type SliderOrigin = "start" | "center" | "end" | number

/**
 * What changed the slider value:
 * - `track-click`: the pointer was pressed on the track and the thumb jumped there
 * - `drag`: a thumb was dragged
 * - `keyboard`: an arrow, Page Up/Down, Home or End key was pressed
 * - `script`: `setValue`, `setThumbValue`, `setThumbPercent`, `increment` or `decrement` was called
 */
export type ValueChangeReason = "track-click" | "drag" | "keyboard" | "script"

export interface ValueChangeDetails {
  value: number[]
  /**
   * What changed the value
   */
  reason?: ValueChangeReason | undefined
}

export interface FocusChangeDetails {
  focusedIndex: number
  value: number[]
}

export interface ValueTextDetails {
  value: number
  index: number
}

export interface ThumbLabelDetails {
  index: number
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface ElementIds {
  root?: string | undefined
  thumb?: ((index: number) => string) | undefined
  hiddenInput?: ((index: number) => string) | undefined
  control?: string | undefined
  track?: string | undefined
  range?: string | undefined
  label?: string | undefined
  valueText?: string | undefined
  marker?: ((index: number) => string) | undefined
}

export interface SliderProps extends DirectionProperty, CommonProperties, FieldProperty {
  /**
   * The ids of the elements in the slider. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The name associated with each slider thumb (when used in a form)
   */
  name?: string | undefined
  /**
   * The associate form of the underlying input element.
   */
  form?: string | undefined
  /**
   * The controlled value of the slider
   */
  value?: number[] | undefined
  /**
   * The initial value of the slider when rendered.
   * Use when you don't need to control the value of the slider.
   */
  defaultValue?: number[] | undefined
  /**
   * Whether the slider is disabled
   */
  disabled?: boolean | undefined
  /**
   * Whether the slider is read-only
   */
  readOnly?: boolean | undefined
  /**
   * Whether the slider is invalid
   */
  invalid?: boolean | undefined
  /**
   * Function invoked when the value of the slider changes
   */
  onValueChange?: ((details: ValueChangeDetails) => void) | undefined
  /**
   * Function invoked when the slider value change is done
   */
  onValueChangeEnd?: ((details: ValueChangeDetails) => void) | undefined
  /**
   * Function invoked when the slider's focused index changes
   */
  onFocusChange?: ((details: FocusChangeDetails) => void) | undefined
  /**
   * Function that returns a human readable value for the slider thumb
   */
  getAriaValueText?: ((details: ValueTextDetails) => string) | undefined
  /**
   * Function that returns the accessible name of each thumb, e.g. "Minimum price"
   */
  getAriaLabel?: ((details: ThumbLabelDetails) => string) | undefined
  /**
   * Function that returns the `id` of the element that labels each thumb.
   * Defaults to the label part when no `getAriaLabel` is provided.
   */
  getAriaLabelledBy?: ((details: ThumbLabelDetails) => string) | undefined
  /**
   * The minimum value of the slider
   * @default 0
   */
  min?: number | undefined
  /**
   * The maximum value of the slider
   * @default 100
   */
  max?: number | undefined
  /**
   * The step value of the slider
   * @default 1
   */
  step?: number | undefined
  /**
   * The step value of the slider when the `Shift` key is held, or the
   * `PageUp`/`PageDown` keys are used.
   * @default 10 * step
   */
  largeStep?: number | undefined
  /**
   * How values spread along the track. `"log"` gives each ratio the same length (for volume, frequency or zoom,
   * with a positive `min`); pass `to` and `from` for your own curve. On a non-linear scale, arrow keys move 1% of
   * the track and `PageUp`/`PageDown` 10%.
   * @default "linear"
   */
  scale?: NumberScale | undefined
  /**
   * The minimum permitted steps between multiple thumbs.
   *
   * `minStepsBetweenThumbs` * `step` should reflect the gap between the thumbs.
   *
   * - `step: 1` and `minStepsBetweenThumbs: 10` => gap is `10`
   * - `step: 10` and `minStepsBetweenThumbs: 2` => gap is `20`
   *
   * @default 0
   */
  minStepsBetweenThumbs?: number | undefined
  /**
   * The orientation of the slider
   * @default "horizontal"
   */
  orientation?: "vertical" | "horizontal" | undefined
  /**
   * The origin of the slider range. The track is filled from the origin to the thumb.
   * - `"start"` / `"end"`: fill from `min` / `max`
   * - `"center"`: fill from the midpoint of `min`/`max`
   * - a `number`: fill from that value instead, for when the neutral point isn't the midpoint
   *
   * @default "start"
   */
  origin?: SliderOrigin | undefined
  /**
   * The alignment of the slider thumb relative to the track
   * - `center`: the thumb will extend beyond the bounds of the slider track.
   * - `contain`: the thumb will be contained within the bounds of the track.
   *
   * @default "contain"
   */
  thumbAlignment?: "contain" | "center" | undefined
  /**
   * The slider thumbs dimensions. A number sets both the width and height.
   */
  thumbSize?: number | { width: number; height: number } | undefined
  /**
   * Controls how thumbs behave when they collide during pointer interactions.
   * - `none` (default): Thumbs cannot move past each other; excess movement is ignored.
   * - `push`: Thumbs push each other without restoring their previous positions when dragged back.
   * - `swap`: Thumbs swap places when dragged past each other.
   *
   * @default "none"
   */
  thumbCollisionBehavior?: "none" | "push" | "swap" | undefined
}

type PropsWithDefault =
  | "dir"
  | "min"
  | "max"
  | "step"
  | "largeStep"
  | "orientation"
  | "defaultValue"
  | "origin"
  | "scale"
  | "thumbAlignment"
  | "minStepsBetweenThumbs"
  | "thumbCollisionBehavior"

type Computed = Readonly<{
  /**
   * @computed
   * Whether the slider thumb has been measured
   */
  hasMeasuredThumbSize: boolean
  /**
   * @computed
   * Whether the slider is interactive
   */
  isInteractive: boolean
  /**
   * @computed
   * Whether the slider is vertical
   */
  isVertical: boolean
  /**
   * @computed
   * Whether the slider is horizontal
   */
  isHorizontal: boolean
  /**
   * @computed
   * Whether the slider is in RTL mode
   */
  isRtl: boolean
  /**
   * @computed
   * The percentage of the slider value relative to the slider min/max
   */
  valuePercent: number[]
  /**
   * @computed
   * Whether the slider is disabled
   */
  isDisabled: boolean
}>

interface Context {
  /**
   * The active index of the range slider. This represents
   * the currently dragged/focused thumb.
   */
  focusedIndex: number
  /**
   * @internal
   * Whether the slider fieldset is disabled
   */
  fieldsetDisabled: boolean
  /**
   * The value of the range slider
   */
  value: number[]
  /**
   * The size of the slider thumbs
   */
  thumbSize: Size | null
}

export interface SliderSchema {
  state: "idle" | "dragging" | "focus"
  props: SliderProps
  defaultPropKey: PropsWithDefault
  context: Context
  refs: {
    /**
     * The offset from the thumb center when pointer down occurs.
     * Used to maintain constant offset during drag.
     */
    thumbDragOffset: { x: number; y: number } | null
    /**
     * The values before the current drag, key press or programmatic change.
     * Used to skip `onValueChangeEnd` when nothing changed, and for the swap direction.
     */
    startValue: number[] | null
    /**
     * The last values asked for since then, reported by `onValueChangeEnd`.
     * A controlled parent may not have applied them.
     */
    nextValue: number[] | null
    /**
     * The reason of the last pointer-driven change, reported by `onValueChangeEnd`.
     */
    pointerReason: ValueChangeReason | undefined
    focusFrame: AnimationFrame
  }
  computed: Computed
  event: EventObject
  action: string
  effect: string
  guard: string
}

export type SliderService = Service<SliderSchema>

export type SliderMachine = Machine<SliderSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

interface Size {
  width: number
  height: number
}

export interface MarkerProps {
  value: number
}

export interface MarkerState {
  /**
   * The value of the marker
   */
  value: number
  /**
   * Whether the marker is disabled
   */
  disabled: boolean
  /**
   * The state of the marker relative to the slider value
   */
  state: "under-value" | "over-value" | "at-value"
  /**
   * Whether the marker is within the filled range, accounting for `origin`
   */
  inRange: boolean
}

export interface ThumbProps {
  index: number
  name?: string | undefined
  disabled?: boolean | undefined
}

export interface ThumbState {
  /**
   * The index of the thumb
   */
  index: number
  /**
   * The value of the thumb
   */
  value: number
  /**
   * Whether the thumb is disabled
   */
  disabled: boolean
  /**
   * Whether the thumb is focused
   */
  focused: boolean
  /**
   * Whether the thumb is being dragged
   */
  dragging: boolean
}

export interface DraggingIndicatorProps {
  index: number
}

export interface RootState {
  /**
   * Whether the slider is disabled
   */
  disabled: boolean
  /**
   * Whether the slider is read-only
   */
  readOnly: boolean
  /**
   * Whether the slider is invalid
   */
  invalid: boolean
  /**
   * Whether the slider is being dragged
   */
  dragging: boolean
  /**
   * Whether the slider is focused
   */
  focused: boolean
  /**
   * The orientation of the slider
   */
  orientation: "vertical" | "horizontal"
}

export interface SliderApi<T extends PropTypes = PropTypes> {
  /**
   * The value of the slider.
   */
  value: number[]
  /**
   * Whether the slider is being dragged.
   */
  dragging: boolean
  /**
   * Whether the slider is focused.
   */
  focused: boolean
  /**
   * Function to set the value of the slider.
   */
  setValue: (value: number[]) => void
  /**
   * Returns the value of the thumb at the given index.
   */
  getThumbValue: (index: number) => number
  /**
   * Sets the value of the thumb at the given index.
   */
  setThumbValue: (index: number, value: number) => void
  /**
   * Returns the percent of the thumb at the given index.
   */
  getValuePercent: (value: number) => number
  /**
   * Returns the value of the thumb at the given percent.
   */
  getPercentValue: (percent: number) => number
  /**
   * Returns the percent of the thumb at the given index.
   */
  getThumbPercent: (index: number) => number
  /**
   * Sets the percent of the thumb at the given index.
   */
  setThumbPercent: (index: number, percent: number) => void
  /**
   * Returns the min value of the thumb at the given index.
   */
  getThumbMin: (index: number) => number
  /**
   * Returns the max value of the thumb at the given index.
   */
  getThumbMax: (index: number) => number
  /**
   * Function to increment the value of the slider at the given index.
   */
  increment: (index: number) => void
  /**
   * Function to decrement the value of the slider at the given index.
   */
  decrement: (index: number) => void
  /**
   * Function to focus the slider. This focuses the first thumb.
   */
  focus: VoidFunction

  /**
   * Returns the state of the slider
   */
  getRootState: () => RootState
  getLabelProps: () => T["label"]
  getRootProps: () => T["element"]
  getValueTextProps: () => T["element"]
  getTrackProps: () => T["element"]
  /**
   * Returns the state of a specific thumb
   */
  getThumbState: (props: ThumbProps) => ThumbState
  getThumbProps: (props: ThumbProps) => T["element"]
  getHiddenInputProps: (props: ThumbProps) => T["input"]
  getRangeProps: () => T["element"]
  getControlProps: () => T["element"]
  getMarkerGroupProps: () => T["element"]
  /**
   * Returns the state of a specific marker
   */
  getMarkerState: (props: MarkerProps) => MarkerState
  getMarkerProps: (props: MarkerProps) => T["element"]
  getDraggingIndicatorProps: (props: DraggingIndicatorProps) => T["element"]
}
