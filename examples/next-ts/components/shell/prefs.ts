// Saved shell preferences live in cookies, so the server renders them on <html> as `data-pg-*`
// and CSS applies them on first paint, with no script

const prefs = {
  layout: { key: "zag-playground-layout", attr: "pgLayout", values: ["centered", "padded"] },
  inspector: { key: "zag-playground-inspector", attr: "pgInspector", values: ["shown", "hidden"] },
  dock: { key: "zag-playground-dock", attr: "pgDock", values: ["right", "bottom"] },
} as const

type Prefs = typeof prefs
export type PrefName = keyof Prefs
export type PrefValue<N extends PrefName> = Prefs[N]["values"][number]

const isValue = (name: PrefName, value: string | undefined) =>
  (prefs[name].values as readonly string[]).includes(value ?? "")

interface CookieStore {
  get(name: string): { value: string } | undefined
}

/** The `data-pg-*` attributes for <html>, from the request's cookies */
export function getPrefAttributes(cookies: CookieStore) {
  const attrs: Record<string, string> = {}
  for (const name of Object.keys(prefs) as PrefName[]) {
    const value = cookies.get(prefs[name].key)?.value
    if (isValue(name, value)) attrs[`data-pg-${name}`] = value!
  }
  return attrs
}

export function readPref<N extends PrefName>(name: N): PrefValue<N> | null {
  const value = document.documentElement.dataset[prefs[name].attr]
  return isValue(name, value) ? (value as PrefValue<N>) : null
}

export function writePref<N extends PrefName>(name: N, value: PrefValue<N>) {
  document.documentElement.dataset[prefs[name].attr] = value
  document.cookie = `${prefs[name].key}=${value}; path=/; max-age=31536000; samesite=lax`
}
