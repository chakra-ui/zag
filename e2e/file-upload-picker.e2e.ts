import { expect, test } from "./_test"
import { FileUploadModel } from "./models/file-upload.model"

let I: FileUploadModel

test.describe("file-upload / picker", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel(page)
    await I.goto()
  })

  test("the input carries accept, capture, multiple and directory", async () => {
    await I.seeHiddenInputAttribute("multiple", null)
    await I.seeHiddenInputAttribute("capture", null)
    await I.seeHiddenInputAttribute("webkitdirectory", null)

    await I.controls.text("accept", "image/*")
    await I.controls.select("capture", "environment")
    await I.controls.bool("multiple")

    await I.seeHiddenInputAttribute("accept", "image/*")
    await I.seeHiddenInputAttribute("capture", "environment")
    await I.seeHiddenInputAttribute("multiple", "")
  })

  test("a folder picker allows several files", async () => {
    await I.controls.bool("directory")

    await I.seeHiddenInputAttribute("webkitdirectory", "")
    await I.seeHiddenInputAttribute("multiple", "")
  })

  test("the input stays out of the tab order and the accessibility tree", async () => {
    await I.seeHiddenInputAttribute("tabindex", "-1")
    await I.seeHiddenInputAttribute("aria-hidden", "true")
  })

  test("with multiple, chosen files join the list in order", async () => {
    await I.controls.bool("multiple")
    await I.uploadFiles(["a.txt", "b.txt"])
    await I.uploadFiles(["c.txt"])

    await I.seeItems(["a.txt", "b.txt", "c.txt"])
  })

  test("a remove trigger is named after its file", async () => {
    await I.uploadFiles(["a.txt"])
    await expect(I.getRemoveTrigger()).toHaveAccessibleName("Remove a.txt")
  })
})

test.describe("file-upload / upload button", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel(page)
    await I.goto("upload-button")
  })

  test("a trigger alone opens the picker and shows the chosen file", async () => {
    const fileName = I.page.getByTestId("file-name")
    await expect(fileName).toHaveText("No file chosen")

    await I.uploadFiles(["resume.pdf"])

    await expect(fileName).toHaveText("resume.pdf")
  })
})
