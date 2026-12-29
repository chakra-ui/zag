import { Model } from "@zag-js/testing"
import { playwrightModel } from "@zag-js/testing/playwright"

export interface WidthOptions {
  px: number
}

/**
 * Drives an input that widens with its text (`autoResizeInput`). The root is the input; with several on the page, pick one
 * by `label`.
 */
class BaseAutoresizeInputModel extends Model {
  static readonly anchor = "input"
  readonly component = "AutoresizeInput"

  get input() {
    return this.find({ from: this.root(), name: "input", css: "input", self: true })
  }

  protected parts() {
    return { input: this.input }
  }

  // Actions

  focusInput() {
    return this.act({
      name: "focusInput",
      run: async () => {
        await this.waitFor(this.input)
        await this.driver.focus(this.input)
      },
    })
  }

  fillInput(value: string) {
    return this.act({
      name: "fillInput",
      args: [value],
      run: async () => {
        await this.waitFor(this.input)
        await this.driver.fill(this.input, value)
      },
    })
  }

  // Grabbers

  /** The input's rendered width, in px */
  async grabWidth() {
    return (await this.driver.box(this.input))?.width ?? 0
  }

  // Assertions

  seeWidth({ px }: WidthOptions) {
    return this.see({
      name: "seeWidth",
      args: [{ px }],
      check: async () => {
        const width = await this.grabWidth()
        return { pass: width === px, actual: `width is ${width}px` }
      },
    })
  }

  seeIsWiderThan({ px }: WidthOptions) {
    return this.see({
      name: "seeIsWiderThan",
      args: [{ px }],
      check: async () => {
        const width = await this.grabWidth()
        return { pass: width > px, actual: `width is ${width}px` }
      },
    })
  }

  dontSeeIsWiderThan({ px }: WidthOptions) {
    return this.see({
      name: "dontSeeIsWiderThan",
      args: [{ px }],
      check: async () => {
        const width = await this.grabWidth()
        return { pass: width <= px, actual: `width is ${width}px` }
      },
    })
  }
}

export const AutoresizeInputModel = playwrightModel(BaseAutoresizeInputModel)
export type AutoresizeInputModel = InstanceType<typeof AutoresizeInputModel>
