const regexReturnCharacters = /\r/g

export function hash(str: string) {
  const v = str.replace(regexReturnCharacters, "")
  let hash = 5381
  let i = v.length
  while (i--) hash = ((hash << 5) - hash) ^ v.charCodeAt(i)
  return (hash >>> 0).toString(36)
}

export function hasProp(value: any, key: string): boolean {
  return Object.prototype.hasOwnProperty.call(value, key)
}

export function getProp(value: object, key: string): unknown {
  return value[key as keyof typeof value]
}

export function defu<T>(a: T, b: Partial<T>): T {
  const res = { ...a }
  for (const key in b) {
    if (b[key as keyof T] !== undefined) res[key as keyof T] = b[key as keyof T] as never
  }
  return res
}

export const isObj = (v: unknown): v is Record<string, unknown> =>
  v != null && typeof v === "object" && !Array.isArray(v)

export const typeOf = (value: any): string => Object.prototype.toString.call(value)

/**
 * An id for each entry of a collection, from its key, so an entry keeps it when others are deleted or reordered.
 * Keys that read the same, like `1` and `"1"`, get their type or a number added.
 */
export function getEntryIds(keys: unknown[]): string[] {
  const names = keys.map(String)
  const nameCount = new Map<string, number>()
  for (const name of names) nameCount.set(name, (nameCount.get(name) ?? 0) + 1)

  const used = new Set<string>()
  const lastIndex = new Map<string, number>()

  return keys.map((key, index) => {
    const name = names[index]
    const base = typeof key !== "string" && nameCount.get(name)! > 1 ? `${name} (${typeof key})` : name
    let n = lastIndex.get(base) ?? 1
    let id = n === 1 ? base : `${base} (${n})`
    while (used.has(id)) id = `${base} (${++n})`
    lastIndex.set(base, n)
    used.add(id)
    return id
  })
}
