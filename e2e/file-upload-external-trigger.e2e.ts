import { expect, test } from "./_test"
import { FileUploadModel } from "./models/file-upload.model"

let I: FileUploadModel

test.describe("file-upload / external trigger", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel(page)
    await I.goto("external-trigger")
  })

  const press = (name: string) => I.page.getByRole("button", { name, exact: true }).click()

  test("api.addFiles checks the files and adds them", async () => {
    await press("Add sample")
    await I.seeItems(["sample.txt"])

    await press("Add sample")
    await I.seeItems(["sample.txt"])
  })

  test("api.clearFiles empties the list", async () => {
    await press("Add sample")
    await press("Clear")
    await I.seeItems([])
  })

  test("api.openFilePicker opens the picker", async () => {
    const chooser = I.page.waitForEvent("filechooser")
    await press("Open picker")
    expect(await chooser).toBeDefined()
  })

  test("api.focus focuses the trigger", async () => {
    await press("Focus")
    await I.seeTriggerIsFocused()
  })
})
