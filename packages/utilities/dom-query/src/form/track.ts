import { addGlobalEvent } from "../global-event"
import { createSharedMutationObserver } from "../observe/mutation-observer"
import type { HTMLElementWithValue } from "../types"

function isFormElement(el: HTMLElement): el is HTMLElementWithValue {
  return el.matches("textarea, input, select, button")
}

function trackFormReset(el: HTMLElement | null | undefined, callback: VoidFunction) {
  if (!el) return
  const form = isFormElement(el) ? el.form : el.closest("form")
  if (!form) return
  return addGlobalEvent(
    form,
    "reset",
    (event) => {
      if (!event.defaultPrevented) callback()
    },
    { passive: true },
  )
}

const fieldsetDisabledObserver = /* @__PURE__ */ createSharedMutationObserver({ attributeFilter: ["disabled"] })

/** A disabled fieldset disables its contents, except what's inside its first legend */
function isDisabledByFieldset(el: HTMLElement) {
  for (
    let fieldset = el.closest("fieldset");
    fieldset;
    fieldset = fieldset.parentElement?.closest("fieldset") ?? null
  ) {
    if (!fieldset.disabled) continue
    const legend = fieldset.querySelector(":scope > legend")
    if (!legend?.contains(el)) return true
  }
  return false
}

export function trackFieldsetDisabled(el: HTMLElement | null | undefined, callback: (disabled: boolean) => void) {
  const fieldset = el?.closest("fieldset")
  if (!fieldset) return
  // a fieldset further up can disable this one too
  const sync = () => callback(isDisabledByFieldset(el!))
  sync()
  const cleanups: VoidFunction[] = []
  for (let node: HTMLFieldSetElement | null = fieldset; node; node = node.parentElement?.closest("fieldset") ?? null) {
    cleanups.push(fieldsetDisabledObserver.observe(node, sync))
  }
  return () => cleanups.forEach((cleanup) => cleanup())
}

export interface TrackFormControlOptions {
  onFieldsetDisabledChange: (disabled: boolean) => void
  onFormReset: VoidFunction
}

export function trackFormControl(el: HTMLElement | null, options: TrackFormControlOptions) {
  if (!el) return
  const { onFieldsetDisabledChange, onFormReset } = options
  const cleanups = [trackFormReset(el, onFormReset), trackFieldsetDisabled(el, onFieldsetDisabledChange)]
  return () => cleanups.forEach((cleanup) => cleanup?.())
}
