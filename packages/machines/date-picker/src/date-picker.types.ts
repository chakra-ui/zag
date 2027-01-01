import type {
  Calendar,
  CalendarDate,
  CalendarDateTime,
  CalendarIdentifier,
  DateDuration,
  DateFormatter,
  ZonedDateTime,
} from "@internationalized/date"
import type { EventObject, Machine, Service } from "@zag-js/core"
import type { DateMatchers, DateRangePreset, DateValue } from "@zag-js/utils/date"
import type { LayerSnapshot, PersistentElementOptions } from "@zag-js/dom-query/dismissable"
import type { AnimationFrame } from "@zag-js/dom-query"
import type { LiveRegion } from "@zag-js/dom-query/live-region"
import type { Placement, PlacementAlign, PlacementSide, PositioningOptions } from "@zag-js/popper"
import type { CommonProperties, DirectionProperty, FieldProperty, PropTypes } from "@zag-js/types"

/* -----------------------------------------------------------------------------
 * Callback details
 * -----------------------------------------------------------------------------*/

export type DateView = "day" | "month" | "year"

/**
 * What changed the date picker value:
 * - `item-select`: a date cell or preset was chosen by pointer or Enter
 * - `input-change`: the input was emptied
 * - `enter-key`: Enter in the input selected the typed date
 * - `input-blur`: leaving the input selected the typed date
 * - `arrow-key`: Alt + ArrowDown in the input selected the typed date and opened the calendar
 * - `clear-trigger`: the clear trigger was pressed
 * - `script`: `setValue`, `selectToday`, `setTime` or `clearValue` was called
 * - `form-reset`: the parent form was reset
 */
export type ValueChangeReason =
  | "item-select"
  | "input-change"
  | "enter-key"
  | "input-blur"
  | "arrow-key"
  | "clear-trigger"
  | "script"
  | "form-reset"

export interface ValueChangeDetails {
  value: DateValue[]
  valueAsString: string[]
  view: DateView
  reason?: ValueChangeReason | undefined
}

/**
 * Why a typed date can't be selected:
 * - `bad-input`: the text isn't a date
 * - `range-underflow`: the date is before `min`
 * - `range-overflow`: the date is after `max`
 * - `unavailable`: `unavailable` refuses the date, or the range it would make
 */
export type ValueInvalidReason = "bad-input" | "range-underflow" | "range-overflow" | "unavailable"

export interface ValueInvalidDetails {
  /** The index of the input */
  index: number
  /** The text as typed */
  text: string
  reason: ValueInvalidReason
}

export interface FocusChangeDetails extends Omit<ValueChangeDetails, "reason"> {
  focusedValue: DateValue
  view: DateView
}

export interface ViewChangeDetails {
  view: DateView
}

export interface VisibleRangeChangeDetails {
  view: DateView
  visibleRange: { start: DateValue; end: DateValue }
}

/**
 * What opened or closed the date picker:
 * - `trigger-click`: the trigger was pressed
 * - `input-click`: the input was clicked (with `openOnClick`)
 * - `arrow-key`: Alt + ArrowDown was pressed in the input
 * - `item-select`: a date or preset was selected
 * - `escape-key`: Escape was pressed
 * - `interact-outside`: the pointer was pressed outside
 * - `focus-outside`: focus moved outside
 * - `script`: `setOpen` was called
 * - `agent`: an agent changed it on the user's behalf
 */
export type OpenChangeReason =
  | "trigger-click"
  | "input-click"
  | "arrow-key"
  | "item-select"
  | "escape-key"
  | "close-watcher"
  | "interact-outside"
  | "focus-outside"
  | "parent-close"
  | "script"
  | "agent"

export interface OpenChangeDetails {
  open: boolean
  value: DateValue[]
  /**
   * What opened or closed the date picker
   */
  reason?: OpenChangeReason | undefined
}

export interface Time {
  hour?: number | undefined
  minute?: number | undefined
  second?: number | undefined
  millisecond?: number | undefined
}

export interface LocaleDetails {
  locale: string
  timeZone: string
}

/* -----------------------------------------------------------------------------
 * Machine context
 * -----------------------------------------------------------------------------*/

