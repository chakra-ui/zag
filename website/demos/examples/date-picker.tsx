import {
  getLocalTimeZone,
  PersianCalendar,
  today,
  type CalendarIdentifier,
} from "@internationalized/date"
import * as datePicker from "@zag-js/date-picker"
import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import { useId, useLayoutEffect, useRef, useState } from "react"
import { LuCalendar, LuChevronLeft, LuChevronRight, LuX } from "react-icons/lu"
import styles from "../../styles/machines/date-picker.module.css"
import { Button, Ghost, Log, Logs, Row, show, Stack } from "./shared"

const now = () => today(getLocalTimeZone())

const short = (date: datePicker.DateValue) =>
  date
    .toDate(getLocalTimeZone())
    .toLocaleDateString("en-US", { month: "short", day: "numeric" })

function useDatePicker(props: Partial<datePicker.Props> = {}) {
  const service = useMachine(datePicker.machine, {
    id: useId(),
    locale: "en-US",
    ...props,
  })
  return datePicker.connect(service, normalizeProps)
}

export function Field(props: {
  api: datePicker.Api
  label?: string
  inputProps?: React.ComponentProps<"input">
}) {
  const { api } = props
  const range = api.selectionMode === "range"
  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        {props.label ?? "Date"}
      </label>
      <div className={styles.Control} {...api.getControlProps()}>
        <input
          className={styles.Input}
          {...api.getInputProps({ index: 0 })}
          {...props.inputProps}
        />
        {range && (
          <>
            <span className={styles.RangeSeparator}>–</span>
            <input
              className={styles.Input}
              {...api.getInputProps({ index: 1 })}
            />
          </>
        )}
        <button className={styles.ClearTrigger} {...api.getClearTriggerProps()}>
          <LuX />
        </button>
        <button className={styles.Trigger} {...api.getTriggerProps()}>
          <LuCalendar />
        </button>
      </div>
    </div>
  )
}

export function Popover(props: {
  api: datePicker.Api
  children?: React.ReactNode
}) {
  const { api } = props
  return (
    <Portal>
      <div className={styles.Positioner} {...api.getPositionerProps()}>
        <div className={styles.Content} {...api.getContentProps()}>
          {props.children ?? <Calendar api={api} />}
        </div>
      </div>
    </Portal>
  )
}

function Inline(props: { api: datePicker.Api; children?: React.ReactNode }) {
  const { api } = props
  return (
    <div className={styles.Content} {...api.getContentProps()}>
      {props.children ?? <Calendar api={api} />}
    </div>
  )
}

function Header(props: { api: datePicker.Api; view: datePicker.DateView }) {
  const { api, view } = props
  const label =
    view === "day"
      ? api.visibleRangeText.start
      : view === "month"
        ? api.visibleRange.start.year
        : `${api.getDecade().start} – ${api.getDecade().end}`
  return (
    <div className={styles.ViewControl} {...api.getViewControlProps({ view })}>
      <button
        className={styles.PrevTrigger}
        {...api.getPreviousTriggerProps({ view })}
      >
        <LuChevronLeft />
      </button>
      <button
        className={styles.ViewTrigger}
        {...api.getViewTriggerProps({ view })}
      >
        {label}
      </button>
      <button
        className={styles.NextTrigger}
        {...api.getNextTriggerProps({ view })}
      >
        <LuChevronRight />
      </button>
    </div>
  )
}

/** Jumps to a month or year without leaving the day view */
function MonthYearSelects(props: { api: datePicker.Api }) {
  const { api } = props
  return (
    <>
      <select className={styles.Select} {...api.getMonthSelectProps()}>
        {api.getMonths().map((month, i) => (
          <option key={i} value={month.value}>
            {month.label}
          </option>
        ))}
      </select>
      <select className={styles.Select} {...api.getYearSelectProps()}>
        {api.getYears().map((year, i) => (
          <option key={i} value={year.value} disabled={year.disabled}>
            {year.label}
          </option>
        ))}
      </select>
    </>
  )
}

