/**
 * State shared by every copy of dom-query on the page, so a duplicated install still agrees on
 * things like the layer stack or the scroll lock count. Bump the key when the shape changes.
 */
export function globalStore<T extends object>(key: string, init: () => T): T {
  const store = globalThis as Record<symbol, unknown>
  const symbol = Symbol.for(`zag-js.dom-query.${key}`)
  return (store[symbol] ??= init()) as T
}
