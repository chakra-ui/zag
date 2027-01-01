import { Model, partSelector } from "../model"
import { formatTextMatch } from "../text"
import type { ClickOptions, Target, TextMatch, TextMatchOptions } from "../types"

const root = partSelector("date-picker", "root")
const cellTrigger = partSelector("date-picker", "table-cell-trigger")

const quote = (value: string) => `"${value.replace(/["\\]/g, "\\$&")}"`

export type DateView = "day" | "month" | "year"

export interface InputOptions {
  /** The input's `index`: 0 for the start of a range, 1 for its end. @default 0 */
  index?: number | undefined
}

export interface ViewOptions {
  /** @default "day" */
  view?: DateView | undefined
}

const indexArgs = ({ index = 0 }: InputOptions) => (index === 0 ? [] : [{ index }])

/**
 * Drives a date picker. The root is the picker's root part, or an element containing its parts. The content is found by the
 * picker's id, which every part carries in its `data-date-picker-*` attribute, so portals and inline calendars work
 * alike. Days are named by ISO date (`2025-06-10`), months by number (1-12) and years by number.
 */
export class DatePickerModel extends Model {
  static readonly anchor = root
  readonly component = "DatePicker"

  get trigger() {
    return this.find({ from: this.root(), name: "trigger", css: partSelector("date-picker", "trigger") })
  }

  get clearTrigger() {
    return this.find({ from: this.root(), name: "clearTrigger", css: partSelector("date-picker", "clear-trigger") })
  }

  input({ index = 0 }: InputOptions = {}) {
    const css = `${partSelector("date-picker", "input")}[data-index="${index}"]`
    return this.find({ from: this.root(), name: index === 0 ? "input" : `input(${index})`, css })
  }

  /** A part that carries the picker's id, wherever the content is rendered */
  private get scoped() {
    const css = [root, "control", "input", "table"].map((part, i) =>
      i === 0 ? part : partSelector("date-picker", part),
    )
    return this.find({ from: this.root(), name: "scoped", css: css.join(", "), self: true })
  }

  async content(): Promise<Target> {
    const attrs = (await this.first(this.scoped))?.attrs ?? {}
    const key = Object.keys(attrs).find((name) => name.startsWith("data-date-picker-") && attrs[name])
    const css = key == null ? "zag-testing-no-match" : `[data-date-picker-content=${quote(attrs[key])}]`
    return { name: "content", locate: { kind: "document", from: this.root(), css } }
  }

  /** The table of a view: `day`, `month` or `year` */
  async table(view: DateView): Promise<Target> {
    const css = `${partSelector("date-picker", "table")}[data-view=${view}]`
    return this.find({ from: await this.content(), name: `table(${view})`, css })
  }

  /** A day by ISO date, in the month it belongs to: days spilling over from the next or previous month don't match */
  async dayCell(date: string): Promise<Target> {
    const css = `${cellTrigger}[data-view=day][data-value=${quote(date)}]:not([data-outside-range])`
    return this.find({ from: await this.content(), name: `dayCell(${date})`, css })
  }

  /** A month by number, 1 for January */
  async monthCell(month: number): Promise<Target> {
    const css = `${cellTrigger}[data-view=month][data-value="${month}"]`
    return this.find({ from: await this.content(), name: `monthCell(${month})`, css })
  }

  async yearCell(year: number): Promise<Target> {
    const css = `${cellTrigger}[data-view=year][data-value="${year}"]`
    return this.find({ from: await this.content(), name: `yearCell(${year})`, css })
  }

  private async cells(view: DateView): Promise<Target> {
    return this.find({ from: await this.content(), name: `cells(${view})`, css: `${cellTrigger}[data-view=${view}]` })
  }

  /** A day spilling over from the next or previous month */
  async outsideDayCell(date: string): Promise<Target> {
    const css = `${cellTrigger}[data-view=day][data-value=${quote(date)}][data-outside-range]`
    return this.find({ from: await this.content(), name: `outsideDayCell(${date})`, css })
  }

  /** The button that goes up a view */
  async viewTrigger(view: DateView): Promise<Target> {
    const css = `${partSelector("date-picker", "view-trigger")}[data-view=${view}]`
    return this.find({ from: await this.content(), name: `viewTrigger(${view})`, css })
  }

