import type { CommonProperties, DirectionProperty, FieldProperty, PropTypes } from "@zag-js/types"
import type { EventObject, Machine, Service } from "@zag-js/core"
import type { AnimationFrame } from "@zag-js/dom-query"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

/**
 * What changed the angle slider value:
 * - `track-click`: the pointer was pressed on the control and the thumb jumped there
 * - `drag`: the thumb was dragged
 * - `keyboard`: an arrow, Page Up/Down, Home or End key was pressed
 * - `script`: `setValue` was called
 * - `form-reset`: the parent form was reset
 */
export type ValueChangeReason = "track-click" | "drag" | "keyboard" | "script" | "form-reset"

export interface ValueChangeDetails {
  value: number
  valueAsDegree: string
  reason?: ValueChangeReason | undefined
}

export interface ValueTextDetails {
  value: number
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export interface ElementIds {
  root?: string | undefined
  thumb?: string | undefined
  hiddenInput?: string | undefined
  control?: string | undefined
  valueText?: string | undefined
  label?: string | undefined
}

export interface AngleSliderProps extends DirectionProperty, CommonProperties, FieldProperty {
  /**
   * The ids of the elements in the machine.
   * Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The step value for the slider.
   * @default 1
   */
  step?: number | undefined
  /**
   * The value of the slider.
   */
  value?: number | undefined
  /**
   * The initial value of the slider.
   * Use when you don't need to control the value of the slider.
   * @default 0
   */
  defaultValue?: number | undefined
  /**
   * The callback function for when the value changes.
   */
  onValueChange?: ((details: ValueChangeDetails) => void) | undefined
  /**
   * The callback function for when the value changes ends.
   */
  onValueChangeEnd?: ((details: ValueChangeDetails) => void) | undefined
  /**
   * Function that returns a human readable value for the thumb, e.g. "45°, North-east".
   * Defaults to the angle in degrees, like "45°".
   */
  getAriaValueText?: ((details: ValueTextDetails) => string) | undefined
  /**
   * Whether the slider is disabled.
   */
  disabled?: boolean | undefined
  /**
   * Whether the slider is read-only.
   */
  readOnly?: boolean | undefined
  /**
   * Whether the slider is invalid.
   */
  invalid?: boolean | undefined
  /**
   * The name of the slider. Useful for form submission.
   */
  name?: string | undefined
  /**
   * The accessible label for the slider thumb.
   */
  "aria-label"?: string | undefined
  /**
   * The id of the element that labels the slider thumb.
   */
  "aria-labelledby"?: string | undefined
}

type PropsWithDefault = "step" | "defaultValue"

export interface AngleSliderSchema {
  state: "idle" | "focused" | "dragging"
  props: AngleSliderProps
  defaultPropKey: PropsWithDefault
  computed: {
    /** Disabled by the prop or by a disabled fieldset around the slider */
    disabled: boolean
    interactive: boolean
    valueAsDegree: string
  }
  context: {
    value: number
    fieldsetDisabled: boolean
  }
  refs: {
    thumbDragOffset: number | null
    /** How the current pointer interaction changed the value, for `onValueChangeEnd` */
    pointerReason: ValueChangeReason | undefined
    /** The last value asked for, since a controlled `value` only updates after a render */
    nextValue: number | null
    focusFrame: AnimationFrame
  }
  action: string
  event: EventObject
  effect: string
  guard: string
}

export type AngleSliderService = Service<AngleSliderSchema>

export type AngleSliderMachine = Machine<AngleSliderSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface MarkerProps {
  /**
   * The value of the marker
   */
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
   * Whether the angle slider is invalid
   */
  invalid: boolean
  /**
   * The state of the marker relative to the slider value
   */
  state: "under-value" | "over-value" | "at-value"
}

export interface RootState {
  /**
   * Whether the angle slider is disabled
   */
  disabled: boolean
  /**
   * Whether the angle slider is invalid
   */
  invalid: boolean
  /**
   * Whether the angle slider is read-only
   */
  readOnly: boolean
}

export interface AngleSliderApi<T extends PropTypes = PropTypes> {
  /**
   * The current value of the angle slider
   */
  value: number
  /**
   * The current value as a degree string
   */
  valueAsDegree: string
  /**
   * Sets the value of the angle slider
   */
  setValue: (value: number) => void
  /**
   * Whether the slider is being dragged.
   */
  dragging: boolean

  /**
   * Returns the state of the angle slider
   */
  getRootState: () => RootState
  getRootProps: () => T["element"]
  getLabelProps: () => T["label"]
  getHiddenInputProps: () => T["input"]
  getControlProps: () => T["element"]
  getThumbProps: () => T["element"]
  getValueTextProps: () => T["element"]
  getMarkerGroupProps: () => T["element"]
  /**
   * Returns the state of a specific marker
   */
  getMarkerState: (props: MarkerProps) => MarkerState
  getMarkerProps: (props: MarkerProps) => T["element"]
}
