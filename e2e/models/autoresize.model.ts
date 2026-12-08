import { Model, type ClickOptions } from "@zag-js/testing"
import { playwrightModel } from "@zag-js/testing/playwright"

// Not a machine, so the model lives with the e2e suite instead of in @zag-js/testing
export interface HeightOptions {
  px: number
}

/**
 * Drives a textarea that grows with its content (`autoresizeTextarea`). The root is the textarea; with several on the
 * page, pick one by `label`.
 */
class BaseAutoresizeModel extends Model {
  static readonly anchor = "textarea"
  readonly component = "Autoresize"

  get textarea() {
    return this.find({ from: this.root(), name: "textarea", css: "textarea", self: true })
  }

  protected parts() {
    return { textarea: this.textarea }
  }

  // Actions

  clickTextarea(options: ClickOptions = {}) {
    return this.act({
      name: "clickTextarea",
      options,
      run: async (interactionType) => {
        await this.waitFor(this.textarea)
        await this.driver.click(this.textarea, { interactionType, delay: options.delay, force: options.force })
      },
    })
  }

  focusTextarea() {
    return this.act({
      name: "focusTextarea",
      run: async () => {
        await this.waitFor(this.textarea)
        await this.driver.focus(this.textarea)
      },
    })
  }

  // Grabbers

  /** The textarea's rendered height, in px */
  async grabHeight() {
    return (await this.driver.box(this.textarea))?.height ?? 0
  }

  async grabValue() {
    return (await this.first(this.textarea))?.value ?? null
  }

  // Assertions

  seeValue(value: string) {
    return this.see({
      name: "seeValue",
      args: [value],
      check: async () => {
        const actual = await this.grabValue()
        return { pass: actual === value, actual: `value is ${JSON.stringify(actual)}` }
      },
    })
  }

  dontSeeValue(value: string) {
    return this.see({
      name: "dontSeeValue",
      args: [value],
      check: async () => {
        const actual = await this.grabValue()
        return { pass: actual !== value, actual: `value is ${JSON.stringify(actual)}` }
      },
    })
  }

  seeHeight({ px }: HeightOptions) {
    return this.see({
      name: "seeHeight",
      args: [{ px }],
      check: async () => {
        const height = await this.grabHeight()
        return { pass: height === px, actual: `height is ${height}px` }
      },
    })
  }

  dontSeeHeight({ px }: HeightOptions) {
    return this.see({
      name: "dontSeeHeight",
      args: [{ px }],
      check: async () => {
        const height = await this.grabHeight()
        return { pass: height !== px, actual: `height is ${height}px` }
      },
    })
  }

  seeIsTallerThan({ px }: HeightOptions) {
    return this.see({
      name: "seeIsTallerThan",
      args: [{ px }],
      check: async () => {
        const height = await this.grabHeight()
        return { pass: height > px, actual: `height is ${height}px` }
      },
    })
  }

  dontSeeIsTallerThan({ px }: HeightOptions) {
    return this.see({
      name: "dontSeeIsTallerThan",
      args: [{ px }],
      check: async () => {
        const height = await this.grabHeight()
        return { pass: height <= px, actual: `height is ${height}px` }
      },
    })
  }

  seeTextareaIsFocused() {
    return this.see({
      name: "seeTextareaIsFocused",
      check: async () => ({ pass: !!(await this.first(this.textarea))?.focused, actual: "textarea is not focused" }),
    })
  }

  dontSeeTextareaIsFocused() {
    return this.see({
      name: "dontSeeTextareaIsFocused",
      check: async () => ({ pass: !(await this.first(this.textarea))?.focused, actual: "textarea is focused" }),
    })
  }
}

export const AutoresizeModel = playwrightModel(BaseAutoresizeModel)
export type AutoresizeModel = InstanceType<typeof AutoresizeModel>
