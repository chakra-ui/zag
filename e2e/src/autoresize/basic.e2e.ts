import { AutoresizeModel } from "../../models/autoresize.model"
import { test, type Page } from "../../_test"

let I: AutoresizeModel

const goto = (page: Page, url: string) => page.goto(url, { waitUntil: "networkidle" })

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

  test("should grow textarea height when pasting multiline text", async () => {
    const initialHeight = await I.grabHeight()

    await I.clickTextarea()
    await I.seeTextareaIsFocused()
    await I.paste("line1\nline2\nline3\nline4\nline5\nline6")

    await I.seeIsTallerThan({ px: initialHeight + 5 })
  })
})
