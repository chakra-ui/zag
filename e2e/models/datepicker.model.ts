import {
  getLocalTimeZone,
  parseDate,
  today,
  startOfMonth,
  endOfMonth,
  DateFormatter,
  CalendarDate,
} from "@internationalized/date"
import { type Page, expect } from "@playwright/test"
import { a11y, part } from "../_utils"
import { Model } from "./model"

interface DayCellOptions {
  current?: string
  step?: number
}

function interpret(date: CalendarDate) {
  const timeZone = getLocalTimeZone()
  const nativeDate = date.toDate(getLocalTimeZone())

  // same formatter as datepicker machine
  const ft = new DateFormatter("en", {
    timeZone: timeZone,
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })

  return {
    native: nativeDate,
    iso: nativeDate.toISOString().split("T")[0],
    formatted: ft.format(nativeDate),
  }
}

export class DatePickerModel extends Model {
  constructor(public page: Page) {
    super(page)
  }

  checkAccessibility() {
    return a11y(this.page, "[data-part=content]")
  }

  private today() {
    return today(getLocalTimeZone())
  }

  getDate(opts: { day?: number; month?: number; year?: number }) {
    return interpret(this.today().set(opts))
  }

  goto(url = "/date-picker/basic") {
    return this.page.goto(url)
  }

  get trigger() {
    return this.page.locator("[data-scope=date-picker][data-part=trigger]")
  }

  getInput(index = 0) {
    const selector = `[data-scope=date-picker][data-part=input][data-index="${index}"]`
    return this.page.locator(selector)
  }

  get content() {
    return this.page.locator("[data-scope=date-picker][data-part=content]")
  }

  get monthSelect() {
    return this.page.locator("[data-scope=date-picker][data-part=month-select]")
  }

  get yearSelect() {
    return this.page.locator("[data-scope=date-picker][data-part=year-select]")
  }

  get prevTrigger() {
    return this.page.locator("[data-scope=date-picker][data-part=prev-trigger]")
  }

  get nextTrigger() {
    return this.page.locator("[data-scope=date-picker][data-part=next-trigger]")
  }

  get table() {
    return this.page.locator("[data-scope=date-picker][data-part=table]")
  }

  tableForView(view: "day" | "month" | "year") {
    return this.page.locator(`[data-scope=date-picker][data-part=table][data-view=${view}]`)
  }

  get clearTrigger() {
    return this.page.locator("[data-scope=date-picker][data-part=clear-trigger]")
  }

  async pasteInInput(text: string) {
    await this.page.evaluate((text) => navigator.clipboard.writeText(text), text)
    await this.focusInput()
    await this.page.keyboard.press("ControlOrMeta+V")
  }

  clickClearTrigger() {
    return this.clearTrigger.click()
  }

  get todayCell() {
    // Multi-month calendars can render "today" twice (current month + outside-range spillover).
    return this.page.locator(
      "[data-scope=date-picker][data-part=table-cell-trigger][data-today]:not([data-outside-range])",
    )
  }

  get firstDayCell() {
    const start = startOfMonth(this.today())
    return this.page.locator(
      `${part("table-cell-trigger")}[data-view=day][data-value="${start.toString()}"]:not([data-outside-range])`,
    )
  }

  get lastDayCell() {
    const end = endOfMonth(this.today())
    return this.page.locator(
      `${part("table-cell-trigger")}[data-view=day][data-value="${end.toString()}"]:not([data-outside-range])`,
    )
  }

  get notTodayCell() {
    const t = this.today()
    const other = t.day === 1 ? t.add({ days: 1 }) : t.subtract({ days: 1 })
    return this.page.locator(
      `${part("table-cell-trigger")}[data-view=day][data-value="${other.toString()}"]:not([data-outside-range])`,
    )
  }

  private getViewCell(view: "day" | "month" | "year", value: string | number) {
    return this.page
      .locator(`[data-scope=date-picker][data-part=table-cell-trigger][data-view=${view}]`)
      .filter({ hasText: value.toString() })
      .first()
  }

  getNextDayCell(opts: DayCellOptions = {}) {
    const { current, step = 1 } = opts
    const now = current ? parseDate(current) : this.today()
    const next = now.add({ days: step })
    return this.page.locator(
      `${part("table-cell-trigger")}[data-view=day][data-value="${next.toString()}"]:not([data-outside-range])`,
    )
  }

