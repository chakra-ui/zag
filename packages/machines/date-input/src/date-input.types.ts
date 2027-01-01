import type {
  Calendar,
  CalendarDate,
  CalendarDateTime,
  CalendarIdentifier,
  DateFormatter,
  DateValue,
  ZonedDateTime,
} from "@internationalized/date"
import type { Machine, Service } from "@zag-js/core"
import type { DateGranularity, DateMatchers } from "@zag-js/utils/date"
import type { AnimationFrame, Microtask } from "@zag-js/dom-query"
import type { LiveRegion } from "@zag-js/dom-query/live-region"
import type { CommonProperties, DirectionProperty, FieldProperty, PropTypes } from "@zag-js/types"
import type { IncompleteDate } from "./utils/incomplete-date"
import type { EDITABLE_SEGMENTS } from "./utils/segments"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

export interface ValueChangeDetails {
  value: DateValue[]
  valueAsString: string[]
}

export interface PlaceholderChangeDetails extends ValueChangeDetails {
  placeholderValue: DateValue
}

export interface FocusChangeDetails {
  focused: boolean
}

export interface FocusOptions {
  /**
   * The segment to focus, like `"year"`.
   */
  segment?: EditableSegmentType | undefined
  /**
   * The date to focus in range mode: `0` for the start, `1` for the end.
   * @default 0
   */
  index?: number | undefined
}