  /** The native select of months or years */
  async select(unit: "month" | "year"): Promise<Target> {
    const css = partSelector("date-picker", `${unit}-select`)
    return this.find({ from: await this.content(), name: `${unit}Select`, css })
  }

  // Only the id names the view the trigger steps; custom `ids` aren't supported
  private async stepTrigger(step: "next" | "previous", view: DateView): Promise<Target> {
    const part = `${step}-trigger`
    const css = `${partSelector("date-picker", part)}[id$=":${step}:${view}"]`
    return this.find({ from: await this.content(), name: part, css })
  }

  /** A preset by its text: see `TextMatch` */
  presetTrigger(label: TextMatch, options: TextMatchOptions = {}) {
    return this.find({
      from: this.root(),
      name: `presetTrigger(${formatTextMatch(label)})`,
      css: partSelector("date-picker", "preset-trigger"),
      text: label,
      ...options,
    })
  }

  protected parts() {
    return { trigger: this.trigger, input: this.input(), clearTrigger: this.clearTrigger }
  }

  // Actions

  clickTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.trigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  clickClearTrigger(options: ClickOptions = {}) {
    return this.act({
      name: "clickClearTrigger",
      options,
      run: (interactionType) =>
        this.press({ target: this.clearTrigger, interactionType, delay: options.delay, force: options.force }),
    })
  }

  clickInput(options: InputOptions & ClickOptions = {}) {
    return this.act({
      name: "clickInput",
      args: indexArgs(options),
      options,
      run: (interactionType) =>
        this.press({ target: this.input(options), interactionType, delay: options.delay, force: options.force }),
    })
  }

  /** Steps the view forward: a month in the day view, a year in the month view, a decade in the year view */
  clickNextTrigger({ view = "day" }: ViewOptions = {}) {
    return this.act({
      name: "clickNextTrigger",
      args: view === "day" ? [] : [{ view }],
      run: async () => this.press({ target: await this.stepTrigger("next", view), interactionType: "mouse" }),
    })
  }

  /** Steps the view back, as `clickNextTrigger` steps it forward */
  clickPreviousTrigger({ view = "day" }: ViewOptions = {}) {
    return this.act({
      name: "clickPreviousTrigger",
      args: view === "day" ? [] : [{ view }],
      run: async () => this.press({ target: await this.stepTrigger("previous", view), interactionType: "mouse" }),
    })
  }

  /** Goes up a view: from the days to the months, or from the months to the years */
  clickViewTrigger({ view = "day", ...options }: ViewOptions & ClickOptions = {}) {
    return this.act({
      name: "clickViewTrigger",
      args: view === "day" ? [] : [{ view }],
      options,
      run: async (interactionType) => this.press({ target: await this.viewTrigger(view), interactionType }),
    })
  }

  /** Chooses a month, 1 for January, in the month select */
  selectMonth(month: number) {
    return this.act({
      name: "selectMonth",
      args: [month],
      run: async () => {
        const target = await this.select("month")
        await this.waitFor(target)
        await this.driver.selectOption(target, String(month))
      },
    })
  }

  /** Chooses a year in the year select */
  selectYear(year: number) {
    return this.act({
      name: "selectYear",
      args: [year],
      run: async () => {
        const target = await this.select("year")
        await this.waitFor(target)
        await this.driver.selectOption(target, String(year))
      },
    })
  }

  focusInput(options: InputOptions = {}) {
    return this.act({
      name: "focusInput",
      args: indexArgs(options),
      run: async () => {
        await this.waitFor(this.input(options))
        await this.driver.focus(this.input(options))
      },
    })
  }

  /** Replaces the input's text with one input event */
  fillInput(value: string, options: InputOptions = {}) {
    return this.act({
      name: "fillInput",
      args: [value, ...indexArgs(options)],
      run: async () => {
        await this.waitFor(this.input(options))
        await this.driver.fill(this.input(options), value)
      },
    })
  }

