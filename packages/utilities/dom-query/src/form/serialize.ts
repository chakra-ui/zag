export type FormValue = string | File

/** The form's values by name. Empty values are left out, and a repeated name gets an array */
export function serializeForm(form: HTMLFormElement): Record<string, FormValue | FormValue[]> {
  const result: Record<string, FormValue | FormValue[]> = {}
  new FormData(form).forEach((value, key) => {
    if (value === "" || (typeof value !== "string" && !value.name)) return
    const current = result[key]
    if (current === undefined) result[key] = value
    else if (Array.isArray(current)) current.push(value)
    else result[key] = [current, value]
  })
  return result
}
