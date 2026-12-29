import { AutoresizeInputModel } from "../../models/autoresize-input.model"
import { expect, test, type Page } from "../../_test"
import { seeTextFits } from "./_utils"

const boardField = (page: Page) => page.getByRole("textbox", { name: "Board name" })
const teamField = (page: Page) => page.getByRole("textbox", { name: "Team name" })

test.describe("autoresize / input value", () => {
  let board: AutoresizeInputModel
  let team: AutoresizeInputModel

  test.beforeEach(async ({ page }) => {
    board = new AutoresizeInputModel({ page, label: "Board name" })
    team = new AutoresizeInputModel({ page, label: "Team name" })
    await page.goto("/autoresize/input-value", { waitUntil: "networkidle" })
  })

  test("[controlled] grows and shrinks with typing", async ({ page }) => {
    await seeTextFits(boardField(page))
    const initialWidth = await board.grabWidth()

    await board.focusInput()
    await board.pressKey("End")
    await board.type(" for us")
    await board.seeIsWiderThan({ px: initialWidth })
    await expect(boardField(page)).toHaveValue("Roadmap for us")
    await seeTextFits(boardField(page))

    await board.pressKey("Backspace", 7)
    await board.seeWidth({ px: initialWidth })
  })

  test("[controlled] keeps its width when the state refuses the text", async ({ page }) => {
    await seeTextFits(boardField(page))
    const initialWidth = await board.grabWidth()

    await board.focusInput()
    await board.pressKey("End")
    await board.type("12345")
    await expect(boardField(page)).toHaveValue("Roadmap")
    await board.seeWidth({ px: initialWidth })

    await board.type("s")
    await expect(boardField(page)).toHaveValue("Roadmaps")
    await board.seeIsWiderThan({ px: initialWidth })
  })

  test("[controlled] fits a value set from state, then typing after it", async ({ page, ui }) => {
    await seeTextFits(boardField(page))
    const initialWidth = await board.grabWidth()

    await ui.clickButton("Suggest a name")
    await board.seeIsWiderThan({ px: initialWidth })
    await seeTextFits(boardField(page))

    await ui.clickButton("Clear")
    await board.dontSeeIsWiderThan({ px: initialWidth - 1 })

    await board.focusInput()
    await board.type("Roadmap")
    await expect(boardField(page)).toHaveValue("Roadmap")
    await board.seeWidth({ px: initialWidth })
  })

  test("shrinks back when the form resets", async ({ page }) => {
    await seeTextFits(teamField(page))
    const initialWidth = await team.grabWidth()

    await team.fillInput("Design and research")
    await team.seeIsWiderThan({ px: initialWidth })

    // Clicking the button would blur the field, which resizes it too
    await team.resetForm()
    await expect(teamField(page)).toHaveValue("Design")
    await team.seeWidth({ px: initialWidth })
  })

  test("refits when a web font loads", async ({ page }) => {
    await team.fillInput("iiiiiiiiiiiiiiiiiiii")
    await teamField(page).evaluate((el) => (el.style.fontFamily = "LateFont, sans-serif"))
    await team.fillInput("iiiiiiiiiiiiiiiiiiiii")
    await seeTextFits(teamField(page))
    const width = await team.grabWidth()

    // A monospace font makes narrow letters much wider
    await page.evaluate(async () => {
      const source = "local('Courier New'), local('Liberation Mono'), local('DejaVu Sans Mono')"
      const font = new FontFace("LateFont", source)
      document.fonts.add(font)
      await font.load()
    })
    await team.seeIsWiderThan({ px: width + 50 })
    await seeTextFits(teamField(page))
  })
})
