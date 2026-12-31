import { ComboboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let I: ComboboxModel

test.describe("combobox / custom value", () => {
  test.beforeEach(async ({ page }) => {
    I = new ComboboxModel({ page })
    await page.goto("/combobox/custom-value")
  })

  test("Escape and clicking outside keep the typed text", async () => {
    await I.focusInput()
    await I.type("Atlantis")
    await I.pressKey("Escape")
    await I.seeInputValue("Atlantis")
    await I.seeFormValue(["Atlantis"])

    await I.type("!")
    await I.clickOutside()
    await I.seeInputValue("Atlantis!")
    await I.seeFormValue(["Atlantis!"])
  })

  test("closing with the trigger keeps the typed text", async () => {
    await I.focusInput()
    await I.type("mal")
    await I.seeContent()

    await I.clickTrigger()
    await I.dontSeeContent()
    await I.seeInputValue("mal")
    await I.seeFormValue(["mal"])
  })

  test("choosing an item submits its value instead of the text", async () => {
    await I.focusInput()
    await I.type("mal")
    await I.seeFormValue(["mal"])

    await I.clickItem("Malta")
    await I.seeInputValue("Malta")
    await I.seeFormValue(["MT"])
  })

  test("editing a chosen label submits the text", async () => {
    await I.focusInput()
    await I.type("mal")
    await I.clickItem("Malta")
    await I.seeFormValue(["MT"])

    await I.type("x")
    await I.seeFormValue(["Maltax"])
  })
})
