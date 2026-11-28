import { expect, test } from "./_test"
import { FileUploadModel } from "./models/file-upload.model"

let I: FileUploadModel

test.describe("file-upload / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel(page)
    await I.goto("form")
  })

  const submit = () => I.page.getByRole("button", { name: "Send" }).click()
  const seeSubmitted = (names: string) => expect(I.page.getByTestId("submitted")).toHaveText(names)

  test("the form submits the default files", async () => {
    await I.seeItems(["cover-letter.txt"])
    await submit()
    await seeSubmitted("cover-letter.txt")
  })

  test("the form submits the chosen files", async () => {
    await I.uploadFiles(["resume.pdf"])
    await submit()
    await seeSubmitted("cover-letter.txt,resume.pdf")
  })

  test("a rejected file isn't submitted", async () => {
    // the same name, size and type as the default file, so it's a duplicate
    await I.uploadFiles([{ name: "cover-letter.txt", size: 9 }])
    await I.seeItems(["cover-letter.txt"])
    await submit()
    await seeSubmitted("cover-letter.txt")
  })

  test("resetting the form brings back the default files", async () => {
    await I.uploadFiles(["resume.pdf"])
    await I.removeFileAt(0)
    await I.seeItems(["resume.pdf"])

    await I.page.getByRole("button", { name: "Reset" }).click()

    await I.seeItems(["cover-letter.txt"])
    await I.seeInputFiles(["cover-letter.txt"])
  })

  test("a required file upload blocks an empty submission", async () => {
    await I.removeFileAt(0)
    await I.seeItems([])

    await submit()

    await seeSubmitted("")
    await expect(I.getHiddenInput()).toHaveJSProperty("validity.valueMissing", true)
  })
})

test.describe("file-upload / hook form", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel(page)
    await I.goto("react-hook-form")
  })

  test("resetting the form clears the chosen files", async () => {
    await I.uploadFiles(["a.txt"])
    await I.seeItems(["a.txt"])

    await I.resetForm()

    await I.seeItems([])
  })
})
