const isArrayLike = (value: any) => value?.constructor.name === "Array"

const isArrayEqual = (a: any[], b: any[]): boolean => {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    if (!isEqual(a[i], b[i])) return false
  }
  return true
}

const isMapEqual = (a: Map<any, any>, b: Map<any, any>): boolean => {
  if (a.size !== b.size) return false
  for (const [key, value] of a) {
    if (!b.has(key) || !isEqual(value, b.get(key))) return false
  }
  return true
}

const isSetEqual = (a: Set<any>, b: Set<any>): boolean => {
  if (a.size !== b.size) return false
  for (const value of a) {
    if (!b.has(value)) return false
  }
  return true
}

const getTag = (value: any): string => Object.prototype.toString.call(value).slice(8, -1)

export const isEqual = (a: any, b: any): boolean => {
  if (Object.is(a, b)) return true

  if ((a == null && b != null) || (a != null && b == null)) return false

  if (typeof a?.isEqual === "function" && typeof b?.isEqual === "function") {
    return a.isEqual(b)
  }

  if (typeof a === "function" && typeof b === "function") {
    return a.toString() === b.toString()
  }

  if (isArrayLike(a) && isArrayLike(b)) {
    return isArrayEqual(Array.from(a), Array.from(b))
  }

  if (!(typeof a === "object") || !(typeof b === "object")) return false

  // The contents of these objects are not in their own keys
  const tag = getTag(a)
  if (tag !== getTag(b)) return false
  switch (tag) {
    case "Date":
      return Object.is(a.getTime(), b.getTime())
    case "RegExp":
      return String(a) === String(b)
    case "Map":
      return isMapEqual(a, b)
    case "Set":
      return isSetEqual(a, b)
    case "File":
    case "Blob":
      // Can't be read synchronously, and they are not the same object
      return false
  }

  const keys = Object.keys(b ?? Object.create(null))
  const length = keys.length

  if (Object.keys(a).length !== length) return false

  for (let i = 0; i < length; i++) {
    const hasKey = Reflect.has(a, keys[i])
    if (!hasKey) return false
  }

  for (let i = 0; i < length; i++) {
    const key = keys[i]
    if (!isEqual(a[key], b[key])) return false
  }

  return true
}
