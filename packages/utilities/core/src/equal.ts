const isArrayLike = (value: any) => value?.constructor?.name === "Array"

const isArrayEqual = (a: any[], b: any[]): boolean => {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i++) {
    if (!isEqual(a[i], b[i])) return false
  }
  return true
}

const isObjectLike = (value: any) => Object.prototype.toString.call(value) === "[object Object]"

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

  if (a instanceof Date && b instanceof Date) return Object.is(a.getTime(), b.getTime())

  // Built-ins like Map or File have no own keys to compare
  if (!isObjectLike(a) || !isObjectLike(b)) return false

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
