import { isEqual } from "@zag-js/utils/object"

type NoInfer<T> = [T][T extends any ? 0 : never]

interface MemoCache<TResult> {
  ready: boolean
  deps: any[]
  result: TResult | undefined
}

const createCache = <TResult>(): MemoCache<TResult> => ({ ready: false, deps: [], result: undefined })

export function memo<TDeps extends any[], TDepArgs, TResult>(
  getDeps: (depArgs: TDepArgs) => [...TDeps],
  fn: (args: NoInfer<[...TDeps]>, deps: TDepArgs) => TResult,
  opts?: {
    onChange?: ((result: TResult) => void) | undefined
  },
): (depArgs: TDepArgs) => TResult {
  const shared = createCache<TResult>()

  // A machine's computed functions are shared by all its instances, so cache per instance,
  // keyed by the `refs` object every adapter creates once per service
  const caches = new WeakMap<object, MemoCache<TResult>>()

  const getCache = (depArgs: TDepArgs) => {
    const key = (depArgs as { refs?: unknown } | undefined)?.refs
    if (!key || typeof key !== "object") return shared
    let cache = caches.get(key)
    if (!cache) {
      cache = createCache<TResult>()
      caches.set(key, cache)
    }
    return cache
  }

  return (depArgs: TDepArgs) => {
    const cache = getCache(depArgs)
    const newDeps = getDeps(depArgs)

    const depsChanged =
      !cache.ready ||
      newDeps.length !== cache.deps.length ||
      newDeps.some((dep: any, index: number) => !isEqual(cache.deps[index], dep))
    if (!depsChanged) return cache.result!

    cache.ready = true
    cache.deps = newDeps
    cache.result = fn(newDeps, depArgs)
    opts?.onChange?.(cache.result)
    return cache.result
  }
}