export type SelectionMode = "single" | "multiple" | "range"

export interface InvalidDateDetails {
  reason: ValueInvalidReason
  /** A date in the input's format */
  example: string
  /** `min` in the input's format */
  min: string
  /** `max` in the input's format */
  max: string
}

export interface IntlTranslations {
  /** The browser's message for a typed date that can't be selected. Shown by `Field` too */
  invalidDate?: ((details: InvalidDateDetails) => string) | undefined
  dayCell?: ((state: DayTableCellState) => string) | undefined
  nextTrigger?: ((view: DateView) => string) | undefined
  monthSelect?: string | undefined
  yearSelect?: string | undefined
  viewTrigger?: ((view: DateView, nextView: DateView | undefined) => string) | undefined
  previousTrigger?: ((view: DateView) => string) | undefined
  presetTrigger?: ((value: string[]) => string) | undefined
  clearTrigger?: string | undefined
  trigger?: ((open: boolean) => string) | undefined
  content?: string | undefined
  placeholder?: ((locale: string) => { year: string; month: string; day: string }) | undefined
  weekColumnHeader?: string | undefined
  weekNumberCell?: ((weekNumber: number) => string) | undefined
}

export interface ElementIds {
  root?: string | undefined
  label?: ((index: number) => string) | undefined
  table?: ((id: string) => string) | undefined
  tableHeader?: ((id: string) => string) | undefined
  tableBody?: ((id: string) => string) | undefined
  tableRow?: ((id: string) => string) | undefined
  content?: string | undefined
  cellTrigger?: ((id: string) => string) | undefined
  previousTrigger?: ((view: DateView) => string) | undefined
  nextTrigger?: ((view: DateView) => string) | undefined
  viewTrigger?: ((view: DateView) => string) | undefined
  clearTrigger?: string | undefined
  control?: string | undefined
  input?: ((index: number) => string) | undefined
  trigger?: string | undefined
  monthSelect?: string | undefined
  yearSelect?: string | undefined
  positioner?: string | undefined
}

