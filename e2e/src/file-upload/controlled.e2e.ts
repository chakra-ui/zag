import { FileUploadModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { cancelFilePicker, dropFiles, openFilePicker, seeInputFiles, textFixture, uploadFiles } from "./_files"

let I: FileUploadModel

// The example lists each onFileChange call
function seeChanges(page: Page, changes: string[]) {
  return expect(page.getByTestId("changes").locator("li")).toHaveText(changes)
}

test.describe("file-upload / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel({ page })
    await page.goto("/file-upload/controlled")
  })

  test("choosing a file reports it as accepted by the picker", async ({ page }) => {
    await uploadFiles(page, ["a.txt"])

    await I.seeItems(["a.txt"])
    await seeChanges(page, ["picker +a.txt"])
  })

  test("a new file replaces the one there", async ({ page }) => {
    await uploadFiles(page, ["a.txt"])
    await uploadFiles(page, ["b.txt"])

    await I.seeItems(["b.txt"])
    await seeChanges(page, ["picker +a.txt", "picker -a.txt", "picker +b.txt"])
  })

  test("dropping a file reports it as accepted by a drop", async ({ page }) => {
    await dropFiles(page, [textFixture])

    await I.seeItems(["text.txt"])
    await seeChanges(page, ["drop +text.txt"])
  })

  test("the remove and clear triggers report their reasons", async ({ page, controls }) => {
    await controls.bool("multiple")
    await uploadFiles(page, ["a.txt", "b.txt", "c.txt"])

    await I.clickItemRemoveTrigger()
    await I.seeItems(["b.txt", "c.txt"])

    await I.clickClearTrigger()
    await I.seeItems([])

    await seeChanges(page, ["picker +a.txt,b.txt,c.txt", "remove-trigger -a.txt", "clear-trigger -b.txt,c.txt"])
  })

  test("changing the value from outside updates the list and the input without a callback", async ({ page }) => {
    await uploadFiles(page, ["a.txt"])
    await seeInputFiles(page, ["a.txt"])

    await page.getByRole("button", { name: "Reset state" }).click()

    await I.seeItems([])
    await seeInputFiles(page, [])
    await seeChanges(page, ["picker +a.txt"])
  })

  test("cancelling the picker keeps the chosen file in the input", async ({ page }) => {
    await uploadFiles(page, ["a.txt"])
    await seeInputFiles(page, ["a.txt"])

    await openFilePicker(page)
    await cancelFilePicker(page)

    await I.seeItems(["a.txt"])
    await seeInputFiles(page, ["a.txt"])
  })

  test("a rejected file doesn't stay in the input", async ({ page, controls }) => {
    await controls.text("accept", "image/*")
    await uploadFiles(page, ["a.txt"])

    await I.seeItems([])
    await seeInputFiles(page, [])
  })

  test("choosing the same rejected file again reports it again", async ({ page, controls }) => {
    await controls.text("accept", "image/*")
    await uploadFiles(page, ["a.txt"])
    await uploadFiles(page, ["a.txt"])

    await seeChanges(page, ["picker !a.txt", "picker !a.txt"])
  })
})
