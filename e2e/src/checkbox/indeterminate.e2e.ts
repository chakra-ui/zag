import { CheckboxModel } from "@zag-js/testing/playwright"
import { test } from "../../_test"

let all: CheckboxModel
let cheese: CheckboxModel
let mushrooms: CheckboxModel
let olives: CheckboxModel

test.describe("checkbox / indeterminate", () => {
  test.beforeEach(async ({ page }) => {
    all = new CheckboxModel({ page, text: "All toppings" })
    cheese = new CheckboxModel({ page, text: "Cheese" })
    mushrooms = new CheckboxModel({ page, text: "Mushrooms" })
    olives = new CheckboxModel({ page, text: "Olives" })
    await page.goto("/checkbox/indeterminate")
  })

  test("is indeterminate while some children are checked", async () => {
    await cheese.seeIsChecked()
    await all.seeIsIndeterminate()
    await all.seeIndicator()
  })

  test("a click checks every child, and another unchecks them", async () => {
    await all.click()
    await all.seeIsChecked()
    await cheese.seeIsChecked()
    await mushrooms.seeIsChecked()
    await olives.seeIsChecked()

    await all.click()
    await all.seeIsUnchecked()
    await cheese.seeIsUnchecked()
    await mushrooms.seeIsUnchecked()
    await olives.seeIsUnchecked()
  })

  test("Space checks every child", async () => {
    await all.focus()

    await all.pressKey("Space")
    await all.seeIsChecked()
    await mushrooms.seeIsChecked()
    await olives.seeIsChecked()
  })

  test("follows its children", async () => {
    await mushrooms.check()
    await all.seeIsIndeterminate()

    await olives.check()
    await all.seeIsChecked()

    await cheese.uncheck()
    await all.seeIsIndeterminate()

    await mushrooms.uncheck()
    await olives.uncheck()
    await all.seeIsUnchecked()
  })
})
