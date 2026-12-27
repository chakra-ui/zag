import type { Scope } from "@zag-js/core"
import { createSharedMutationObserver } from "@zag-js/dom-query/observe"
import { callAll } from "@zag-js/utils/functions"
import * as dom from "../carousel.dom"

export const slideListObserver = /* @__PURE__ */ createSharedMutationObserver({ childList: true, subtree: true })

/** Observes every slide, and again when slides are added, removed or moved */
export function observeSlides(scope: Scope, observe: (slide: HTMLElement) => VoidFunction) {
  const el = dom.getViewportEl(scope)
  if (!el) return

  let slides = dom.getItemEls(scope)
  let unobserve = callAll(...slides.map(observe))

  const stop = slideListObserver.observe(el, () => {
    const nextSlides = dom.getItemEls(scope)
    // Changes inside a slide are reported too
    if (isSameList(slides, nextSlides)) return

    unobserve()
    slides = nextSlides
    unobserve = callAll(...slides.map(observe))
  })

  return () => {
    stop()
    unobserve()
  }
}

const isSameList = (a: HTMLElement[], b: HTMLElement[]) =>
  a.length === b.length && a.every((slide, index) => slide === b[index])
