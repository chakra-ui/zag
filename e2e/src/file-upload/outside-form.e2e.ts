import { FileUploadModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { dropFiles, seeHiddenInputAttribute, uploadFiles } from "./_files"

let I: FileUploadModel

test.describe("file-upload / outside a form", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel({ page })
    await page.goto("/file-upload/outside-form")
  })

  const submit = (page: Page) => page.getByRole("button", { name: "Send" }).click()
  const disableFieldset = (page: Page) => page.getByRole("checkbox", { name: "Disable fieldset" }).check()

  test("the form attribute links the input to the form", async ({ page }) => {
    await seeHiddenInputAttribute(page, "form", "application")

    await uploadFiles(page, ["a.txt"])
    await submit(page)

    await expect(page.getByTestId("submitted")).toHaveText("a.txt")
  })

  test("resetting the linked form clears the files", async ({ page }) => {
    await uploadFiles(page, ["a.txt"])
    await page.getByRole("button", { name: "Reset" }).click()
    await I.seeItems([])
  })

  test("a disabled fieldset disables the file upload", async ({ page }) => {
    await disableFieldset(page)

    await I.seeTriggerIsDisabled()
    await expect(page.locator("[data-file-upload-dropzone]").first()).toHaveAttribute("data-disabled", "")
  })

  test("a disabled fieldset takes no drops", async ({ page }) => {
    await disableFieldset(page)
    await I.seeTriggerIsDisabled()
    await dropFiles(page, [{ name: "a.txt" }])
    await I.seeItems([])
  })
})
