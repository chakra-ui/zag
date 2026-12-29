import { AutoresizeModel } from "../../models/autoresize.model"
import { expect, test, type Page } from "../../_test"

const goto = (page: Page, url: string) => page.goto(url, { waitUntil: "networkidle" })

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