export interface DatePickerProps extends DirectionProperty, CommonProperties, FieldProperty, PersistentElementOptions {
  /**
   * The id of the popup this one belongs to, or `null` to keep it top-level. Omitted, it's inferred from the trigger
   * that opened it. Set it when a portal hides the owner, like a framework passing the enclosing popup's id.
   */
  parentId?: string | null | undefined
  /**
   * The locale (BCP 47 language tag) to use when formatting the date.
   * @default "en-US"
   */
  locale?: string | undefined
  /**
   * A function that creates a Calendar object for a given calendar identifier.
   * Enables non-Gregorian calendar support (Persian, Buddhist, Islamic, etc.)
   * without bundling all calendars by default.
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
   * The ids of the elements in the date picker. Useful for composition.
   */
  ids?: ElementIds | undefined
  /**
   * The name the selected date is submitted with, as an ISO date like `2026-12-25`. Needs the hidden input.
   */
  name?: string | undefined
  /**
   * The time zone that says what day today is, and the one `valueAsDate` uses.
   * Defaults to the browser's. Pass the reader's when rendering on the server, so
   * today is marked in the server HTML; otherwise it's marked once mounted.
   */
  timeZone?: string | undefined
  /**
   * Whether the calendar is disabled.
   */
  disabled?: boolean | undefined
  /**
   * Whether the calendar is read-only.
   */
  readOnly?: boolean | undefined
  /**
   * Whether the date picker is required
   */
  required?: boolean | undefined
  /**
   * Whether the date picker is invalid. Defaults to whether the value holds a date
   * that `min`, `max` or `unavailable` refuses.
   */
  invalid?: boolean | undefined
  /**
   * Whether days from the months around the visible one can be selected.
   * @default false
   */
  allowOutsideDaySelection?: boolean | undefined
  /**
   * The minimum date that can be selected.
   */
  min?: DateValue | undefined
  /**
   * The maximum date that can be selected.
   */
  max?: DateValue | undefined
  /**
   * Whether the calendar should close after the date selection is complete.
   * This is ignored when the selection mode is `multiple`.
   * @default true
   */
  closeOnSelect?: boolean | undefined
  /**
   * Whether to open the calendar when the input is clicked.
   * @default false
   */
  openOnClick?: boolean | undefined
  /**
   * The controlled selected date(s).
   */
  value?: DateValue[] | undefined
  /**
   * The initial selected date(s) when rendered.
   * Use when you don't need to control the selected date(s) of the date picker.
   */
  defaultValue?: DateValue[] | undefined
  /**
   * The controlled focused date.
   */
  focusedValue?: DateValue | undefined
  /**
   * The initial focused date when rendered.
   * Use when you don't need to control the focused date of the date picker.
   */
  defaultFocusedValue?: DateValue | undefined
  /**
   * The number of months to display.
   */
  numOfMonths?: number | undefined
  /**
   * The first day of the week.
   *  `0` - Sunday
   *  `1` - Monday
   *  `2` - Tuesday
   *  `3` - Wednesday
   *  `4` - Thursday
   *  `5` - Friday
   *  `6` - Saturday
   */
  startOfWeek?: number | undefined
  /**
   * Whether the calendar should have a fixed number of weeks.
   * This renders the calendar with 6 weeks instead of 5 or 6.
   */
  fixedWeeks?: boolean | undefined
  /**
   * Whether to show the week number column in the day view.
   */
  showWeekNumbers?: boolean | undefined
  /**
   * Function called when the value changes.
   */
  onValueChange?: ((details: ValueChangeDetails) => void) | undefined
  /**
   * Function called when the typed text is committed, by Enter or leaving the input, but can't be selected.
   */
  onValueInvalid?: ((details: ValueInvalidDetails) => void) | undefined
  /**
   * Function called when the focused date changes.
   */
  onFocusChange?: ((details: FocusChangeDetails) => void) | undefined
  /**
   * Function called when the view changes.
   */
  onViewChange?: ((details: ViewChangeDetails) => void) | undefined
  /**
   * Function called when the visible range changes.
   */
  onVisibleRangeChange?: ((details: VisibleRangeChangeDetails) => void) | undefined
  /**
   * Function called when the calendar opens or closes.
   */
  onOpenChange?: ((details: OpenChangeDetails) => void) | undefined
  /**
   * The dates that can't be picked: a date, a `{ start, end }` span, `{ weekday: [0, 6] }`
   * (0 is Sunday), a function, or a list of these.
   */
  unavailable?: DateMatchers | undefined
  /**
   * Whether a range can span unavailable dates. They can never be its start or end.
   * @default false
   */
  allowUnavailableInRange?: boolean | undefined
  /**
   * The selection mode of the calendar.
   * - `single` - only one date can be selected
   * - `multiple` - multiple dates can be selected
   * - `range` - a range of dates can be selected
   *
   * @default "single"
   */
  selectionMode?: SelectionMode | undefined
  /**
   * The maximum number of dates that can be selected.
   * This is only applicable when `selectionMode` is `multiple`.
   */
  maxSelectedDates?: number | undefined
  /**
   * The format of the date to display in the input.
   */
  format?: ((date: DateValue, details: LocaleDetails) => string) | undefined
  /**
   * Function to parse the date from the input back to a DateValue.
   */
  parse?: ((value: string, details: LocaleDetails) => DateValue | undefined) | undefined
  /**
   * The placeholder text to display in the input.
   */
  placeholder?: string | undefined
  /**
   * The view of the calendar
   */
  view?: DateView | undefined
  /**
   * The default view of the calendar
   * @default "day"
   */
  defaultView?: DateView | undefined
  /**
   * The minimum view of the calendar
   * @default "day"
   */
  minView?: DateView | undefined
  /**
   * The maximum view of the calendar
   * @default "year"
   */
  maxView?: DateView | undefined
  /**
   * The user provided options used to position the date picker content
   */
  positioning?: PositioningOptions | undefined
  /**
   * The element to focus when the date picker opens. Set or return `false` to leave focus where it is, or return
   * `null` to focus the focused date's cell.
   */
  initialFocusEl?: false | (() => HTMLElement | null | false) | null | undefined
  /**
   * The element to focus when the date picker closes. Set `false` to leave focus where it is, or return `null` to
   * focus the trigger or input.
   */
  finalFocusEl?: false | (() => HTMLElement | null) | undefined
  /**
   * The controlled open state of the date picker
   */
  open?: boolean | undefined
  /**
   * The initial open state of the date picker when rendered.
   * Use when you don't need to control the open state of the date picker.
   */
  defaultOpen?: boolean | undefined
  /**
   * Whether to render the date picker inline
   */
  inline?: boolean | undefined
  /**
   * Whether the calendar blocks outside pointers and locks scroll while open. The inputs and triggers stay usable.
   * Ignored when `inline` is set.
   * @default false
   */
  modal?: boolean | undefined
}