  /** Types a date into the input and commits it with Enter */
  enterDate(value: string, options: InputOptions = {}) {
    return this.act({
      name: "enterDate",
      args: [value, ...indexArgs(options)],
      run: async () => {
        await this.waitFor(this.input(options))
        await this.driver.type(value, this.input(options))
        await this.driver.settle()
        await this.driver.press("Enter")
      },
    })
  }

  /** `force` tries disabled and unavailable days too */
  clickDayCell(date: string, options: ClickOptions = {}) {
    return this.act({
      name: "clickDayCell",
      args: [date],
      options,
      run: async (interactionType) =>
        this.press({ target: await this.dayCell(date), interactionType, delay: options.delay, force: options.force }),
    })
  }

  /** Clicks a day spilling over from the next or previous month, which `clickDayCell` leaves out */
  clickOutsideDayCell(date: string, options: ClickOptions = {}) {
    return this.act({
      name: "clickOutsideDayCell",
      args: [date],
      options,
      run: async (interactionType) =>
        this.press({
          target: await this.outsideDayCell(date),
          interactionType,
          delay: options.delay,
          force: options.force,
        }),
    })
  }

  focusDayCell(date: string) {
    return this.act({
      name: "focusDayCell",
      args: [date],
      run: async () => {
        const target = await this.dayCell(date)
        await this.waitFor(target)
        await this.driver.focus(target)
      },
    })
  }

  clickMonthCell(month: number, options: ClickOptions = {}) {
    return this.act({
      name: "clickMonthCell",
      args: [month],
      options,
      run: async (interactionType) =>
        this.press({
          target: await this.monthCell(month),
          interactionType,
          delay: options.delay,
          force: options.force,
        }),
    })
  }

  hoverMonthCell(month: number) {
    return this.act({
      name: "hoverMonthCell",
      args: [month],
      run: async () => {
        const target = await this.monthCell(month)
        await this.waitFor(target)
        await this.driver.hover(target)
      },
    })
  }

  focusMonthCell(month: number) {
    return this.act({
      name: "focusMonthCell",
      args: [month],
      run: async () => {
        const target = await this.monthCell(month)
        await this.waitFor(target)
        await this.driver.focus(target)
      },
    })
  }

  clickYearCell(year: number, options: ClickOptions = {}) {
    return this.act({
      name: "clickYearCell",
      args: [year],
      options,
      run: async (interactionType) =>
        this.press({ target: await this.yearCell(year), interactionType, delay: options.delay, force: options.force }),
    })
  }

  hoverYearCell(year: number) {
    return this.act({
      name: "hoverYearCell",
      args: [year],
      run: async () => {
        const target = await this.yearCell(year)
        await this.waitFor(target)
        await this.driver.hover(target)
      },
    })
  }

  focusYearCell(year: number) {
    return this.act({
      name: "focusYearCell",
      args: [year],
      run: async () => {
        const target = await this.yearCell(year)
        await this.waitFor(target)
        await this.driver.focus(target)
      },
    })
  }

  /** `force` tries a disabled preset too */
  clickPresetTrigger(label: TextMatch, options: ClickOptions & TextMatchOptions = {}) {
    return this.act({
      name: "clickPresetTrigger",
      args: [label],
      options,
      run: (interactionType) =>
        this.press({
          target: this.presetTrigger(label, options),
          interactionType,
          delay: options.delay,
          force: options.force,
        }),
    })
  }

  // Grabbers

  async grabIsOpen() {
    return !!(await this.first(await this.content()))?.visible
  }

  async grabInputValue(options: InputOptions = {}) {
    return (await this.first(this.input(options)))?.value ?? null
  }

  /** The values of a view's shown cells, in order: month numbers or years */
  async grabCellValues(view: "month" | "year") {
    const cells = await this.driver.snapshot(await this.cells(view))
    return cells.filter((el) => el.visible).map((el) => Number(el.attrs["data-value"]))
  }

  private async cellValuesWith(view: DateView, attr: string) {
    const cells = await this.driver.snapshot(await this.cells(view))
    return cells.filter((el) => el.attrs[attr] != null).map((el) => el.attrs["data-value"])
  }

