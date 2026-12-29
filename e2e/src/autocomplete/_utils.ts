import { expect, type Page } from "../../_test"

/** What the form last submitted, or `null` when it hasn't been submitted */
export async function seeSubmitted(page: Page, value: string | null) {
  const text = value == null ? "—" : JSON.stringify(value)
  await expect(page.getByTestId("output")).toContainText(`submitted: ${text}`)
}