type PropsWithDefault =
  | "minView"
  | "maxView"
  | "numOfMonths"
  | "defaultView"
  | "selectionMode"
  | "positioning"
  | "locale"
  | "closeOnSelect"
  | "format"
  | "parse"
  | "defaultFocusedValue"
  | "allowOutsideDaySelection"
  | "modal"

interface InputValue {
  index: number
  value: string
}

export interface InputError {
  text: string
  reason: ValueInvalidReason
}

interface PrivateContext {
  /**
   * Whether a parent fieldset is disabled.
   */
  fieldsetDisabled: boolean
  /**
   * The computed layer stack state used for declarative styles and attributes.
   */
  layer: LayerSnapshot | null
  /**
   * The text to sync into the input at `index`
   */
  inputValue: InputValue
  /**
   * The committed text that can't be selected, by input index
   */
  inputErrors: Array<InputError | undefined>
  /**
   * The start date of the current visible duration.
   */
  startValue: DateValue
  /**
   * Whether the calendar has focus
   */
  hasFocus?: boolean | undefined
  /**
   * The current hovered date. Useful for range selection mode.
   */
  hoveredValue: DateValue | null
  /**
   * Today's date. Read once mounted unless `timeZone` is passed.
   */
  today: DateValue | null
  /**
   * The index of the currently active date.
   * Used in range selection mode.
   */
  activeIndex: number
  /**
   * The computed placement (maybe different from initial placement)
   */
  currentPlacement?: Placement | undefined
  /**
   * Whether the calendar should restore focus to the input when it closes.
   */
  restoreFocus?: boolean | undefined
  /**
   * The selected date(s).
   */
  value: DateValue[]
  /**
   * The view of the calendar.
   */
  view: DateView
  /**
   * The focused date.
   */
  focusedValue: DateValue
}

type ComputedContext = Readonly<{
  /**
   * The end date of the current visible duration.
   */
  endValue: DateValue
  /**
   * Whether the calendar is interactive.
   */
  isInteractive: boolean
  /**
   * The duration of the visible range.
   */
  visibleDuration: DateDuration
  /**
   * The start/end date of the current visible duration.
   */
  visibleRange: { start: DateValue; end: DateValue }
  /**
   * The text to announce when the visible range changes.
   */
  visibleRangeText: { start: string; end: string; formatted: string }
  /**
   * Whether the next visible range is valid.
   */
  isNextVisibleRangeValid: boolean
  /**
   * Whether the previous visible range is valid.
   */
  isPreviousVisibleRangeValid: boolean
  /**
   * The value text to display in the input.
   */
  valueAsString: string[]
}>

type Refs = {
  /** The event that asked a controlled popup to close, until it closes or the user's next key or press */
  closeRequest: EventObject | undefined
  /** The value the picker last asked for, to tell it from one the owner set */
  requestedValue: DateValue[] | undefined
  /** The live region to announce changes */
  announcer?: LiveRegion | undefined
  /** The custom validity message set on each input */
  validityMessages: string[]
  syncFrame: AnimationFrame
  focusFrame: AnimationFrame
  cellFocusFrame: AnimationFrame
}

export interface DatePickerSchema {
  state: "idle" | "focused" | "open"
  tag: "open" | "closed"
  event: EventObject
  props: DatePickerProps
  defaultPropKey: PropsWithDefault
  context: PrivateContext
  computed: ComputedContext
  refs: Refs
  guard: string
  effect: string
  action: string
}

export type DatePickerService = Service<DatePickerSchema>

