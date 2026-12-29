import { expect, type Page } from "../../_test"

/** The sizes the example prints, rounded */
export async function grabSizes(page: Page): Promise<number[]> {
  const text = await page.locator("main pre").textContent()
  return JSON.parse(text!).map((size: number) => Math.round(size))
}

export async function seeSizes(page: Page, sizes: number[]) {
  await expect.poll(() => grabSizes(page)).toEqual(sizes)
}
