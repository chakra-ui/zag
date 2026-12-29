import { lazy, type ComponentType, type LazyExoticComponent } from "react"

type DemoOf<T> = T extends ComponentType<any> ? T : never

/** A demo that downloads when it first renders */
export function lazyDemo<M, K extends keyof M>(
  load: () => Promise<M>,
  name: K,
): LazyExoticComponent<DemoOf<M[K]>> {
  return lazy(async () => {
    const demos = await load()
    return { default: demos[name] as DemoOf<M[K]> }
  })
}
