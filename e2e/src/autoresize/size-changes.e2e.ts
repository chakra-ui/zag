import { AutoresizeModel } from "../../models/autoresize.model"
import { test, type Page } from "../../_test"
import { seeTextFits, setValueFromCode } from "./_utils"

const message = (page: Page) => page.getByLabel("Message")

let I: AutoresizeModel

test.describe("autoresize / size changes", () => {
  test.beforeEach(async ({ page }) => {
    I = new AutoresizeModel({ page, label: "Message" })
    await page.goto("/autoresize/scroll", { waitUntil: "networkidle" })
  })

  test("fits a value set from code", async ({ page }) => {
    const emptyHeight = await I.grabHeight()

    await setValueFromCode(message(page), "one\ntwo\nthree\nfour")
    await I.seeIsTallerThan({ px: emptyHeight })
    await seeTextFits(message(page))

    await setValueFromCode(message(page), "")
    await I.seeHeight({ px: emptyHeight })
  })

  test("refits when its width changes", async ({ page }) => {
    await setValueFromCode(message(page), "a sentence long enough to wrap once the field is narrow")
    await seeTextFits(message(page))
    const wideHeight = await I.grabHeight()

    await message(page).evaluate((el) => (el.style.width = "120px"))
    await I.seeIsTallerThan({ px: wideHeight })
    await seeTextFits(message(page))

    await message(page).evaluate((el) => (el.style.width = "100%"))
    await I.seeHeight({ px: wideHeight })
  })

  test("fits text it got while hidden", async ({ page }) => {
    const emptyHeight = await I.grabHeight()

    await message(page).evaluate((el) => (el.style.display = "none"))
    await setValueFromCode(message(page), "one\ntwo\nthree\nfour")

    await message(page).evaluate((el) => (el.style.display = "block"))
    await I.seeIsTallerThan({ px: emptyHeight })
    await seeTextFits(message(page))
  })

  test("refits when its rows or placeholder change", async ({ page }) => {
    const emptyHeight = await I.grabHeight()

    await message(page).evaluate((el) => el.setAttribute("rows", "5"))
    await I.seeIsTallerThan({ px: emptyHeight })

    await message(page).evaluate((el) => el.setAttribute("rows", "2"))
    await I.seeHeight({ px: emptyHeight })

    await message(page).evaluate((el) => el.setAttribute("placeholder", "one\ntwo\nthree\nfour"))
    await I.seeIsTallerThan({ px: emptyHeight })
  })
})