  getPrevDayCell(opts: DayCellOptions = {}) {
    const { current, step = 1 } = opts
    const now = current ? parseDate(current) : this.today()
    const prev = now.add({ days: -1 * step })
    return this.page.locator(
      `${part("table-cell-trigger")}[data-view=day][data-value="${prev.toString()}"]:not([data-outside-range])`,
    )
  }

  getDayCell(value: string | number) {
    return this.getViewCell("day", value)
  }

  getMonthCell(value: string | number) {
    return this.getViewCell("month", value)
  }

  getYearCell(value: string | number) {
    return this.getViewCell("year", value)
  }

  clickTrigger() {
    return this.trigger.click()
  }

  type(value: string, index = 0) {
    return this.getInput(index).pressSequentially(value)
  }

  focusInput(index = 0) {
    return this.getInput(index).focus()
  }

  selectInput(index = 0) {
    return this.getInput(index).selectText()
  }

  /** Enter in one input, then focus another in the same task */
  commitInputAndFocus(from: number, to: number) {
    return this.page.evaluate(
      ([from, to]) => {
        const input = (index: number) =>
          document.querySelector<HTMLInputElement>(`[data-scope=date-picker][data-part=input][data-index="${index}"]`)!
        input(from).dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }))
        input(to).focus()
      },
      [from, to],
    )
  }

  async clearInput(index = 0) {
    await this.focusInput(index)
    await this.pressKey("ControlOrMeta+A")
    await this.pressKey("Backspace")
  }

  seeContent() {
    return expect(this.content).toBeVisible()
  }

  dontSeeContent() {
    return expect(this.content).not.toBeVisible()
  }

  clickTodayCell() {
    return this.todayCell.click()
  }

  clickDayCell(value: string | number) {
    return this.getDayCell(value).click()
  }

  selectMonth(value: string) {
    return this.page.selectOption("[data-scope=date-picker][data-part=month-select]", value)
  }

  async waitForCalendarRender() {
    // Wait for calendar table to be visible and stable
    await this.table.waitFor({ state: "visible" })
    await this.page.waitForTimeout(100) // Small delay for rendering
  }

  getCurrentMonthDayCells() {
    // Only get cells that belong to the current month (not previous/next month spillover)
    return this.page.locator(
      "[data-scope=date-picker][data-part=table-cell-trigger][data-view=day]:not([data-outside-range])",
    )
  }

  async clickOutsideToBlur() {
    // Click on a safe area to blur the input
    await this.page.locator("main").click({ position: { x: 10, y: 10 } })
  }

  seeTodayCellIsFocused() {
    return expect(this.todayCell).toBeFocused()
  }

  seePrevDayCellIsFocused(opts?: DayCellOptions) {
    return expect(this.getPrevDayCell(opts)).toBeFocused()
  }

  seeNextDayCellIsFocused(opts?: DayCellOptions) {
    return expect(this.getNextDayCell(opts)).toBeFocused()
  }

  seeFirstDayCellIsFocused() {
    return expect(this.firstDayCell).toBeFocused()
  }

  seeLastDayCellIsFocused() {
    return expect(this.lastDayCell).toBeFocused()
  }

  seeInputHasValue(value: string, index?: number) {
    return expect(this.getInput(index)).toHaveValue(value)
  }

  seeInputIsFocused(index?: number) {
    return expect(this.getInput(index)).toBeFocused()
  }

  seeInputIsNotFocused(index?: number) {
    return expect(this.getInput(index)).not.toBeFocused()
  }

  seeSelectedValue(value: string) {
    return expect(this.page.locator(".date-output")).toContainText(`Selected: ${value}`)
  }

  seeFocusedValue(value: string) {
    return expect(this.page.locator(".date-output")).toContainText(`Focused: ${value}`)
  }

  private cellsForView(view: "day" | "month" | "year") {
    return this.page.locator(`${part("table-cell-trigger")}[data-view=${view}]`)
  }

  private getCellByValue(view: "day" | "month" | "year", value: number) {
    return this.page.locator(`${part("table-cell-trigger")}[data-view=${view}][data-value="${value}"]`)
  }

  /** The values rendered for a view, in DOM order. Hidden views are excluded. */
  private getVisibleCellValues(view: "day" | "month" | "year") {
    return this.page.evaluate(
      (v) =>
        [...document.querySelectorAll(`[data-part="table-cell-trigger"][data-view="${v}"]`)]
          .filter((el) => (el as HTMLElement).offsetParent !== null)
          .map((el) => Number(el.getAttribute("data-value"))),
      view,
    )
  }

  /** The values carrying `attr`, in DOM order. */
  private getCellValuesWithAttr(view: "day" | "month" | "year", attr: string) {
    return this.page.evaluate(
      ({ v, name }) =>
        [...document.querySelectorAll(`[data-part="table-cell-trigger"][data-view="${v}"]`)]
          .filter((el) => el.hasAttribute(name))
          .map((el) => Number(el.getAttribute("data-value"))),
      { v: view, name: attr },
    )
  }

  /** The next trigger carries no `data-view`, only an id suffix. */
  private clickNextFor(view: "month" | "year") {
    return this.page.locator(`${part("next-trigger")}[id$="next:${view}"]`).click()
  }

  // ---- year view

  getYearCellByValue(year: number) {
    return this.getCellByValue("year", year)
  }

  getVisibleYears() {
    return this.getVisibleCellValues("year")
  }

  clickYearCell(year: number) {
    return this.getYearCellByValue(year).click()
  }

  hoverYearCell(year: number) {
    return this.getYearCellByValue(year).hover()
  }

  focusFirstYearCell() {
    return this.cellsForView("year").first().focus()
  }

  clickNextDecade() {
    return this.clickNextFor("year")
  }

  seeYearCellIsFocused(year: number) {
    return expect(this.getYearCellByValue(year)).toHaveAttribute("data-focus", "")
  }

  seeYearCellIsDisabled(year: number) {
    return expect(this.getYearCellByValue(year)).toHaveAttribute("data-disabled", "")
  }

  dontSeeYearCellIsDisabled(year: number) {
    return expect(this.getYearCellByValue(year)).not.toHaveAttribute("data-disabled", "")
  }

  seeYearCellIsOutsideRange(year: number) {
    return expect(this.getYearCellByValue(year)).toHaveAttribute("data-outside-range", "")
  }

  async seeNoDisabledYearCells() {
    expect(await this.getCellValuesWithAttr("year", "data-disabled")).toEqual([])
  }

  async seeYearsInHoverRange(years: number[]) {
    expect(await this.getCellValuesWithAttr("year", "data-in-hover-range")).toEqual(years)
  }

  // ---- month view

  getMonthCellByValue(month: number) {
    return this.getCellByValue("month", month)
  }

  getVisibleMonths() {
    return this.getVisibleCellValues("month")
  }

  clickMonthCell(month: number) {
    return this.getMonthCellByValue(month).click()
  }

  hoverMonthCell(month: number) {
    return this.getMonthCellByValue(month).hover()
  }

  focusFirstMonthCell() {
    return this.cellsForView("month").first().focus()
  }

  clickNextYear() {
    return this.clickNextFor("month")
  }

  seeMonthCellIsFocused(month: number) {
    return expect(this.getMonthCellByValue(month)).toHaveAttribute("data-focus", "")
  }

  seeMonthCellIsDisabled(month: number) {
    return expect(this.getMonthCellByValue(month)).toHaveAttribute("data-disabled", "")
  }

  dontSeeMonthCellIsDisabled(month: number) {
    return expect(this.getMonthCellByValue(month)).not.toHaveAttribute("data-disabled", "")
  }

  async seeNoDisabledMonthCells() {
    expect(await this.getCellValuesWithAttr("month", "data-disabled")).toEqual([])
  }

  async seeMonthsInHoverRange(months: number[]) {
    expect(await this.getCellValuesWithAttr("month", "data-in-hover-range")).toEqual(months)
  }

  getDayCellByValue(value: string) {
    return this.page.locator(`${part("table-cell-trigger")}[data-view=day][data-value="${value}"]`)
  }

  seeDayCellIsFocused(value: string) {
    return expect(this.getDayCellByValue(value)).toBeFocused()
  }
}
