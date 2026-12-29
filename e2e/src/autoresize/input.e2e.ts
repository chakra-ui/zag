import { AutoresizeInputModel } from "../../models/autoresize-input.model"
import { test, type Page } from "../../_test"
import { seeTextFits, setValueFromCode } from "./_utils"

const input = (page: Page) => page.getByRole("textbox", { name: "Board name" })

let I: AutoresizeInputModel

test.describe("autoresize / input", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutoresizeInputModel({ page })
    await page.goto("/autoresize/input-width", { waitUntil: "networkidle" })
  })

  test("fits its initial text, then grows and shrinks with typing", async ({ page }) => {
    await seeTextFits(input(page))
    const initialWidth = await I.grabWidth()

    await I.focusInput()
    await I.pressKey("End")
    await I.type("sss")
    await I.seeIsWiderThan({ px: initialWidth })
    await seeTextFits(input(page))

    await I.pressKey("Backspace", 3)
    await I.seeWidth({ px: initialWidth })
  })

  test("fits spaces and markup as plain text", async ({ page }) => {
    const initialWidth = await I.grabWidth()

    await I.fillInput("a                                        b")
    await I.seeIsWiderThan({ px: initialWidth })
    await seeTextFits(input(page))

    await I.fillInput("<b>bold</b> & more")
    await seeTextFits(input(page))
  })

  test("fits a value set from code", async ({ page }) => {
    const initialWidth = await I.grabWidth()

    await setValueFromCode(input(page), "Roadmap for the whole team")
    await I.seeIsWiderThan({ px: initialWidth })
    await seeTextFits(input(page))

    await setValueFromCode(input(page), "Roadmap")
    await I.seeWidth({ px: initialWidth })
  })

  test("fits its placeholder while empty", async ({ page }) => {
    await I.fillInput("")
    const emptyWidth = await I.grabWidth()

    await input(page).evaluate((el) => el.setAttribute("placeholder", "Name this board for your team"))
    await I.seeIsWiderThan({ px: emptyWidth + 50 })
  })

  test("fits a placeholder with its own font size", async ({ page }) => {
    await I.fillInput("")
    await input(page).evaluate((el) => el.setAttribute("placeholder", "Name this board for your team"))
    await I.seeIsWiderThan({ px: 200 })
    const width = await I.grabWidth()

    await page.addStyleTag({ content: "input::placeholder { font-size: 40px }" })
    await I.fillInput("a")
    await I.fillInput("")
    await I.seeIsWiderThan({ px: width + 50 })
  })

  test("fits text with word spacing", async ({ page }) => {
    await input(page).evaluate((el) => (el.style.wordSpacing = "20px"))

    await I.fillInput("one two three four")
    await seeTextFits(input(page))
  })
})
