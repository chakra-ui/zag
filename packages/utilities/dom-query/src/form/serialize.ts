export type FormValue = string | File

/** The form's values by name. Empty values are left out, and a repeated name gets an array */
export function serializeForm(form: HTMLFormElement): Record<string, FormValue | FormValue[]> {
  // a Map, so names like `constructor` or `__proto__` don't collide with object properties
  const values = new Map<string, FormValue | FormValue[]>()
  new FormData(form).forEach((value, key) => {
    if (value === "" || (typeof value !== "string" && !value.name)) return
    const current = values.get(key)
    if (current === undefined) values.set(key, value)
    else if (Array.isArray(current)) current.push(value)
    else values.set(key, [current, value])
  })
  return Object.fromEntries(values)
}