function DayGrid(props: {
  api: datePicker.Api
  offset?: datePicker.DateValueOffset
  bodyRef?: React.Ref<HTMLTableSectionElement>
}) {
  const { api, offset, bodyRef } = props
  const weeks = offset?.weeks ?? api.weeks
  const visibleRange = offset?.visibleRange
  return (
    <table className={styles.Table} {...api.getTableProps({ view: "day" })}>
      <thead {...api.getTableHeaderProps({ view: "day" })}>
        <tr {...api.getTableRowProps({ view: "day" })}>
          {api.showWeekNumbers && (
            <th {...api.getWeekNumberHeaderCellProps({ view: "day" })}>Wk</th>
          )}
          {api.weekDays.map((day, i) => (
            <th scope="col" key={i} aria-label={day.long}>
              {day.narrow}
            </th>
          ))}
        </tr>
      </thead>
      <tbody ref={bodyRef} {...api.getTableBodyProps({ view: "day" })}>
        {weeks.map((week, weekIndex) => (
          <tr key={weekIndex} {...api.getTableRowProps({ view: "day" })}>
            {api.showWeekNumbers && (
              <td {...api.getWeekNumberCellProps({ weekIndex, week })}>
                {api.getWeekNumber(week)}
              </td>
            )}
            {week.map((value, i) => (
              <td
                key={i}
                {...api.getDayTableCellProps({ value, visibleRange })}
              >
                <div
                  className={styles.TableCellTrigger}
                  {...api.getDayTableCellTriggerProps({ value, visibleRange })}
                >
                  {value.day}
                </div>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function DayView(props: { api: datePicker.Api }) {
  const { api } = props
  return (
    <div {...api.getViewProps({ view: "day" })}>
      <Header api={api} view="day" />
      <DayGrid api={api} />
    </div>
  )
}

function MonthView(props: { api: datePicker.Api }) {
  const { api } = props
  return (
    <div {...api.getViewProps({ view: "month" })}>
      <Header api={api} view="month" />
      <table
        className={styles.Table}
        {...api.getTableProps({ view: "month", columns: 3 })}
      >
        <tbody {...api.getTableBodyProps({ view: "month" })}>
          {api
            .getMonthsGrid({ columns: 3, format: "short" })
            .map((months, row) => (
              <tr key={row} {...api.getTableRowProps({ view: "month" })}>
                {months.map((month, i) => (
                  <td
                    key={i}
                    {...api.getMonthTableCellProps({ ...month, columns: 3 })}
                  >
                    <div
                      className={styles.TableCellTrigger}
                      {...api.getMonthTableCellTriggerProps({
                        ...month,
                        columns: 3,
                      })}
                    >
                      {month.label}
                    </div>
                  </td>
                ))}
              </tr>
            ))}
        </tbody>
      </table>
    </div>
  )
}

function YearView(props: { api: datePicker.Api }) {
  const { api } = props
  return (
    <div {...api.getViewProps({ view: "year" })}>
      <Header api={api} view="year" />
      <table
        className={styles.Table}
        {...api.getTableProps({ view: "year", columns: 3 })}
      >
        <tbody {...api.getTableBodyProps({ view: "year" })}>
          {api.getYearsGrid({ columns: 3 }).map((years, row) => (
            <tr key={row} {...api.getTableRowProps({ view: "year" })}>
              {years.map((year, i) => (
                <td
                  key={i}
                  {...api.getYearTableCellProps({ ...year, columns: 3 })}
                >
                  <div
                    className={styles.TableCellTrigger}
                    {...api.getYearTableCellTriggerProps({
                      ...year,
                      columns: 3,
                    })}
                  >
                    {year.label}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Calendar(props: { api: datePicker.Api }) {
  return (
    <>
      <DayView api={props.api} />
      <MonthView api={props.api} />
      <YearView api={props.api} />
    </>
  )
}

function TwoMonths(props: { api: datePicker.Api }) {
  const { api } = props
  const offset = api.getOffset({ months: 1 })
  return (
    <div {...api.getViewProps({ view: "day" })}>
      <div className={styles.ViewControl}>
        <button
          className={styles.PrevTrigger}
          {...api.getPreviousTriggerProps()}
        >
          <LuChevronLeft />
        </button>
        <span className={styles.RangeText}>
          {api.visibleRangeText.formatted}
        </span>
        <button className={styles.NextTrigger} {...api.getNextTriggerProps()}>
          <LuChevronRight />
        </button>
      </div>
      <div className={styles.Months}>
        <DayGrid api={api} />
        <DayGrid api={api} offset={offset} />
      </div>
    </div>
  )
}

export function DatePickerControlled() {
  const [value, setValue] = useState<datePicker.DateValue[]>([now()])
  const [reason, setReason] = useState("—")
  const api = useDatePicker({
    value,
    onValueChange: (details) => {
      setValue(details.value)
      setReason(show(details.reason))
    },
  })
  return (
    <Stack align="center">
      <Field api={api} />
      <Popover api={api} />
      <Row>
        <Ghost onClick={() => setValue([now()])}>Today</Ghost>
        <Ghost onClick={() => setValue([now().add({ weeks: 1 })])}>
          Next week
        </Ghost>
      </Row>
      <Log label="value" value={show(value.map((date) => date.toString()))} />
      <Log label="reason" value={reason} />
    </Stack>
  )
}

export function DatePickerToday() {
  const api = useDatePicker()
  return (
    <Stack align="center">
      <Field api={api} />
      <Popover api={api}>
        <Calendar api={api} />
        <div className={styles.Footer}>
          <Ghost onClick={() => api.selectToday()}>Today</Ghost>
        </div>
      </Popover>
    </Stack>
  )
}

export function DatePickerControlledOpen() {
  const [open, setOpen] = useState(false)
  const api = useDatePicker({
    open,
    onOpenChange: (details) => setOpen(details.open),
  })
  return (
    <Stack align="center">
      <Field api={api} />
      <Popover api={api} />
      <Ghost onClick={() => setOpen((current) => !current)}>
        {open ? "Close" : "Open"}
      </Ghost>
      <Log label="open" value={String(open)} />
    </Stack>
  )
}

export function DatePickerButtonTrigger() {
  const api = useDatePicker()
  return (
    <Stack align="center">
      <div className={styles.Root} {...api.getRootProps()}>
        <span className={styles.Label} {...api.getLabelProps()}>
          Due date
        </span>
        <div {...api.getControlProps()}>
          <button className={styles.ButtonTrigger} {...api.getTriggerProps()}>
            <LuCalendar />
            <span data-placeholder={api.valueAsString[0] ? undefined : ""}>
              {api.valueAsString[0] || "Pick a date"}
            </span>
          </button>
        </div>
      </div>
      <Popover api={api} />
    </Stack>
  )
}

export function DatePickerInline() {
  const api = useDatePicker({ inline: true })
  return <Inline api={api} />
}

export function DatePickerOpenOnClick() {
  const api = useDatePicker({
    selectionMode: "multiple",
    openOnClick: true,
    closeOnSelect: false,
  })
  return (
    <Stack align="center">
      <Field api={api} label="Dates" />
      <Popover api={api} />
      <Logs>
        <Log label="openOnClick" value="true" />
        <Log label="closeOnSelect" value="false" />
      </Logs>
    </Stack>
  )
}

export function DatePickerModal() {
  const api = useDatePicker({ modal: true })
  return (
    <Stack align="center">
      <Field api={api} label="Date" />
      <Popover api={api} />
      <Log label="modal" value="true" />
    </Stack>
  )
}

export function DatePickerMinMax() {
  const min = now().subtract({ days: 3 })
  const max = now().add({ days: 10 })
  const api = useDatePicker({ inline: true, min, max })
  return (
    <Stack align="center">
      <Inline api={api} />
      <Logs>
        <Log label="min" value={short(min)} />
        <Log label="max" value={short(max)} />
      </Logs>
    </Stack>
  )
}

export function DatePickerUnavailable() {
  const start = now().add({ days: 8 })
  const end = now().add({ days: 10 })
  const api = useDatePicker({
    inline: true,
    unavailable: [{ weekday: [0, 6] }, { start, end }],
  })
  return (
    <Stack align="center">
      <Inline api={api} />
      <Log
        label="unavailable"
        value={`weekends, ${short(start)} – ${short(end)}`}
      />
    </Stack>
  )
}

export function DatePickerUnavailableRange() {
  const [allow, setAllow] = useState(false)
  const api = useDatePicker({
    inline: true,
    selectionMode: "range",
    unavailable: { weekday: [0, 6] },
    allowUnavailableInRange: allow,
  })
  return (
    <Stack align="center">
      <Inline api={api} />
      <Ghost onClick={() => setAllow((current) => !current)}>
        {allow ? "Disallow" : "Allow"} unavailable in range
      </Ghost>
      <Logs>
        <Log label="unavailable" value="weekends" />
        <Log label="allowUnavailableInRange" value={String(allow)} />
      </Logs>
    </Stack>
  )
}

export function DatePickerRange() {
  const api = useDatePicker({ selectionMode: "range", numOfMonths: 2 })
  return (
    <Stack align="center">
      <Field api={api} label="Trip dates" />
      <Popover api={api}>
        <TwoMonths api={api} />
      </Popover>
    </Stack>
  )
}

export function DatePickerMonthRange() {
  const api = useDatePicker({
    inline: true,
    selectionMode: "range",
    minView: "month",
    defaultView: "month",
  })
  return (
    <Stack align="center">
      <Inline api={api} />
      <Log label="minView" value="month" />
    </Stack>
  )
}

export function DatePickerMultiple() {
  const [value, setValue] = useState<string[]>([])
  const api = useDatePicker({
    inline: true,
    selectionMode: "multiple",
    maxSelectedDates: 3,
    onValueChange: (details) => setValue(details.valueAsString),
  })
  return (
    <Stack align="center">
      <Inline api={api} />
      <Logs>
        <Log label="maxSelectedDates" value="3" />
        <Log label="value" value={show(value)} />
      </Logs>
    </Stack>
  )
}

export function DatePickerDateTime() {
  const api = useDatePicker({
    inline: true,
    defaultValue: [datePicker.parse("2024-07-04")],
  })

  const [value] = api.value
  const time = value && "hour" in value ? value.toString().slice(11, 16) : ""

  return (
    <Stack align="center">
      <Inline api={api}>
        <Calendar api={api} />
        <label className={styles.TimeField}>
          Time
          <input
            type="time"
            value={time}
            disabled={!value}
            onChange={(event) => {
              const [hour, minute] = event.target.value.split(":").map(Number)
              api.setTime({ hour: hour || 0, minute: minute || 0 })
            }}
          />
        </label>
      </Inline>
      <Log label="value" value={show(value?.toString())} />
    </Stack>
  )
}

export function DatePickerPresets() {
  const api = useDatePicker({ inline: true, selectionMode: "range" })
  return (
    <Inline api={api}>
      <div className={styles.WithPresets}>
        <div className={styles.Presets}>
          <button
            className={styles.Preset}
            {...api.getPresetTriggerProps({ value: "last7Days" })}
          >
            Last 7 days
          </button>
          <button
            className={styles.Preset}
            {...api.getPresetTriggerProps({ value: "last30Days" })}
          >
            Last 30 days
          </button>
          <button
            className={styles.Preset}
            {...api.getPresetTriggerProps({ value: "thisMonth" })}
          >
            This month
          </button>
          <button
            className={styles.Preset}
            {...api.getPresetTriggerProps({ value: "lastMonth" })}
          >
            Last month
          </button>
        </div>
        <div>
          <Calendar api={api} />
        </div>
      </div>
    </Inline>
  )
}

export function DatePickerSelects() {
  const api = useDatePicker({ inline: true })
  return (
    <Inline api={api}>
      <div {...api.getViewProps({ view: "day" })}>
        <div className={styles.Selects}>
          <MonthYearSelects api={api} />
        </div>
        <DayGrid api={api} />
      </div>
    </Inline>
  )
}

export function DatePickerMonthPicker() {
  const [view, setView] = useState<datePicker.DateView>("month")
  const api = useDatePicker({
    inline: true,
    minView: "month",
    defaultView: "month",
    onViewChange: (details) => setView(details.view),
  })
  return (
    <Stack align="center">
      <Inline api={api} />
      <Logs>
        <Log label="minView" value="month" />
        <Log label="view" value={view} />
      </Logs>
    </Stack>
  )
}

export function DatePickerYearPicker() {
  const api = useDatePicker({
    inline: true,
    minView: "year",
    defaultView: "year",
  })
  return (
    <Stack align="center">
      <Inline api={api} />
      <Log label="minView" value="year" />
    </Stack>
  )
}

export function DatePickerFocusedDate() {
  const [focusedValue, setFocusedValue] = useState<datePicker.DateValue>(now())
  const api = useDatePicker({
    inline: true,
    focusedValue,
    onFocusChange: (details) => setFocusedValue(details.focusedValue),
  })
  return (
    <Stack align="center">
      <Inline api={api} />
      <Row>
        <Ghost onClick={() => setFocusedValue(now())}>Today</Ghost>
        <Ghost onClick={() => setFocusedValue(focusedValue.add({ months: 1 }))}>
          Next month
        </Ghost>
        <Ghost onClick={() => setFocusedValue(focusedValue.add({ years: 1 }))}>
          Next year
        </Ghost>
      </Row>
      <Log label="focused" value={focusedValue.toString()} />
    </Stack>
  )
}

export function DatePickerOutsideDays() {
  const api = useDatePicker({
    inline: true,
    fixedWeeks: true,
    allowOutsideDaySelection: true,
  })
  return (
    <Stack align="center">
      <Inline api={api} />
      <Log label="allowOutsideDaySelection" value="true" />
    </Stack>
  )
}

export function DatePickerFixedWeeks() {
  const api = useDatePicker({ inline: true, fixedWeeks: true })
  return (
    <Stack align="center">
      <Inline api={api} />
      <Log label="fixedWeeks" value="true" />
    </Stack>
  )
}

/** Slides the old month out as the new one comes in */
function slideMonths(options: {
  entering: HTMLElement
  leaving: HTMLElement
  forward: boolean
}) {
  const { entering, leaving, forward } = options
  const right = "calc(100% + 1rem)"
  const left = "calc(-100% - 1rem)"
  const timing: KeyframeAnimationOptions = {
    duration: 280,
    easing: "cubic-bezier(0.32, 0.72, 0, 1)",
    fill: "both",
  }

  return [
    entering.animate({ translate: [forward ? right : left, "0"] }, timing),
    leaving.animate({ translate: ["0", forward ? left : right] }, timing),
  ]
}

/** A picture of a month on its way out, with nothing to focus or click */
function LeavingMonth(props: {
  api: datePicker.Api
  month: datePicker.DateValue
  ref: React.Ref<HTMLTableSectionElement>
}) {
  const { api, month, ref } = props
  const end = month.add({ months: 1 }).subtract({ days: 1 })
  const visibleRange = { start: month, end }

  return (
    <table className={styles.LeavingMonth} aria-hidden inert>
      <tbody ref={ref}>
        {api.getMonthWeeks(month).map((week, weekIndex) => (
          <tr key={weekIndex}>
            {week.map((value, i) => {
              const state = api.getDayTableCellState({ value, visibleRange })
              return (
                <td key={i}>
                  <div
                    className={styles.TableCellTrigger}
                    data-selectable=""
                    data-selected={state.selected ? "" : undefined}
                    data-today={state.today ? "" : undefined}
                    data-outside-range={state.outsideRange ? "" : undefined}
                    data-disabled={state.disabled ? "" : undefined}
                  >
                    {value.day}
                  </div>
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function AnimatedDayView(props: { api: datePicker.Api }) {
  const { api } = props
  const enteringRef = useRef<HTMLTableSectionElement>(null)
  const leavingRef = useRef<HTMLTableSectionElement>(null)

  const month = api.visibleRange.start
  const [shownMonth, setShownMonth] = useState(month)
  const [leavingMonth, setLeavingMonth] = useState<datePicker.DateValue>()

  if (month.compare(shownMonth) !== 0) {
    setLeavingMonth(shownMonth)
    setShownMonth(month)
  }

  useLayoutEffect(() => {
    if (!leavingMonth) return

    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setLeavingMonth(undefined)
      return
    }

    const animations = slideMonths({
      entering: enteringRef.current!,
      leaving: leavingRef.current!,
      forward: leavingMonth.compare(shownMonth) < 0,
    })
    animations[0].onfinish = () => setLeavingMonth(undefined)

    return () => animations.forEach((animation) => animation.cancel())
  }, [leavingMonth, shownMonth])

  return (
    <div {...api.getViewProps({ view: "day" })}>
      <div
        className={styles.ViewControl}
        {...api.getViewControlProps({ view: "day" })}
      >
        <button
          className={styles.PrevTrigger}
          {...api.getPreviousTriggerProps({ view: "day" })}
        >
          <LuChevronLeft />
        </button>
        <MonthYearSelects api={api} />
        <button
          className={styles.NextTrigger}
          {...api.getNextTriggerProps({ view: "day" })}
        >
          <LuChevronRight />
        </button>
      </div>
      <div className={styles.Slides}>
        <DayGrid api={api} bodyRef={enteringRef} />
        {leavingMonth && (
          <LeavingMonth api={api} month={leavingMonth} ref={leavingRef} />
        )}
      </div>
    </div>
  )
}

export function DatePickerAnimated() {
  const api = useDatePicker({
    inline: true,
    fixedWeeks: true,
    maxView: "day",
    defaultValue: [datePicker.parse("2024-07-04")],
  })
  return (
    <Stack align="center">
      <Inline api={api}>
        <AnimatedDayView api={api} />
      </Inline>
      <Logs>
        <Log label="fixedWeeks" value="true" />
        <Log label="maxView" value="day" />
      </Logs>
    </Stack>
  )
}

export function DatePickerWeekNumbers() {
  const api = useDatePicker({ inline: true, showWeekNumbers: true })
  return (
    <Stack align="center">
      <Inline api={api} />
      <Log label="showWeekNumbers" value="true" />
    </Stack>
  )
}

export function DatePickerLocale() {
  const api = useDatePicker({
    inline: true,
    locale: "de-DE",
    defaultValue: [now()],
  })
  return (
    <Stack align="center">
      <Inline api={api} />
      <Log label="locale" value="de-DE" />
    </Stack>
  )
}

function createPersianCalendar(identifier: CalendarIdentifier) {
  if (identifier === "persian") return new PersianCalendar()
  throw new Error(`Unsupported calendar: ${identifier}`)
}

export function DatePickerCalendarSystem() {
  const api = useDatePicker({
    inline: true,
    locale: "fa-IR",
    createCalendar: createPersianCalendar,
  })
  return (
    <Stack align="center">
      <Inline api={api} />
      <Logs>
        <Log label="locale" value="fa-IR" />
        <Log label="calendar" value="persian" />
      </Logs>
    </Stack>
  )
}

export function DatePickerFormat() {
  const api = useDatePicker({
    defaultValue: [now()],
    format: (date, details) =>
      date
        .toDate(details.timeZone)
        .toLocaleDateString(details.locale, { dateStyle: "medium" }),
    parse: (value) => {
      const date = new Date(value)
      return Number.isNaN(date.getTime()) ? undefined : datePicker.parse(date)
    },
  })
  return (
    <Stack align="center">
      <Field api={api} />
      <Popover api={api} />
      <Log label="format" value='dateStyle: "medium"' />
    </Stack>
  )
}

export function DatePickerTyped() {
  const id = useId()
  const api = useDatePicker({
    min: now().subtract({ days: 30 }),
    max: now().add({ days: 30 }),
  })
  const describedBy = `${id}-hint ${id}-error`
  return (
    <Stack align="center">
      <Field api={api} inputProps={{ "aria-describedby": describedBy }} />
      <Logs>
        <span id={`${id}-hint`}>{api.getFormatHint()}</span>
        <span id={`${id}-error`}>{api.getInputError()}</span>
      </Logs>
      <Popover api={api} />
    </Stack>
  )
}

export function DatePickerStates() {
  const value = [now()]
  const disabled = useDatePicker({ disabled: true, defaultValue: value })
  const readOnly = useDatePicker({ readOnly: true, defaultValue: value })
  const invalid = useDatePicker({ invalid: true, defaultValue: value })
  return (
    <div className={styles.Fields}>
      <Field api={disabled} label="Disabled" />
      <Field api={readOnly} label="Read-only" />
      <Field api={invalid} label="Invalid" />
      <Popover api={readOnly} />
      <Popover api={invalid} />
    </div>
  )
}

export function DatePickerForm() {
  const [submitted, setSubmitted] = useState("—")
  const api = useDatePicker({
    name: "dueDate",
    defaultValue: [datePicker.parse("2024-07-04")],
  })
  return (
    <form
      onSubmit={(event) => {
        event.preventDefault()
        const formData = new FormData(event.currentTarget)
        setSubmitted(show(formData.get("dueDate")))
      }}
      onReset={() => setSubmitted("—")}
    >
      <Stack align="center">
        <Field api={api} label="Due date" />
        <input {...api.getHiddenInputProps()} />
        <Popover api={api} />
        <Row>
          <Ghost type="reset">Reset</Ghost>
          <Button type="submit">Submit</Button>
        </Row>
        <Log label="dueDate" value={submitted} />
      </Stack>
    </form>
  )
}
