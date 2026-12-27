import type { Scope } from "@zag-js/core"
import * as dom from "../carousel.dom"

/** Observes every slide, and again when slides are added, removed or moved */
export function observeSlides(scope: Scope, observe: (slide: HTMLElement) => VoidFunction) {
  const el = dom.getItemGroupEl(scope)
  if (!el) return

  let slides = dom.getItemEls(scope)
  let cleanups = slides.map(observe)
  const unobserve = () => cleanups.forEach((cleanup) => cleanup())

  const win = scope.getWin()
  const observer = new win.MutationObserver(() => {
    const nextSlides = dom.getItemEls(scope)
    // Changes inside a slide are reported too
    if (isSameList(slides, nextSlides)) return

    unobserve()
    slides = nextSlides
    cleanups = slides.map(observe)
  })
  observer.observe(el, { childList: true, subtree: true })

  return () => {
    observer.disconnect()
    unobserve()
  }
}

const isSameList = (a: HTMLElement[], b: HTMLElement[]) =>
  a.length === b.length && a.every((slide, index) => slide === b[index])
