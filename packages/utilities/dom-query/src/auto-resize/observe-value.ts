/** Calls `callback` when code sets the field's `value`, which fires no event */
export function observeValue<T extends HTMLInputElement | HTMLTextAreaElement>(el: T, callback: VoidFunction) {
  // Prefer the framework's own value tracker when present.
  const ownDescriptor = Object.getOwnPropertyDescriptor(el, "value")
  const descriptor = ownDescriptor?.set
    ? ownDescriptor
    : Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), "value")

  function set(this: T, newValue: string) {
    descriptor!.set!.call(this, newValue)
    callback()
  }

  if (descriptor?.set) {
    Object.defineProperty(el, "value", { ...descriptor, set })
  }

  return () => {
    // leave it if something redefined `value` after us
    if (Object.getOwnPropertyDescriptor(el, "value")?.set !== set) return
    if (ownDescriptor) Object.defineProperty(el, "value", ownDescriptor)
    else delete (el as { value?: string }).value
  }
}