export interface FormatDateDetails {
  locale: string
  timeZone: string
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export type SelectionMode = "single" | "range"

export type HourCycle = 12 | 24

export type MaxGranularity = "year" | "month" | DateGranularity

export interface IntlTranslations {
  placeholder?: ((locale: string) => Record<EditableSegmentType, string>) | undefined
  /**
   * The accessible label of a segment. Defaults to the locale's name for the field.
   */
  segmentLabel?: ((type: Exclude<SegmentType, "literal">, locale: string) => string) | undefined
}

export interface ElementIds {
  root?: string | undefined
  label?: ((index: number) => string) | undefined
  control?: string | undefined
  segmentGroup?: ((index: number) => string) | undefined
  hiddenInput?: ((index: number) => string) | undefined
}

export interface DateInputProps extends DirectionProperty, CommonProperties, FieldProperty {
  /**
   * The locale (BCP 47 language tag) to use when formatting the date.
   * @default "en-US"
   */
  locale?: string | undefined
  /**
   * A function that creates a calendar object for a given calendar identifier.
   * Use this to support non-Gregorian calendars (e.g., Persian, Islamic, Buddhist).
   *
   * @example
   * import { createCalendar } from "@internationalized/date"
   * { locale: "fa-IR", createCalendar }
   */
  createCalendar?: ((identifier: CalendarIdentifier) => Calendar) | undefined
  /**
   * The localized messages to use.
   */
  translations?: IntlTranslations | undefined
  /**
   * The ids of the elements in the date input. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The `name` attribute of the input element.
   */
  name?: string | undefined
  /**
   * The `form` attribute of the hidden input element.
   */
  form?: string | undefined
  /**
   * The time zone `valueAsDate` uses, and the one that says what day today is when a
   * segment is first stepped. Defaults to the browser's.
   */
  timeZone?: string | undefined
  /**
   * Whether the date input is disabled.
   */
  disabled?: boolean | undefined
  /**
   * Whether the date input is read-only.
   */
  readOnly?: boolean | undefined
  /**
   * Whether the date input is required
   */
  required?: boolean | undefined
  /**
   * Whether the date input is invalid
   */
  invalid?: boolean | undefined
  /**
   * The dates that can't be entered: a date, a `{ start, end }` span, `{ weekday: [0, 6] }`
   * (0 is Sunday), a function, or a list of these. A matching date marks the input invalid.
   */
  unavailable?: DateMatchers | undefined
  /**
   * The minimum date that can be selected.
   */
  min?: DateValue | undefined
  /**
   * The maximum date that can be selected.
   */
  max?: DateValue | undefined
  /**
   * The controlled selected date(s).
   */
  value?: DateValue[] | undefined
  /**
   * The initial selected date(s) when rendered.
   * Use when you don't need to control the selected date(s).
   */
  defaultValue?: DateValue[] | undefined
  /**
   * The controlled placeholder date.
   */
  placeholderValue?: DateValue | undefined
  /**
   * The initial placeholder date when rendered.
   */
  defaultPlaceholderValue?: DateValue | undefined
  /**
   * Function called when the value changes.
   */
  onValueChange?: ((details: ValueChangeDetails) => void) | undefined
  /**
   * A function called when the placeholder value changes.
   */
  onPlaceholderChange?: ((details: PlaceholderChangeDetails) => void) | undefined
  /**
   * A function called when the date input gains or loses focus.
   */
  onFocusChange?: ((details: FocusChangeDetails) => void) | undefined
  /**
   * The selection mode of the date input.
   * - `single` - only one date can be entered
   * - `range` - a range of dates can be entered (start and end)
   *
   * @default "single"
   */
  selectionMode?: SelectionMode | undefined
  /**
   * Whether to use 12-hour or 24-hour time format.
   * By default, this is determined by the locale.
   */
  hourCycle?: HourCycle | undefined
  /**
   * Whether to hide the time zone segment when the value is a `ZonedDateTime`.
   * Has no effect for values without a time zone.
   * @default false
   */
  hideTimeZone?: boolean | undefined
  /**
   * Determines the smallest unit that is displayed in the date input.
   * @default "day"
   */
  granularity?: DateGranularity | undefined
  /**
   * Determines the largest unit that is displayed in the date input.
   * To create a time-only input, set this to `"hour"` and set `granularity`
   * to `"hour"`, `"minute"`, or `"second"`.
   * @default "year"
   */
  maxGranularity?: MaxGranularity | undefined
  /**
   * Whether to always show leading zeros in month, day, and hour fields.
   * When false, formatting follows the locale default (e.g. "1" instead of "01").
   * @default false
   */
  shouldForceLeadingZeros?: boolean | undefined
  /**
   * The date formatter to use.
   */
  formatter?: DateFormatter | undefined
  /**
   * The computed segments map for the formatter.
   */
  allSegments?: Segments | undefined
  /**
   * The format function for converting a DateValue to a string.
   */
  format?: ((date: DateValue, details: FormatDateDetails) => string) | undefined
}

type PropsWithDefault =
  | "selectionMode"
  | "locale"
  | "timeZone"
  | "granularity"
  | "maxGranularity"
  | "shouldForceLeadingZeros"
  | "formatter"
  | "allSegments"
  | "format"

interface PrivateContext {
  /**
   * Whether a parent fieldset is disabled.
   */
  fieldsetDisabled: boolean
  /**
   * The index of the currently active date (for range mode).
   */
  activeIndex: number
  /**
   * The index of the currently active segment.
   */
  activeSegmentIndex: number
  /**
   * The type of the active segment.
   */
  activeSegmentType: SegmentType | null
  /**
   * The selected date(s).
   */
  value: DateValue[]
  /**
   * The placeholder date.
   */
  placeholderValue: DateValue
  /**
   * Per-group editing state. Each IncompleteDate tracks which segments have been
   * filled in by the user (non-null = entered, null = placeholder). Replaces the
   * previous editingValue + validSegments pair.
   */
  displayValues: IncompleteDate[]
  /**
   * Accumulated keys entered in the focused segment.
   */
  enteredKeys: string
}

type ComputedContext = Readonly<{
  /**
   * Whether the date input is interactive.
   */
  isInteractive: boolean
  /**
   * The number of date groups (1 for single, 2 for range).
   */
  groupCount: number
  /**
   * The value text to display.
   */
  valueAsString: string[]
  /**
   * A list of segments for the selected date(s).
   */
  segments: DateSegment[][]
}>

type Refs = {
  announcer: LiveRegion | null
  /** Segment to announce (for SEGMENT.INPUT with auto-advance). Set before advance, used after. */
  segmentToAnnounce: { index: number; type: SegmentType } | null
  focusSegmentFrame: AnimationFrame
  /** The value the segments were last updated from */
  syncedValue: DateValue[]
  syncFrame: AnimationFrame
  submitMicrotask: Microtask
  eraBeforeTyping: string | null
  /** The composed text already sent, since browsers and React can report it more than once */
  composedText: string
}

export interface DateInputSchema {
  state: "idle" | "focused"
  props: DateInputProps
  defaultPropKey: PropsWithDefault
  context: PrivateContext
  computed: ComputedContext
  refs: Refs
  guard: string
  action: string
  effect: string
}

export type DateInputService = Service<DateInputSchema>

export type DateInputMachine = Machine<DateInputSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export type SegmentType =
  | "era"
  | "year"
  | "month"
  | "day"
  | "hour"
  | "minute"
  | "second"
  | "dayPeriod"
  | "literal"
  | "timeZoneName"

export type Segments = {
  -readonly [K in keyof typeof EDITABLE_SEGMENTS]?: boolean | undefined
}

export type EditableSegmentType = {
  [K in keyof typeof EDITABLE_SEGMENTS]: (typeof EDITABLE_SEGMENTS)[K] extends true ? K : never
}[keyof typeof EDITABLE_SEGMENTS]

export interface DateSegment {
  /**
   * The type of segment.
   */
  type: SegmentType
  /**
   * The formatted text for the segment.
   */
  text: string
  /**
   * The numeric value for the segment, if applicable.
   */
  value?: number | undefined
  /**
   * The minimum numeric value for the segment, if applicable.
   */
  minValue?: number | undefined
  /**
   * The maximum numeric value for the segment, if applicable.
   */
  maxValue?: number | undefined
  /**
   * Whether the value is a placeholder.
   */
  isPlaceholder: boolean
  /**
   * A placeholder string for the segment.
   */
  placeholder: string
  /**
   * Whether the segment is editable.
   */
  isEditable: boolean
}

export interface SegmentGroupProps {
  index?: number | undefined
}

export interface SegmentsProps {
  index?: number | undefined
}

export interface SegmentProps {
  segment: DateSegment
  index?: number | undefined
}

export interface SegmentState {
  /**
   * Whether the segment can be edited.
   */
  editable: boolean
  /**
   * Whether the segment is focused.
   */
  focused: boolean
  /**
   * Whether the segment is read-only, either because the input is or because the segment can't be edited.
   */
  readOnly: boolean
}

export interface LabelProps {
  index?: number | undefined
}

export interface RootState {
  /**
   * Whether the date input is disabled.
   */
  disabled: boolean
  /**
   * Whether the date input is read-only.
   */
  readOnly: boolean
  /**
   * Whether the date input is invalid.
   */
  invalid: boolean
  /**
   * Whether the date input is focused.
   */
  focused: boolean
}

export interface SegmentGroupState extends RootState {
  /**
   * Whether this segment group is focused. In a range input, only the active group is.
   */
  focused: boolean
}

export interface HiddenInputProps {
  index?: number | undefined
  name?: string | undefined
}

export interface DateInputApi<T extends PropTypes = PropTypes> {
  /**
   * Whether the date input is focused
   */
  focused: boolean
  /**
   * Whether the date input is disabled
   */
  disabled: boolean
  /**
   * Whether the date input is invalid
   */
  invalid: boolean
  /**
   * The selected date(s).
   */
  value: DateValue[]
  /**
   * The selected date(s) as Date objects.
   */
  valueAsDate: Date[]
  /**
   * The selected date(s) as strings.
   */
  valueAsString: string[]
  /**
   * The placeholder date.
   */
  placeholderValue: DateValue
  /**
   * Per-group editing state. Each IncompleteDate tracks which segments have been
   * filled in by the user (non-null = entered, null = placeholder).
   */
  displayValues: IncompleteDate[]
  /**
   * Focuses a segment, or the first one when none is given.
   */
  focus: (options?: FocusOptions | undefined) => void
  /**
   * Sets the selected date(s) to the given values.
   */
  setValue: (values: DateValue[]) => void
  /**
   * Clears the selected date(s).
   */
  clearValue: VoidFunction
  /**
   * Returns the segments for the given index.
   */
  getSegments: (props?: SegmentsProps | undefined) => DateSegment[]
  /**
   * Returns the state details for a given segment.
   */
  getSegmentState: (props: SegmentProps) => SegmentState

  /**
   * Returns the state of the root.
   */
  getRootState: () => RootState
  getRootProps: () => T["element"]
  getLabelProps: (props?: LabelProps) => T["label"]
  getControlProps: () => T["element"]
  /**
   * Returns the state of a given segment group.
   */
  getSegmentGroupState: (props?: SegmentGroupProps | undefined) => SegmentGroupState
  getSegmentGroupProps: (props?: SegmentGroupProps | undefined) => T["element"]
  getSegmentProps: (props: SegmentProps) => T["element"]
  getHiddenInputProps: (props?: HiddenInputProps | undefined) => T["input"]
}

/* -----------------------------------------------------------------------------
 * Re-exported types
 * -----------------------------------------------------------------------------*/

export type { Calendar, CalendarDate, CalendarDateTime, CalendarIdentifier, DateFormatter, DateValue, ZonedDateTime }
