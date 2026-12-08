import { FileUploadModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"
import { hiddenInput, seeInputFiles, uploadFiles } from "./_files"

let I: FileUploadModel

test.describe("file-upload / form", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel({ page })
    await page.goto("/file-upload/form")
  })

  const submit = (page: Page) => page.getByRole("button", { name: "Send" }).click()
  const seeSubmitted = (page: Page, names: string) => expect(page.getByTestId("submitted")).toHaveText(names)

  test("the form submits the default files", async ({ page }) => {
    await I.seeItems(["cover-letter.txt"])
    await submit(page)
    await seeSubmitted(page, "cover-letter.txt")
  })

  test("the form submits the chosen files", async ({ page }) => {
    await uploadFiles(page, ["resume.pdf"])
    await submit(page)
    await seeSubmitted(page, "cover-letter.txt,resume.pdf")
  })

  test("a rejected file isn't submitted", async ({ page }) => {
    // the same name, size and type as the default file, so it's a duplicate
    await uploadFiles(page, [{ name: "cover-letter.txt", size: 9 }])
    await I.seeItems(["cover-letter.txt"])
    await submit(page)
    await seeSubmitted(page, "cover-letter.txt")
  })

  test("resetting the form brings back the default files", async ({ page }) => {
    await uploadFiles(page, ["resume.pdf"])
    await I.clickItemRemoveTrigger()
    await I.seeItems(["resume.pdf"])

    await page.getByRole("button", { name: "Reset" }).click()

    await I.seeItems(["cover-letter.txt"])
    await seeInputFiles(page, ["cover-letter.txt"])
  })

  test("a required file upload blocks an empty submission", async ({ page }) => {
    await I.clickItemRemoveTrigger()
    await I.seeItems([])

    await submit(page)

    await seeSubmitted(page, "")
    await expect(hiddenInput(page)).toHaveJSProperty("validity.valueMissing", true)
  })
})

test.describe("file-upload / hook form", () => {
  test.beforeEach(async ({ page }) => {
    I = new FileUploadModel({ page })
    await page.goto("/file-upload/react-hook-form")
  })

  test("resetting the form clears the chosen files", async ({ page }) => {
    await uploadFiles(page, ["a.txt"])
    await I.seeItems(["a.txt"])

    await page.locator("form").evaluate((form: HTMLFormElement) => form.reset())

    await I.seeItems([])
  })
})