  private seeCellAttr(name: string, args: unknown[], target: () => Promise<Target>, attr: string, expected: boolean) {
    return this.see({
      name,
      args,
      check: async () => {
        const el = await this.first(await target())
        const has = el?.attrs[attr] != null
        return {
          pass: !!el && has === expected,
          actual: el ? `${attr} is ${has ? "set" : "missing"}` : "cell is not rendered",
        }
      },
    })
  }

  // Assertions

  seeContent() {
    return this.see({
      name: "seeContent",
      check: async () => {
        const el = await this.first(await this.content())
        return { pass: !!el?.visible, actual: el ? "content is hidden" : "content is not rendered" }
      },
    })
  }

  dontSeeContent() {
    return this.see({
      name: "dontSeeContent",
      check: async () => ({ pass: !(await this.grabIsOpen()), actual: "content is visible" }),
    })
  }

  /** The table of this view is shown */
  seeView(view: DateView) {
    return this.see({
      name: "seeView",
      args: [view],
      check: async () => ({
        pass: !!(await this.first(await this.table(view)))?.visible,
        actual: `${view} view is hidden`,
      }),
    })
  }

  seeInputValue(value: string, options: InputOptions = {}) {
    return this.see({
      name: "seeInputValue",
      args: [value, ...indexArgs(options)],
      check: async () => {
        const actual = await this.grabInputValue(options)
        return { pass: actual === value, actual: `input value is ${JSON.stringify(actual)}` }
      },
    })
  }

  seeInputIsFocused(options: InputOptions = {}) {
    return this.see({
      name: "seeInputIsFocused",
      args: indexArgs(options),
      check: async () => ({ pass: !!(await this.first(this.input(options)))?.focused, actual: "input is not focused" }),
    })
  }

  dontSeeInputIsFocused(options: InputOptions = {}) {
    return this.see({
      name: "dontSeeInputIsFocused",
      args: indexArgs(options),
      check: async () => ({ pass: !(await this.first(this.input(options)))?.focused, actual: "input is focused" }),
    })
  }

  /** The input's text was committed but can't be selected, or the picker is invalid */
  seeInputIsInvalid(options: InputOptions = {}) {
    return this.see({
      name: "seeInputIsInvalid",
      args: indexArgs(options),
      check: async () => ({
        pass: (await this.first(this.input(options)))?.attrs["aria-invalid"] === "true",
        actual: "input isn't invalid",
      }),
    })
  }

  dontSeeInputIsInvalid(options: InputOptions = {}) {
    return this.see({
      name: "dontSeeInputIsInvalid",
      args: indexArgs(options),
      check: async () => {
        const input = await this.first(this.input(options))
        return { pass: input != null && input.attrs["aria-invalid"] !== "true", actual: "input is invalid" }
      },
    })
  }

  /** There's nothing to step back to before `min` */
  seePreviousTriggerIsDisabled({ view = "day" }: ViewOptions = {}) {
    return this.see({
      name: "seePreviousTriggerIsDisabled",
      args: view === "day" ? [] : [{ view }],
      check: async () => ({
        pass: !!(await this.first(await this.stepTrigger("previous", view)))?.disabled,
        actual: "previous trigger is enabled",
      }),
    })
  }

  /** There's nothing to step forward to after `max` */
  seeNextTriggerIsDisabled({ view = "day" }: ViewOptions = {}) {
    return this.see({
      name: "seeNextTriggerIsDisabled",
      args: view === "day" ? [] : [{ view }],
      check: async () => ({
        pass: !!(await this.first(await this.stepTrigger("next", view)))?.disabled,
        actual: "next trigger is enabled",
      }),
    })
  }

  seeTriggerIsInvalid() {
    return this.see({
      name: "seeTriggerIsInvalid",
      check: async () => ({
        pass: (await this.first(this.trigger))?.attrs["data-invalid"] != null,
        actual: "trigger is valid",
      }),
    })
  }

  dontSeeTriggerIsInvalid() {
    return this.see({
      name: "dontSeeTriggerIsInvalid",
      check: async () => {
        const el = await this.first(this.trigger)
        return {
          pass: !!el && el.attrs["data-invalid"] == null,
          actual: el ? "trigger is invalid" : "trigger is not rendered",
        }
      },
    })
  }

