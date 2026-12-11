import { isEditableElement, isInputElement } from "@zag-js/dom-query"

const NON_FIELD_INPUT_TYPES = new Set(["button", "checkbox", "radio", "reset", "submit"])

/** A form field that uses arrow keys itself, unlike a checkbox or button input */
export function isFieldElement(el: Element | null) {
  if (isInputElement(el)) return !NON_FIELD_INPUT_TYPES.has(el.type)
  return isEditableElement(el)
}
