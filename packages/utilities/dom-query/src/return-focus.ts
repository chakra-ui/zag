let returning = false

/** Focuses an element as focus returns to it, like to the trigger of a popup that closed */
export function returnFocusTo(el: HTMLElement | null | undefined, options?: FocusOptions) {
  returning = true
  try {
    el?.focus(options)
  } finally {
    returning = false
  }
}

/** Whether focus is moving back to an element, rather than the user moving it there */
export function isFocusReturning(): boolean {
  return returning
}
