import { expect, type Page } from "../../_test"
import { part } from "../../_utils"

export const heading = (page: Page, id: string) => page.locator(`[id="${id}"]`)

export const itemValues = (page: Page) =>
  page.locator(part("toc", "item")).evaluateAll((els) => els.map((el) => (el as HTMLElement).dataset.value!))

// The nearest scrolling ancestor of the first heading
export async function scrollContainer(page: Page) {
  // some frameworks render after load, so wait for the items before reading them
  await expect(page.locator(part("toc", "item")).first()).toBeAttached()
  const [firstValue] = await itemValues(page)
  return heading(page, firstValue).evaluateHandle((heading) => {
    let el = heading.parentElement!
    while (el.scrollHeight <= el.clientHeight) el = el.parentElement!
    return el
  })
}

// Scrolls so the heading sits `offset` pixels below the top of the view
export async function scrollHeadingTo(page: Page, id: string, offset: number) {
  const container = await scrollContainer(page)
  await container.evaluate(
    (el, { id, offset }) => {
      const heading = document.getElementById(id)!
      el.scrollTop += heading.getBoundingClientRect().top - el.getBoundingClientRect().top - offset
    },
    { id, offset },
  )
}
