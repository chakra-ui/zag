import { onMounted, onUnmounted, readonly, shallowRef, type ShallowRef } from "vue"

export function useSyncExternalStore<T>(
  subscribe: (listener: () => void) => () => void,
  getSnapshot: () => T,
  getServerSnapshot?: () => T,
): Readonly<ShallowRef<T>> {
  const isServer = typeof window === "undefined"
  const initial = isServer && getServerSnapshot ? getServerSnapshot() : getSnapshot()
  const snapshot = shallowRef(initial) as ShallowRef<T>
  let unsubscribe: (() => void) | undefined

  onMounted(() => {
    snapshot.value = getSnapshot()
    unsubscribe = subscribe(() => {
      snapshot.value = getSnapshot()
    })
  })

  onUnmounted(() => {
    unsubscribe?.()
  })

  return readonly(snapshot) as Readonly<ShallowRef<T>>
}
