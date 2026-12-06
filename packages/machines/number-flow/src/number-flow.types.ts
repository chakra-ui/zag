import type { EventObject, Machine, Service } from "@zag-js/core"
import type { AnimationFrame, Timeout } from "@zag-js/dom-query"
import type { CommonProperties, LocaleProperties, PropTypes } from "@zag-js/types"
import type { DigitCell, DigitSegment, RenderResult, Segment, SpinMode, SymbolSegment } from "./utils/segments"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

export interface SpinDetails {
  /** The decimal places of the digits that spun, e.g. `0` for the ones digit. */
  places: number[]
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export type ElementIds = Partial<{
  root: string
  valueText: string
}>

export interface TimingOptions {
  /** A CSS `<time>`, e.g. `"900ms"`. */
  duration?: string | undefined
  /** A CSS `<easing-function>`, e.g. `"cubic-bezier(0.4, 0, 0.2, 1)"`. */
  easing?: string | undefined
}

export interface SpinTimingOptions extends TimingOptions {
  /** A CSS `<time>` added to each digit's start, from left to right, e.g. `"40ms"`. */
  stagger?: string | undefined
}

export type AriaLive = "off" | "polite" | "assertive"

export interface NumberFlowProps extends LocaleProperties, CommonProperties {
  /**
   * The ids of the elements. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The number to show. Pass a new one to roll to it.
   * @default 0
   */
  value?: number | undefined
  /**
   * The `Intl.NumberFormat` options.
   */
  formatOptions?: Intl.NumberFormatOptions | undefined
  /**
   * Text before the number. It doesn't spin.
   */
  prefix?: string | undefined
  /**
   * Text after the number. It doesn't spin.
   */
  suffix?: string | undefined
  /**
   * How each digit travels to its new value.
   * - `auto`: every digit rolls the way the value moved
   * - `shorter`: each digit takes its own shortest path
   * - `increasing` / `decreasing`: every digit always rolls up or down, like a countdown clock
   * - `continuous`: digits spin through every value in between
   * @default "auto"
   */
  spinMode?: SpinMode | undefined
  /**
   * The timing of the digit spin. `stagger` delays each digit after the one to its left.
   * Unset fields keep the default spring easing.
   * @default { duration: "900ms", stagger: "0ms" }
   */
  spinTiming?: SpinTimingOptions | undefined
  /**
   * The timing of the width change when digits are added or removed.
   * Unset fields keep the default spring easing.
   * @default { duration: "900ms" }
   */
  transformTiming?: TimingOptions | undefined
  /**
   * How screen readers announce the new value once it settles.
   * @default "off"
   */
  "aria-live"?: AriaLive | undefined
  /**
   * Called when the digits start spinning to a new value.
   */
  onSpinStart?: ((details: SpinDetails) => void) | undefined
  /**
   * Called when every digit has settled.
   */
  onSpinEnd?: ((details: SpinDetails) => void) | undefined
}

type PropsWithDefault = "value" | "locale" | "spinMode" | "spinTiming" | "transformTiming" | "aria-live"

interface PrivateContext {
  /** Changes only when segments enter or exit. */
  structuralKey: string
  /** Updated when the spin ends. */
  announcedValueText: string
  /** Includes segments still exiting. */
  segments: Segment[]
}

interface ComputedContext {
  result: RenderResult
}

// zag-ignore-export
export interface NumberFlowRefs {
  /** place -> counter */
  counters: Map<number, number>
  /** place -> track element */
  trackEls: Map<number, HTMLElement>
  previousValue: number
  /** Places moved since the spin began */
  spinningPlaces: number[]
  /** Places still transitioning; the spin ends when empty */
  pendingPlaces: Set<number>
  reducedMotion: boolean
  trend: "up" | "down" | "none"
  presenceFrame: AnimationFrame
  presenceTimer: Timeout
  writeFrame: AnimationFrame
  enterFrame: AnimationFrame
}

export interface NumberFlowSchema {
  props: NumberFlowProps
  defaultPropKey: PropsWithDefault
  context: PrivateContext
  computed: ComputedContext
  refs: NumberFlowRefs
  state: "idle" | "spinning"
  action:
    | "initialize"
    | "cacheTrackEls"
    | "startSpin"
    | "snapToValue"
    | "endSpin"
    | "enterSegments"
    | "removeExitedSegments"
    | "cancelScheduledWrites"
    | "cancelPresenceTimers"
  effect: "trackReducedMotionPreference" | "trackExitTransitions" | "trackSpinEnd"
  guard: "shouldReduceMotion"
  event: EventObject
}

export type NumberFlowService = Service<NumberFlowSchema>

export type NumberFlowMachine = Machine<NumberFlowSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface SymbolProps {
  segment: SymbolSegment
}

export interface DigitProps {
  segment: DigitSegment
}

export interface DigitTrackProps {
  segment: DigitSegment
}

export interface DigitCellProps {
  segment: DigitSegment
  cell: DigitCell
}

export interface RootState {
  /**
   * Whether the digits are spinning
   */
  spinning: boolean
  /**
   * The direction of the most recent value change
   */
  trend: "up" | "down" | "none"
  /**
   * Whether the user prefers reduced motion
   */
  reducedMotion: boolean
}

export interface NumberFlowApi<T extends PropTypes = PropTypes> {
  /**
   * The current value.
   */
  value: number
  /**
   * The formatted value as plain text, including prefix and suffix.
   */
  valueText: string
  /**
   * The text to render inside `getValueTextProps()`. Updates when the spin ends.
   */
  announcedValueText: string
  /**
   * The formatted value as digits and symbols, in order.
   */
  segments: Segment[]
  /**
   * The cells to render inside every digit track.
   */
  digitCells: readonly DigitCell[]
  /**
   * Whether the digits are spinning.
   */
  spinning: boolean

  /**
   * Returns the state of the root
   */
  getRootState: () => RootState
  getRootProps: () => T["element"]
  getValueTextProps: () => T["element"]
  getSymbolProps: (props: SymbolProps) => T["element"]
  getDigitProps: (props: DigitProps) => T["element"]
  getDigitTrackProps: (props: DigitTrackProps) => T["element"]
  getDigitCellProps: (props: DigitCellProps) => T["element"]
}