export type DatePickerMachine = Machine<DatePickerSchema>

/* -----------------------------------------------------------------------------
 * Component API
 * -----------------------------------------------------------------------------*/

export interface Range<T> {
  start: T
  end: T
}

export type VisibleRange = Range<DateValue>

export interface DateValueOffset {
  visibleRange: VisibleRange
  weeks: DateValue[][]
  visibleRangeText: { start: string; end: string }
}

export interface TableCellProps {
  disabled?: boolean | undefined
  value: number
  columns?: number | undefined
}

export interface TableCellState {
  focused: boolean
  selectable: boolean
  selected: boolean
  valueText: string
  inRange: boolean
  firstInRange: boolean
  lastInRange: boolean
  inHoveredRange: boolean
  firstInHoveredRange: boolean
  lastInHoveredRange: boolean
  value: DateValue
  outsideRange: boolean
  readonly disabled: boolean
}

export interface DayTableCellProps {
  value: DateValue
  disabled?: boolean | undefined
  visibleRange?: VisibleRange | undefined
}

export interface WeekNumberCellProps {
  weekIndex: number
  week: DateValue[]
}

export interface DayTableCellState extends TableCellState {
  invalid: boolean
  unavailable: boolean
  today: boolean
  weekend: boolean
}

export interface TableProps {
  view?: DateView | undefined
  columns?: number | undefined
  id?: string | undefined
}

export type PresetTriggerValue = DateValue[] | DateRangePreset

export interface PresetTriggerProps {
  value: PresetTriggerValue
}

export interface ViewProps {
  view?: DateView | undefined
}

export interface InputProps {
  /**
   * The index of the input to focus.
   */
  index?: number | undefined
  /**
   * Whether to fix the input value on blur.
   * @default true
   */
  fixOnBlur?: boolean | undefined
}

export interface InputErrorProps {
  /**
   * The index of the input.
   * @default 0
   */
  index?: number | undefined
}

export interface HiddenInputProps {
  /**
   * The index of the date to submit.
   * @default 0
   */
  index?: number | undefined
  /**
   * The name to submit this date with, instead of the picker's `name`.
   */
  name?: string | undefined
}

export interface LabelProps {
  index?: number | undefined
}

export interface MonthGridProps {
  columns?: number | undefined
  format?: "short" | "long" | undefined
}

export interface Cell {
  label: string
  value: number
  disabled?: boolean | undefined
}

export type MonthGridValue = Cell[][]

export interface YearGridProps {
  columns?: number | undefined
}

export type YearGridValue = Cell[][]

export interface WeekDay {
  value: DateValue
  short: string
  long: string
  narrow: string
}

export interface MonthFormatOptions {
  format?: "short" | "long" | undefined
}

export interface VisibleRangeText extends Range<string> {
  formatted: string
}

export interface RootState {
  /**
   * Whether the date picker is open.
   */
  open: boolean
  /**
   * Whether the date picker is disabled.
   */
  disabled: boolean
  /**
   * Whether the date picker is read-only.
   */
  readOnly: boolean
  /**
   * Whether the date picker is invalid.
   */
  invalid: boolean
  /**
   * Whether the date picker has no selected value.
   */
  empty: boolean
}

export interface TriggerState extends RootState {
  /**
   * The current placement of the content relative to the trigger.
   */
  placement: Placement | undefined
  /**
   * The side of the trigger the content is placed on.
   */
  side: PlacementSide | undefined
  /**
   * How the content aligns with its anchor
   */
  align: PlacementAlign | undefined
}

export interface ContentState {
  /**
   * Whether the date picker is open.
   */
  open: boolean
  /**
   * Whether the content is nested within another layered element.
   */
  nested: boolean
  /**
   * Whether the content has nested layered elements within it.
   */
  hasNested: boolean
  /**
   * Whether the date picker is rendered inline.
   */
  inline: boolean
  /**
   * The current placement of the content relative to the trigger.
   */
  placement: Placement | undefined
  /**
   * The side of the trigger the content is placed on.
   */
  side: PlacementSide | undefined
  /**
   * How the content aligns with its anchor
   */
  align: PlacementAlign | undefined
}