  /** The name assistive technology reads for a view's table, like "June 2025" */
  seeTableName(name: string, { view = "day" }: ViewOptions = {}) {
    return this.see({
      name: "seeTableName",
      args: view === "day" ? [name] : [name, { view }],
      check: async () => {
        const actual = (await this.first(await this.table(view)))?.attrs["aria-label"]
        return { pass: actual === name, actual: `table name is ${JSON.stringify(actual)}` }
      },
    })
  }

  /** The day's own month is in view */
  seeDayCell(date: string) {
    return this.see({
      name: "seeDayCell",
      args: [date],
      check: async () => ({
        pass: !!(await this.first(await this.dayCell(date)))?.visible,
        actual: "day is not in view",
      }),
    })
  }

  seeDayCellIsFocused(date: string) {
    return this.see({
      name: "seeDayCellIsFocused",
      args: [date],
      check: async () => {
        const el = await this.first(await this.dayCell(date))
        return { pass: !!el?.focused, actual: el ? "day is not focused" : "day is not rendered" }
      },
    })
  }

  seeDayCellIsSelected(date: string) {
    return this.seeCellAttr("seeDayCellIsSelected", [date], () => this.dayCell(date), "data-selected", true)
  }

  dontSeeDayCellIsSelected(date: string) {
    return this.seeCellAttr("dontSeeDayCellIsSelected", [date], () => this.dayCell(date), "data-selected", false)
  }

  /** The day is in the tab order */
  seeDayCellIsTabbable(date: string) {
    return this.see({
      name: "seeDayCellIsTabbable",
      args: [date],
      check: async () => {
        const tabIndex = (await this.first(await this.dayCell(date)))?.attrs.tabindex
        return { pass: tabIndex === "0", actual: `tabindex=${tabIndex}` }
      },
    })
  }

  dontSeeDayCellIsTabbable(date: string) {
    return this.see({
      name: "dontSeeDayCellIsTabbable",
      args: [date],
      check: async () => {
        const tabIndex = (await this.first(await this.dayCell(date)))?.attrs.tabindex
        return { pass: tabIndex === "-1", actual: `tabindex=${tabIndex}` }
      },
    })
  }

  /** The day is unavailable: it can't be chosen, yet isn't disabled */
  seeDayCellIsUnavailable(date: string) {
    return this.see({
      name: "seeDayCellIsUnavailable",
      args: [date],
      check: async () => {
        const attrs = (await this.first(await this.dayCell(date)))?.attrs ?? {}
        const pass =
          attrs["data-unavailable"] != null && attrs["aria-disabled"] === "true" && attrs["data-disabled"] == null
        return { pass, actual: JSON.stringify(attrs) }
      },
    })
  }

  /** The day can end the range being picked */
  seeDayCellCanEndRange(date: string) {
    return this.seeCellAttr("seeDayCellCanEndRange", [date], () => this.dayCell(date), "data-selectable", true)
  }

  /** The day is available, but a range ending on it would span an unavailable day */
  dontSeeDayCellCanEndRange(date: string) {
    return this.see({
      name: "dontSeeDayCellCanEndRange",
      args: [date],
      check: async () => {
        const attrs = (await this.first(await this.dayCell(date)))?.attrs ?? {}
        const pass =
          attrs["aria-disabled"] === "true" && attrs["data-unavailable"] == null && attrs["data-disabled"] == null
        return { pass, actual: JSON.stringify(attrs) }
      },
    })
  }

  seeDayCellIsRangeStart(date: string) {
    return this.seeCellAttr("seeDayCellIsRangeStart", [date], () => this.dayCell(date), "data-range-start", true)
  }

  seeDayCellIsInHoverRange(date: string) {
    return this.seeCellAttr("seeDayCellIsInHoverRange", [date], () => this.dayCell(date), "data-in-hover-range", true)
  }

  /** No day previews a range */
  dontSeeHoverRange() {
    return this.see({
      name: "dontSeeHoverRange",
      check: async () => {
        const days = await this.cellValuesWith("day", "data-in-hover-range")
        return { pass: days.length === 0, actual: `hover range is ${JSON.stringify(days)}` }
      },
    })
  }

