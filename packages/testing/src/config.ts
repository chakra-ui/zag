import type { Driver, TestingOptions } from "./types"

const defaults = { interactionType: "mouse", timeout: 1000, interval: 20 } as const

let current: TestingOptions = {}

/** Sets options for every model. Models and calls can override them */
export function configure(options: TestingOptions) {
  current = { ...current, ...options }
}

/** Clears options set with `configure` */
export function resetConfig() {
  current = {}
}

export function getConfig() {
  return current
}

/** Merges defaults, then `configure`, then model options */
export function resolveOptions(options: TestingOptions = {}, overrides: TestingOptions = {}): Driver["options"] {
  return {
    ...defaults,
    ...stripUndefined(overrides),
    ...stripUndefined(current),
    ...stripUndefined(options),
  } as Driver["options"]
}

function stripUndefined<T extends object>(value: T): Partial<T> {
  const result: Partial<T> = {}
  for (const key in value) {
    if (value[key] !== undefined) result[key] = value[key]
  }
  return result
}
