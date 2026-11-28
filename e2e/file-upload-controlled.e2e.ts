import { test } from "./_test"
import path from "node:path"
import { FileUploadModel } from "./models/file-upload.model"

let I: FileUploadModel

test.describe("file-upload / controlled", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel(page)
    await I.goto("controlled")
  })

  test("choosing a file reports it as added by the picker", async () => {
    await I.uploadFiles(["a.txt"])

    await I.seeItems(["a.txt"])
    await I.seeChanges(["picker +a.txt -"])
  })

  test("a new file replaces the one there, in one change", async () => {
    await I.uploadFiles(["a.txt"])
    await I.uploadFiles(["b.txt"])

    await I.seeItems(["b.txt"])
    await I.seeChanges(["picker +a.txt -", "picker +b.txt -a.txt"])
  })

  test("dropping a file reports it as added by a drop", async () => {
    await I.dropFiles([path.join(__dirname, "fixtures/text.txt")])

    await I.seeItems(["text.txt"])
    await I.seeChanges(["drop +text.txt -"])
  })

  test("the remove and clear triggers report their reasons", async () => {
    await I.controls.bool("multiple")
    await I.uploadFiles(["a.txt", "b.txt", "c.txt"])

    await I.removeFileAt(0)
    await I.seeItems(["b.txt", "c.txt"])

    await I.clickClearTrigger()
    await I.seeItems([])

    await I.seeChanges(["picker +a.txt,b.txt,c.txt -", "remove-trigger + -a.txt", "clear-trigger + -b.txt,c.txt"])
  })

  test("changing the value from outside updates the list and the input without a change", async () => {
    await I.uploadFiles(["a.txt"])
    await I.seeInputFiles(["a.txt"])

    await I.page.getByRole("button", { name: "Reset state" }).click()

    await I.seeItems([])
    await I.seeInputFiles([])
    await I.seeChanges(["picker +a.txt -"])
  })

  test("cancelling the picker keeps the chosen file in the input", async () => {
    await I.uploadFiles(["a.txt"])
    await I.seeInputFiles(["a.txt"])

    await I.openFilePicker()
    await I.cancelFilePicker()

    await I.seeItems(["a.txt"])
    await I.seeInputFiles(["a.txt"])
  })

  test("a rejected file doesn't stay in the input", async () => {
    await I.controls.text("accept", "image/*")
    await I.uploadFiles(["a.txt"])

    await I.seeItems([])
    await I.seeInputFiles([])
  })

  test("choosing the same rejected file again reports it again", async () => {
    await I.controls.text("accept", "image/*")
    await I.uploadFiles(["a.txt"])
    await I.uploadFiles(["a.txt"])

    await I.seeChanges(["picker + -", "picker + -"])
  })
})
