import { type Page } from "../../_test"
import { part } from "../../_utils"

export interface SlideOptions {
  page: Page
  index: number
}

const slide = ({ page, index }: SlideOptions) =>
  page.locator(`${part("carousel", "item")}:not([data-clone])[data-index="${index}"]`)

/** Adds a text field labelled "Note" to a slide */
export async function addField(options: SlideOptions) {
  await slide(options).evaluate((el) => {
    const input = document.createElement("input")
    input.setAttribute("aria-label", "Note")
    el.append(input)
  })
  return options.page.getByLabel("Note")
}

/** Wraps a slide's photo in a link to `#followed` */
export async function linkPhoto(options: SlideOptions) {
  await slide(options).evaluate((el) => {
    const link = document.createElement("a")
    link.href = "#followed"
    link.append(...el.childNodes)
    el.append(link)
  })
}

/** Adds content to a slide and makes it taller */
export async function growSlide(options: SlideOptions) {
  await slide(options).evaluate((el: HTMLElement) => {
    el.append(document.createElement("span"))
    el.style.height = `${el.offsetHeight + 20}px`
  })
}