export interface InputState extends RootState {
  /**
   * Whether this input has no selected value.
   */
  placeholderShown: boolean
}

export interface DatePickerApi<T extends PropTypes = PropTypes> {
  /**
   * Whether the input is focused
   */
  focused: boolean
  /**
   * Whether the date picker is open
   */
  open: boolean
  /**
   * Whether the date picker is disabled
   */
  disabled: boolean
  /**
   * Whether the date picker is invalid
   */
  invalid: boolean
  /**
   * Whether the date picker is read-only
   */
  readOnly: boolean
  /**
   * Whether the date picker is rendered inline
   */
  inline: boolean
  /**
   * The number of months to display
   */
  numOfMonths: number
  /**
   * Whether the week number column is shown in the day view
   */
  showWeekNumbers: boolean
  /**
   * The selection mode (single, multiple, or range)
   */
  selectionMode: SelectionMode
  /**
   * The maximum number of dates that can be selected (only for multiple selection mode).
   */
  maxSelectedDates: number | undefined
  /**
   * Whether the maximum number of selected dates has been reached.
   */
  isMaxSelected: boolean
  /**
   * The current view of the date picker
   */
  view: DateView
  /**
   * Returns the ISO 8601 week number (1-53) for the given week (array of dates).
   */
  getWeekNumber: (week: DateValue[]) => number
  /**
   * Returns an array of days in the week index counted from the provided start date, or the first visible date if not given.
   */
  getDaysInWeek: (week: number, from?: DateValue) => DateValue[]
  /**
   * Returns the offset of the month based on the provided number of months.
   */
  getOffset: (duration: DateDuration) => DateValueOffset
  /**
   * Returns the range of dates based on the provided date range preset.
   */
  getRangePresetValue: (value: DateRangePreset) => DateValue[]
  /**
   * Returns the weeks of the month from the provided date. Represented as an array of arrays of dates.
   */
  getMonthWeeks: (from?: DateValue) => DateValue[][]
  /**
   * Returns whether the provided date is available (or can be selected)
   */
  isUnavailable: (date: DateValue) => boolean
  /**
   * The weeks of the month. Represented as an array of arrays of dates.
   */
  weeks: DateValue[][]
  /**
   * The days of the week. Represented as an array of strings.
   */
  weekDays: WeekDay[]
  /**
   * The visible range of dates.
   */
  visibleRange: VisibleRange
  /**
   * The human readable text for the visible range of dates.
   */
  visibleRangeText: VisibleRangeText
  /**
   * The selected date.
   */
  value: DateValue[]
  /**
   * The selected date as a Date object.
   */
  valueAsDate: Date[]
  /**
   * The selected date as a string.
   */
  valueAsString: string[]
  /**
   * How to write a date, like `mm/dd/yyyy`.
   */
  getFormatHint: () => string
  /**
   * The message for an input whose text can't be selected, once Enter is pressed or the input is left.
   */
  getInputError: (props?: InputErrorProps) => string | undefined
  /**
   * The focused date.
   */
  focusedValue: DateValue
  /**
   * The focused date as a Date object.
   */
  focusedValueAsDate: Date
  /**
   * The focused date as a string.
   */
  focusedValueAsString: string
  /**
   * Sets the selected date to today.
   */
  selectToday: VoidFunction
  /**
   * Sets the selected date to the given date.
   */
  setValue: (values: DateValue[]) => void
  /**
   * Sets the time for a specific date value.
   * Converts CalendarDate to CalendarDateTime if needed.
   */
  setTime: (time: Time, index?: number) => void
  /**
   * Sets the focused date to the given date.
   */
  setFocusedValue: (value: DateValue) => void
  /**
   * Clears the selected date(s).
   */
  clearValue: (options?: { focus?: boolean }) => void
  /**
   * Function to open or close the calendar.
   */
  setOpen: (open: boolean, reason?: OpenChangeReason) => void
  /**
   * Function to set the selected month.
   */
  focusMonth: (month: number) => void
  /**
   * Function to set the selected year.
   */
  focusYear: (year: number) => void
  /**
   * Returns the months of the year
   */
  getYears: () => Cell[]
  /**
   * Returns the years of the decade based on the columns.
   * Represented as an array of arrays of years.
   */
  getYearsGrid: (props?: YearGridProps) => YearGridValue
  /**
   * Returns the start and end years of the decade.
   */
  getDecade: () => Range<number | undefined>
  /**
   * Returns the months of the year
   */
  getMonths: (props?: MonthFormatOptions) => Cell[]
  /**
   * Returns the months of the year based on the columns.
   * Represented as an array of arrays of months.
   */
  getMonthsGrid: (props?: MonthGridProps) => MonthGridValue
  /**
   * Formats the given date value based on the provided options.
   */
  format: (value: DateValue, opts?: Intl.DateTimeFormatOptions) => string
  /**
   * Sets the view of the date picker.
   */
  setView: (view: DateView) => void
  /**
   * Goes to the next month/year/decade.
   */
  goToNext: VoidFunction
  /**
   * Goes to the previous month/year/decade.
   */
  goToPrevious: VoidFunction
  /**
   * Returns the state details for a given cell.
   */
  getDayTableCellState: (props: DayTableCellProps) => DayTableCellState
  /**
   * Returns the state details for a given month cell.
   */
  getMonthTableCellState: (props: TableCellProps) => TableCellState
  /**
   * Returns the state details for a given year cell.
   */
  getYearTableCellState: (props: TableCellProps) => TableCellState

