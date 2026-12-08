import { AutoresizeModel } from "../models/autoresize.model"
import { expect, test, type Page } from "../_test"

let I: AutoresizeModel

const goto = (page: Page, url: string) => page.goto(url, { waitUntil: "networkidle" })

async function paste(page: Page, text: string) {
  await page.evaluate((value) => navigator.clipboard.writeText(value), text)
  await page.keyboard.press("ControlOrMeta+v")
}

const seeStateValue = (page: Page, value: string) => expect(page.getByTestId("value")).toHaveText(JSON.stringify(value))

const scrollArea = (page: Page) => page.getByRole("region", { name: "Scroll area" })

const scrollToBottom = (page: Page) =>
  scrollArea(page).evaluate((el) => el.scrollTo({ top: el.scrollHeight, behavior: "instant" }))

const getScrollTop = (page: Page) => scrollArea(page).evaluate((el) => el.scrollTop)

async function seeScrollTopAtLeast(page: Page, value: number) {
  await page.waitForTimeout(100)
  expect(await getScrollTop(page)).toBeGreaterThanOrEqual(value)
}

async function seeScrollsInside(page: Page, label: string) {
  const overflows = await page
    .getByRole("textbox", { name: label })
    .evaluate((el) => el.scrollHeight > el.clientHeight && getComputedStyle(el).overflowY !== "hidden")
  expect(overflows).toBe(true)
}

test.describe("autoresize / basic", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutoresizeModel({ page })
    await goto(page, "/autoresize/basic")
  })

  test("should grow textarea height as content increases", async () => {
    const initialHeight = await I.grabHeight()

    await I.clickTextarea()
    await I.seeTextareaIsFocused()
    await I.type("line1\nline2\nline3\nline4\nline5\nline6")

    await I.seeIsTallerThan({ px: initialHeight + 5 })
  })

  test("should grow textarea height when pasting multiline text", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])

    const initialHeight = await I.grabHeight()

    await I.clickTextarea()
    await I.seeTextareaIsFocused()
    await paste(page, "line1\nline2\nline3\nline4\nline5\nline6")

    await I.seeIsTallerThan({ px: initialHeight + 5 })
  })
})

test.describe("autoresize / controlled", () => {
  test.beforeEach(async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"])
    I = new AutoresizeModel({ page })
    await goto(page, "/autoresize/controlled")
  })

  test("should sync typed value to state", async ({ page }) => {
    await I.clickTextarea()
    await I.seeTextareaIsFocused()
    await I.type("hello")

    await I.seeValue("hello")
    await seeStateValue(page, "hello")
  })

  test("should sync pasted value to state", async ({ page }) => {
    await I.clickTextarea()
    await I.seeTextareaIsFocused()
    await paste(page, "pasted text")

    await I.seeValue("pasted text")
    await seeStateValue(page, "pasted text")
  })

  test("should update value after clear and retype same character", async ({ page, ui }) => {
    await I.clickTextarea()
    await I.seeTextareaIsFocused()
    await I.type("a")
    await seeStateValue(page, "a")

    await ui.clickButton("Clear the field")
    await I.seeValue("")
    await seeStateValue(page, "")

    await I.clickTextarea()
    await I.seeTextareaIsFocused()
    await I.type("a")

    await I.seeValue("a")
    await seeStateValue(page, "a")
  })

  test("should update value after clear and paste same text", async ({ page, ui }) => {
    await I.clickTextarea()
    await I.seeTextareaIsFocused()
    await paste(page, "a")
    await seeStateValue(page, "a")

    await ui.clickButton("Clear the field")
    await I.seeValue("")
    await seeStateValue(page, "")

    await I.clickTextarea()
    await I.seeTextareaIsFocused()
    await paste(page, "a")

    await I.seeValue("a")
    await seeStateValue(page, "a")
  })
})

test.describe("autoresize / scroll", () => {
  let message: AutoresizeModel
  let notes: AutoresizeModel

  test.beforeEach(async ({ page }) => {
    message = new AutoresizeModel({ page, label: "Message" })
    notes = new AutoresizeModel({ page, label: "Notes" })
    await goto(page, "/autoresize/scroll")
  })

  test("keeps the scroll position while growing near the bottom", async ({ page, ui }) => {
    await message.focusTextarea()
    await message.type("one\ntwo\nthree")
    // Typing at the start keeps the caret in view, so the browser doesn't scroll to it and hide a jump
    await ui.moveCaretTo(0)
    await scrollToBottom(page)
    const scrollTop = await getScrollTop(page)

    await message.focusTextarea()
    await message.type("zero\n")
    await seeScrollTopAtLeast(page, scrollTop)

    await message.focusTextarea()
    await message.type("first\n")
    await seeScrollTopAtLeast(page, scrollTop)
  })

  test("shrinks back to its empty height", async () => {
    const emptyHeight = await message.grabHeight()
    await message.focusTextarea()
    await message.type("one\ntwo\nthree")
    await message.seeIsTallerThan({ px: emptyHeight })

    await message.focusTextarea()
    await message.pressKey("ControlOrMeta+a")
    await message.pressKey("Backspace")
    await message.seeHeight({ px: emptyHeight })
  })

  test("shrinks back when the form resets", async ({ ui }) => {
    const emptyHeight = await message.grabHeight()
    await message.focusTextarea()
    await message.type("one\ntwo\nthree")
    await message.seeIsTallerThan({ px: emptyHeight })

    await ui.clickButton("Reset")
    await message.seeHeight({ px: emptyHeight })
  })

  test("stops at a max-height in percent and scrolls inside", async ({ page }) => {
    await notes.focusTextarea()
    await notes.type("1\n2\n3\n4\n5\n6\n7\n8\n9\n10")

    await notes.seeHeight({ px: 150 })
    await seeScrollsInside(page, "Notes")
  })
})
