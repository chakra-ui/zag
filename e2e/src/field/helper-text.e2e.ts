import { FieldModel } from "@zag-js/testing/playwright"
import { expect, test, type Page } from "../../_test"

const HINT = "Use at least 3 characters."
const PUBLIC_NOTE = "Shown on your public profile."
const PRIVATE_NOTE = "Only you can see this."
const SUCCESS = "Username is available."
const TAKEN = "This username is taken."

const input = (page: Page) => page.getByRole("textbox", { name: "Username" })

/** What a screen reader reads for the control, in order */
const seeDescription = (page: Page, texts: string[]) => expect(input(page)).toHaveAccessibleDescription(texts.join(" "))

const setVisibility = (page: Page, visibility: "public" | "private") =>
  page.getByRole("combobox", { name: "Visibility" }).selectOption(visibility)

const toggleNote = (page: Page) => page.getByRole("checkbox", { name: "Show visibility note" }).click()

const reset = (page: Page) => page.getByRole("button", { name: "Reset" }).click()

let I: FieldModel

test.describe("field / helper text", () => {
  test.beforeEach(async ({ page }) => {
    I = new FieldModel({ page })
    await page.goto("/field/helper-text")
  })

  test("should have no accessibility violations", async () => {
    await I.checkAccessibility()
  })

  test("should have no accessibility violations with a success message", async ({ page }) => {
    await I.fillControl("sage")
    await expect(page.getByText(SUCCESS)).toBeVisible()
    await I.checkAccessibility()
  })

  test("describes the control by every helper text, in order", async ({ page }) => {
    await seeDescription(page, [HINT, PUBLIC_NOTE])
  })

  test("gives each helper text its own id", async ({ page }) => {
    const hintId = await page.getByText(HINT).getAttribute("id")
    const noteId = await page.getByText(PUBLIC_NOTE).getAttribute("id")
    expect(hintId).toMatch(/:helper-text$/)
    expect(noteId).toBe(`${hintId}:public`)
  })

  test("reflects the value in data-value", async ({ page }) => {
    await I.fillControl("sage")
    await expect(page.getByText(PUBLIC_NOTE)).toHaveAttribute("data-value", "public")
    await expect(page.getByText(SUCCESS)).toHaveAttribute("data-value", "success")
    await expect(page.getByText(HINT)).not.toHaveAttribute("data-value")
  })

  test("drops a helper text that is removed, and adds it back in its place", async ({ page }) => {
    await toggleNote(page)
    await seeDescription(page, [HINT])
    await I.fillControl("sage")
    await seeDescription(page, [HINT, SUCCESS])
    await toggleNote(page)
    await seeDescription(page, [HINT, PUBLIC_NOTE, SUCCESS])
  })

  test("follows a helper text whose value changes", async ({ page }) => {
    await setVisibility(page, "private")
    await seeDescription(page, [HINT, PRIVATE_NOTE])
    await setVisibility(page, "public")
    await seeDescription(page, [HINT, PUBLIC_NOTE])
  })

  test("shows no success message before validation", async ({ page }) => {
    await I.focusControl()
    await I.dontSeeIsValid()
    await expect(page.getByText(SUCCESS)).toBeHidden()
  })

  test("describes the control by the success message once valid", async ({ page }) => {
    await I.fillControl("sage")
    await I.seeIsValid()
    await seeDescription(page, [HINT, PUBLIC_NOTE, SUCCESS])
  })

  test("replaces the success message with the error when the value turns invalid", async ({ page }) => {
    await I.fillControl("sage")
    await seeDescription(page, [HINT, PUBLIC_NOTE, SUCCESS])
    await I.fillControl("admin")
    await I.seeError(TAKEN)
    await seeDescription(page, [HINT, PUBLIC_NOTE, TAKEN])
  })

  test("replaces the error with the success message when the value turns valid", async ({ page }) => {
    await I.fillControl("admin")
    await seeDescription(page, [HINT, PUBLIC_NOTE, TAKEN])
    await I.fillControl("sage")
    await I.dontSeeError()
    await seeDescription(page, [HINT, PUBLIC_NOTE, SUCCESS])
  })

  test("drops the success message on form reset", async ({ page }) => {
    await I.fillControl("sage")
    await seeDescription(page, [HINT, PUBLIC_NOTE, SUCCESS])
    await reset(page)
    await I.dontSeeIsValid()
    await seeDescription(page, [HINT, PUBLIC_NOTE])
  })
})
