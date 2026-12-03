import { createLocalStorage } from "@zag-js/dom-query/storage"
import { useSyncExternalStore } from "react"
import { packageManagers, type PackageManager } from "./package-manager"

const storage = createLocalStorage<PackageManager>({
  key: "zag-package-manager",
  defaultValue: "npm",
  deserialize: (raw) => packageManagers.find((pm) => pm === raw),
})

/** The package manager picked last; every install block on the site follows it */
export function usePackageManager() {
  const value = useSyncExternalStore(
    storage.subscribe,
    storage.get,
    storage.getServerValue,
  )
  return [value, storage.set] as const
}