  /**
   * Returns the state of the root.
   */
  getRootState: () => RootState
  getRootProps: () => T["element"]
  getLabelProps: (props?: LabelProps) => T["label"]
  getControlProps: () => T["element"]
  /**
   * Returns the state of the content.
   */
  getContentState: () => ContentState
  getContentProps: () => T["element"]
  getPositionerProps: () => T["element"]
  getRangeTextProps: () => T["element"]

  getTableProps: (props?: TableProps) => T["element"]
  getTableHeadProps: (props?: TableProps) => T["element"]
  getTableHeaderProps: (props?: TableProps) => T["element"]
  getTableBodyProps: (props?: TableProps) => T["element"]
  getTableRowProps: (props?: TableProps) => T["element"]

  getWeekNumberHeaderCellProps: (props?: TableProps) => T["element"]
  getWeekNumberCellProps: (props: WeekNumberCellProps) => T["element"]

  getDayTableCellProps: (props: DayTableCellProps) => T["element"]
  getDayTableCellTriggerProps: (props: DayTableCellProps) => T["element"]

  getMonthTableCellProps: (props: TableCellProps) => T["element"]
  getMonthTableCellTriggerProps: (props: TableCellProps) => T["element"]

  getYearTableCellProps: (props: TableCellProps) => T["element"]
  getYearTableCellTriggerProps: (props: TableCellProps) => T["element"]

  getNextTriggerProps: (props?: ViewProps) => T["button"]
  getPreviousTriggerProps: (props?: ViewProps) => T["button"]

  getClearTriggerProps: () => T["button"]
  /**
   * Returns the state of the trigger.
   */
  getTriggerState: () => TriggerState
  getTriggerProps: () => T["button"]
  getPresetTriggerProps: (props: PresetTriggerProps) => T["button"]

  getViewProps: (props?: ViewProps) => T["element"]
  getViewTriggerProps: (props?: ViewProps) => T["button"]
  getViewControlProps: (props?: ViewProps) => T["element"]
  /**
   * Returns the state of the input.
   */
  getInputState: (props?: InputProps) => InputState
  getInputProps: (props?: InputProps) => T["input"]
  /**
   * Props for the input that submits a date as ISO. Render one per date.
   */
  getHiddenInputProps: (props?: HiddenInputProps) => T["input"]
  getMonthSelectProps: () => T["select"]
  getYearSelectProps: () => T["select"]
}

/* -----------------------------------------------------------------------------
 * Re-exported types
 * -----------------------------------------------------------------------------*/

export type {
  Calendar,
  CalendarDate,
  CalendarDateTime,
  CalendarIdentifier,
  DateDuration,
  DateFormatter,
  DateRangePreset,
  DateValue,
  PositioningOptions,
  ZonedDateTime,
}
