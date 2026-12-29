import { AutoresizeModel } from "../../models/autoresize.model"
import { expect, test } from "../../_test"

let I: AutoresizeModel

test.describe("autoresize / chat composer", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutoresizeModel({ page })
    await page.goto("/autoresize/chat-composer", { waitUntil: "networkidle" })
  })

  test("grows with new lines and shrinks back once sent", async ({ page }) => {
    const emptyHeight = await I.grabHeight()

    await I.focusTextarea()
    await I.type("On my way")
    await I.seeHeight({ px: emptyHeight })

    await I.pressKey("Shift+Enter")
    await I.type("Save me a seat")
    await I.seeIsTallerThan({ px: emptyHeight })

    await I.pressKey("Enter")
    await expect(page.getByRole("listitem").last()).toHaveText("On my way\nSave me a seat")
    await I.seeValue("")
    await I.seeHeight({ px: emptyHeight })
  })
})
