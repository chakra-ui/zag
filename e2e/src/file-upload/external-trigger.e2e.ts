import { FileUploadModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { openFilePicker } from "./_files"

let I: FileUploadModel

test.describe("file-upload / external trigger", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel({ page })
    await page.goto("/file-upload/external-trigger")
  })

  const press = (page: Page, name: string) => page.getByRole("button", { name, exact: true }).click()

  test("api.addFiles checks the files and adds them", async ({ page }) => {
    await press(page, "Add sample")
    await I.seeItems(["sample.txt"])

    await press(page, "Add sample")
    await I.seeItems(["sample.txt"])
  })

  test("api.clearFiles empties the list", async ({ page }) => {
    await press(page, "Add sample")
    await press(page, "Clear")
    await I.seeItems([])
  })

  test("api.openFilePicker opens the picker", async ({ page }) => {
    const chooser = page.waitForEvent("filechooser")
    await press(page, "Open picker")
    expect(await chooser).toBeDefined()
  })

  test("api.focus focuses the trigger", async ({ page }) => {
    await press(page, "Focus")
    await I.seeTriggerIsFocused()
  })
})
