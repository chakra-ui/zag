import { DateInputModel } from "@zag-js/testing/playwright"
import { test, expect, type Page } from "../../_test"

const seeSelectedValue = (page: Page, value: string) =>
  expect(page.locator(".date-output")).toContainText(`Selected: ${value}`)

const clickOutside = (page: Page) => page.locator("main").click({ position: { x: 10, y: 10 } })

// Unconfirmed text from an input method. An empty `text` cancels it
async function previewComposition(page: Page, text: string) {
  const client = await page.context().newCDPSession(page)
  await client.send("Input.imeSetComposition", { text, selectionStart: text.length, selectionEnd: text.length })
  await client.detach()
}

async function compose(page: Page, text: string) {
  await previewComposition(page, text)
  const client = await page.context().newCDPSession(page)
  await client.send("Input.insertText", { text })
  await client.detach()
}

let I: DateInputModel

async function fillBCDate() {
  await I.clickSegment("day")
  await I.type("15")
  await I.clickSegment("month")
  await I.type("12")
  await I.clickSegment("year")
  await I.type("1")
  await I.pressKey("ArrowDown")
}

test.beforeEach(async ({ page }) => {
  I = new DateInputModel({ page })
  await page.goto("/date-input/basic")
})

test.describe("date-input / AM and PM", () => {
  test.beforeEach(async ({ ui, controls }) => {
    await ui.clickControls()
    await controls.select("granularity", "minute")
    await controls.select("hourCycle", "12")
  })

  test("picks PM from its second letter when AM starts the same", async ({ controls }) => {
    await controls.select("locale", "tr-TR")
    await I.clickSegment("dayPeriod")
    await I.type("ö")
    await I.seeSegmentText("dayPeriod", "ÖÖ")
    await I.seeSegmentIsFocused("dayPeriod")
    await I.type("s")
    await I.seeSegmentText("dayPeriod", "ÖS")
    await I.seeSegmentIsFocused("hour")
  })

  test("composing leaves no stray letters behind", async ({ controls, page }) => {
    await controls.select("locale", "ko-KR")
    await I.clickSegment("dayPeriod")
    await compose(page, "오")
    await I.seeSegmentText("dayPeriod", "오전")
    await I.seeSegmentIsFocused("dayPeriod")
    await compose(page, "전")
    await I.seeSegmentIsFocused("hour")
    await I.seeSegmentText("dayPeriod", "오전")

    await I.clickSegment("dayPeriod")
    await compose(page, "오")
    await compose(page, "후")
    await I.seeSegmentIsFocused("hour")
    await I.seeSegmentText("dayPeriod", "오후")
  })

  test("an unconfirmed composition changes nothing", async ({ controls, page }) => {
    await controls.select("locale", "ko-KR")
    await I.clickSegment("dayPeriod")
    await previewComposition(page, "오후")
    await I.seeSegmentIsFocused("dayPeriod")
    await previewComposition(page, "")
    await I.seeSegmentText("dayPeriod", "오전")
    await I.seeSegmentIsFocused("dayPeriod")
  })
})

test.describe("date-input / digits", () => {
  test("committing a composed digit enters it once", async ({ page }) => {
    await I.clickSegment("month")
    await compose(page, "1")
    await I.seeSegmentText("month", "1")
    await I.seeSegmentIsFocused("month")
    await compose(page, "2")
    await I.seeSegmentText("month", "12")
    await I.seeSegmentIsFocused("day")
  })

  test("cancelling a composed digit keeps the month", async ({ page }) => {
    await I.clickSegment("month")
    await previewComposition(page, "2")
    await previewComposition(page, "")
    await I.seeSegmentIsPlaceholder("month")
    await I.seeSegmentText("month", "mm")
    await I.seeSegmentIsFocused("month")
  })
})

test.describe("date-input / era", () => {
  test("ArrowUp shows AD until focus leaves it", async ({ page }) => {
    await fillBCDate()
    await I.clickSegment("era")
    await I.pressKey("ArrowUp")
    await I.seeSegmentText("era", "AD")
    await I.seeSegmentIsFocused("era")
    await seeSelectedValue(page, "12/15/1")

    await I.pressKey("ArrowLeft")
    await I.seeSegmentIsFocused("year")
    await I.dontSeeSegment("era")
  })

  test("Backspace keeps BC and focus", async () => {
    await fillBCDate()
    await I.clickSegment("era")
    await I.pressKey("Backspace")
    await I.seeSegmentText("era", "BC")
    await I.seeSegmentIsFocused("era")
  })
})

test.describe("date-input / era in front", () => {
  test.beforeEach(async ({ ui, controls }) => {
    await ui.clickControls()
    await controls.select("locale", "zh-CN")
    await fillBCDate()
  })

  test("the year keeps focus when the era comes and goes", async () => {
    await I.seeSegmentText("era", "公元前")
    await I.seeSegmentIsFocused("year")
    await I.pressKey("ArrowUp")
    await I.dontSeeSegment("era")
    await I.seeSegmentIsFocused("year")
  })

  test("typing BC in full keeps BC", async () => {
    await I.clickSegment("era")
    await I.type("公元")
    await I.seeSegmentText("era", "公元")
    await I.seeSegmentIsFocused("era")
    await I.type("前")
    await I.seeSegmentText("era", "公元前")
    await I.seeSegmentIsFocused("year")
  })

  test("typing AD switches to it on blur", async ({ page }) => {
    await I.clickSegment("era")
    await I.type("公元")
    await clickOutside(page)
    await I.dontSeeSegment("era")
    await seeSelectedValue(page, "1/12/15")
  })

  test("Backspace after typing AD goes back to BC", async ({ page }) => {
    await I.clickSegment("era")
    await I.type("公元")
    await I.seeSegmentText("era", "公元")
    await I.pressKey("Backspace")
    await I.seeSegmentText("era", "公元前")
    await I.seeSegmentIsFocused("era")
    await clickOutside(page)
    await I.dontSeeControlIsFocused()
    await seeSelectedValue(page, "0/12/15")
  })

  test("cancelling a composition keeps BC", async ({ page }) => {
    await I.clickSegment("era")
    await previewComposition(page, "公元")
    await previewComposition(page, "")
    await I.seeSegmentText("era", "公元前")
    await clickOutside(page)
    await I.dontSeeControlIsFocused()
    await seeSelectedValue(page, "0/12/15")
  })
})
