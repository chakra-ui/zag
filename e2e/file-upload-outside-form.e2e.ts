import { expect, test } from "./_test"
import { FileUploadModel } from "./models/file-upload.model"

let I: FileUploadModel

test.describe("file-upload / outside a form", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel(page)
    await I.goto("outside-form")
  })

  const submit = () => I.page.getByRole("button", { name: "Send" }).click()
  const disableFieldset = () => I.page.getByRole("checkbox", { name: "Disable fieldset" }).check()

  test("the form attribute links the input to the form", async () => {
    await I.seeHiddenInputAttribute("form", "application")

    await I.uploadFiles(["a.txt"])
    await submit()

    await expect(I.page.getByTestId("submitted")).toHaveText("a.txt")
  })

  test("resetting the linked form clears the files", async () => {
    await I.uploadFiles(["a.txt"])
    await I.page.getByRole("button", { name: "Reset" }).click()
    await I.seeItems([])
  })

  test("a disabled fieldset disables the file upload", async () => {
    await disableFieldset()

    await I.seeTriggerIsDisabled()
    await expect(I.getDropzone()).toHaveAttribute("data-disabled", "")
  })

  test("a disabled fieldset takes no drops", async () => {
    await disableFieldset()
    await I.seeTriggerIsDisabled()
    await I.dropFiles([{ name: "a.txt" }])
    await I.seeItems([])
  })
})
