export function toArray<T>(v: T | T[] | undefined | null): T[] {
  if (v == null) return []
  return Array.isArray(v) ? v : [v]
}

export const diff = <T>(a: T[], b: T[]): T[] => {
  const set = new Set(b)
  return a.filter((t) => !set.has(t))
}

export const addOrRemove = <T>(v: T[], item: T): T[] => (v.includes(item) ? v.filter((t) => t !== item) : [...v, item])

export type IndexOptions = {
  step?: number | undefined
  loop?: boolean | undefined
}

export function nextIndex<T>(v: T[], idx: number, opts: IndexOptions = {}): number {
  const { step = 1, loop = true } = opts
  const next = idx + step
  const len = v.length
  const last = len - 1
  if (idx === -1) return step > 0 ? 0 : last
  if (next < 0) return loop ? last : 0
  if (next >= len) return loop ? 0 : idx > len ? len : idx
  return next
}

export function next<T>(v: T[], idx: number, opts: IndexOptions = {}): T | undefined {
  return v[nextIndex(v, idx, opts)]
}

export function prevIndex<T>(v: T[], idx: number, opts: IndexOptions = {}): number {
  const { step = 1, loop = true } = opts
  return nextIndex(v, idx, { step: -step, loop })
}

export function prev<T>(v: T[], index: number, opts: IndexOptions = {}): T | undefined {
  return v[prevIndex(v, index, opts)]
}

export function chunk<T>(v: T[], size: number): T[][] {
  return v.reduce<T[][]>((rows, value, index) => {
    if (index % size === 0) rows.push([value])
    else rows[rows.length - 1].push(value)
    return rows
  }, [])
}

export function flatArray<T>(arr: T[]): T[] {
  return arr.reduce<T[]>((flat, item) => {
    if (Array.isArray(item)) {
      return flat.concat(flatArray(item))
    }
    return flat.concat(item)
  }, [])
}

export function partition<T>(arr: T[], fn: (value: T) => boolean): [T[], T[]] {
  return arr.reduce<[T[], T[]]>(
    ([pass, fail], value) => {
      if (fn(value)) pass.push(value)
      else fail.push(value)
      return [pass, fail]
    },
    [[], []],
  )
}