  /** The months previewing a range, in order */
  seeMonthsInHoverRange(months: number[]) {
    return this.see({
      name: "seeMonthsInHoverRange",
      args: [months],
      check: async () => {
        const actual = (await this.cellValuesWith("month", "data-in-hover-range")).map(Number)
        return {
          pass: JSON.stringify(actual) === JSON.stringify(months),
          actual: `hover range is ${JSON.stringify(actual)}`,
        }
      },
    })
  }

  /** The years previewing a range, in order */
  seeYearsInHoverRange(years: number[]) {
    return this.see({
      name: "seeYearsInHoverRange",
      args: [years],
      check: async () => {
        const actual = (await this.cellValuesWith("year", "data-in-hover-range")).map(Number)
        return {
          pass: JSON.stringify(actual) === JSON.stringify(years),
          actual: `hover range is ${JSON.stringify(actual)}`,
        }
      },
    })
  }

  /** The month has the focus marker: `data-focus` */
  seeMonthCellIsFocused(month: number) {
    return this.seeCellAttr("seeMonthCellIsFocused", [month], () => this.monthCell(month), "data-focus", true)
  }

  seeMonthCellIsDisabled(month: number) {
    return this.seeCellAttr("seeMonthCellIsDisabled", [month], () => this.monthCell(month), "data-disabled", true)
  }

  dontSeeMonthCellIsDisabled(month: number) {
    return this.seeCellAttr("dontSeeMonthCellIsDisabled", [month], () => this.monthCell(month), "data-disabled", false)
  }

  seeMonthCellIsSelected(month: number) {
    return this.seeCellAttr("seeMonthCellIsSelected", [month], () => this.monthCell(month), "data-selected", true)
  }

  dontSeeMonthCellIsSelected(month: number) {
    return this.seeCellAttr("dontSeeMonthCellIsSelected", [month], () => this.monthCell(month), "data-selected", false)
  }

  /** No month is disabled */
  dontSeeDisabledMonthCell() {
    return this.see({
      name: "dontSeeDisabledMonthCell",
      check: async () => {
        const months = await this.cellValuesWith("month", "data-disabled")
        return { pass: months.length === 0, actual: `disabled months are ${JSON.stringify(months)}` }
      },
    })
  }

  /** The year has the focus marker: `data-focus` */
  seeYearCellIsFocused(year: number) {
    return this.seeCellAttr("seeYearCellIsFocused", [year], () => this.yearCell(year), "data-focus", true)
  }

  seeYearCellIsDisabled(year: number) {
    return this.seeCellAttr("seeYearCellIsDisabled", [year], () => this.yearCell(year), "data-disabled", true)
  }

  dontSeeYearCellIsDisabled(year: number) {
    return this.seeCellAttr("dontSeeYearCellIsDisabled", [year], () => this.yearCell(year), "data-disabled", false)
  }

  /** The year is outside the decade in view */
  seeYearCellIsOutsideRange(year: number) {
    return this.seeCellAttr("seeYearCellIsOutsideRange", [year], () => this.yearCell(year), "data-outside-range", true)
  }

  /** No year is disabled */
  dontSeeDisabledYearCell() {
    return this.see({
      name: "dontSeeDisabledYearCell",
      check: async () => {
        const years = await this.cellValuesWith("year", "data-disabled")
        return { pass: years.length === 0, actual: `disabled years are ${JSON.stringify(years)}` }
      },
    })
  }

  seePresetTriggerIsDisabled(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "seePresetTriggerIsDisabled",
      args: [label],
      check: async () => {
        const el = await this.first(this.presetTrigger(label, options))
        return { pass: !!el?.disabled, actual: el ? "preset is enabled" : "preset is not rendered" }
      },
    })
  }

  dontSeePresetTriggerIsDisabled(label: TextMatch, options: TextMatchOptions = {}) {
    return this.see({
      name: "dontSeePresetTriggerIsDisabled",
      args: [label],
      check: async () => {
        const el = await this.first(this.presetTrigger(label, options))
        return { pass: !!el && !el.disabled, actual: el ? "preset is disabled" : "preset is not rendered" }
      },
    })
  }
}
