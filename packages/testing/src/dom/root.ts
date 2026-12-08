import type { ModelOptions, RootFilter } from "../types"
import type { Model } from "../model"
import type { Driver } from "../types"
import { DomDriver, findRoot, type RootSource } from "./driver"

export interface DomModelOptions extends RootFilter, ModelOptions {
  /** The component's root element, or an element containing it. Without filters, used as the root as is */
  element?: RootSource | undefined
  /** Where to look for the root when there's no `element`. @default document */
  container?: ParentNode | undefined
}

/** Picks the root from the options and names the model after the filter */
export function resolveDomRoot(options: DomModelOptions, anchor: string) {
  const { element, container, testId, label, text, exact, ...modelOptions } = options
  const filter: RootFilter = { testId, label, text, exact }
  const hasFilter = testId != null || label != null || text != null
  const filterName = label ?? text ?? testId
  const name = modelOptions.name ?? (filterName instanceof RegExp ? String(filterName) : filterName)

  let root: RootSource
  if (element && !hasFilter) root = element
  else {
    const scope = typeof element === "function" ? (element() ?? container) : (element ?? container)
    root = findRoot({ anchor, filter, scope })
  }
  return { root, modelOptions: { ...modelOptions, name } as ModelOptions }
}

/** A driver-agnostic model class, like `PopoverModel` from `@zag-js/testing` */
export interface ModelClass<M extends Model> {
  new (driver: Driver, options?: ModelOptions): M
  readonly anchor: string
}

/**
 * Binds a model to the DOM. `element` is the root, or `label` / `text` / `testId` find the one component in the
 * document (or in `container`)
 */
export function domModel<M extends Model>(Base: ModelClass<M>) {
  // Erased to a plain constructor: TS rejects extending a generic class expression with abstract members
  const Bound = class extends (Base as unknown as new (driver: Driver, options?: ModelOptions) => object) {
    constructor(options: DomModelOptions = {}) {
      const { root, modelOptions } = resolveDomRoot(options, Base.anchor)
      super(new DomDriver(root, modelOptions), modelOptions)
    }
  }
  // Stack traces and logs show the model's name, not the binder's
  Object.defineProperty(Bound, "name", { value: Base.name })
  return Bound as unknown as new (options?: DomModelOptions) => M
}
