import type { Locator, Page } from "@playwright/test"
import type { ModelOptions, RootFilter } from "../types"
import type { Model } from "../model"
import type { Driver } from "../types"
import { findRoot, PlaywrightDriver, type RootLocator } from "./driver"

export interface PlaywrightModelOptions extends RootFilter, ModelOptions {
  /** The page to find the one component on */
  page?: Page | undefined
  /** The component's root, or an element containing it. Without filters, used as the root as is */
  locator?: Locator | undefined
}

/** Picks the root from the options and names the model after the filter */
export function resolvePlaywrightRoot(options: PlaywrightModelOptions, anchor: string) {
  const { page, locator, testId, label, text, exact, ...modelOptions } = options
  const filter: RootFilter = { testId, label, text, exact }
  const hasFilter = testId != null || label != null || text != null
  const filterName = label ?? text ?? testId
  const name = modelOptions.name ?? (filterName instanceof RegExp ? String(filterName) : filterName)

  const scope = locator ?? page
  if (!scope) throw new Error("Pass `page` or `locator` to find the component")

  const root: RootLocator = locator && !hasFilter ? locator : findRoot({ scope, anchor, filter })
  return { root, page: page ?? locator!.page(), modelOptions: { ...modelOptions, name } as ModelOptions }
}

/** A driver-agnostic model class, like `PopoverModel` from `@zag-js/testing` */
export interface ModelClass<M extends Model> {
  new (driver: Driver, options?: ModelOptions): M
  readonly anchor: string
}

export type PlaywrightModel<M extends Model> = M & {
  /** The page the model drives */
  readonly page: Page
}

/**
 * Binds a model to Playwright. `locator` is the root, or `page` finds the one component on it; `label` / `text` /
 * `testId` pick among several, in the page or inside `locator`
 */
export function playwrightModel<M extends Model>(Base: ModelClass<M>) {
  // Erased to a plain constructor: TS rejects extending a generic class expression with abstract members
  const Bound = class extends (Base as unknown as new (driver: Driver, options?: ModelOptions) => object) {
    readonly page: Page
    constructor(options: PlaywrightModelOptions) {
      const { root, page, modelOptions } = resolvePlaywrightRoot(options, Base.anchor)
      super(new PlaywrightDriver(root, modelOptions), modelOptions)
      this.page = page
    }
  }
  // Stack traces and logs show the model's name, not the binder's
  Object.defineProperty(Bound, "name", { value: Base.name })
  return Bound as unknown as new (options: PlaywrightModelOptions) => PlaywrightModel<M>
}
