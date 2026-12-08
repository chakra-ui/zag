import { Model, type ElementSnapshot } from "@zag-js/testing"
import { playwrightModel } from "@zag-js/testing/playwright"

// Not a machine, so the model lives with the e2e suite instead of in @zag-js/testing
// Inline `overflow` or `overflow-y`, as the lock writes it
const hiddenOverflow = /(^|;)\s*overflow(-y)?\s*:\s*hidden/

function isClipped(el: ElementSnapshot | undefined) {
  return hiddenOverflow.test(el?.attrs.style ?? "")
}

/**
 * Checks the document scroll lock a modal applies: `data-scroll-lock` on `<body>`, and `overflow: hidden` on whichever
 * of `<html>` or `<body>` scrolls the page. The root is `<body>`.
 */
class BaseScrollLockModel extends Model {
  static readonly anchor = "body"
  readonly component = "ScrollLock"

  get body() {
    return this.find({ from: this.root(), name: "body", css: "body", self: true })
  }

  get html() {
    return this.closest({ from: this.body, name: "html", css: "html" })
  }

  protected parts() {
    return { html: this.html, body: this.body }
  }

  // Grabbers

  async grabIsLocked() {
    return (await this.first(this.body))?.attrs["data-scroll-lock"] != null
  }

  // Assertions

  /** `<body>` has `data-scroll-lock` */
  seeIsLocked() {
    return this.see({
      name: "seeIsLocked",
      check: async () => ({ pass: await this.grabIsLocked(), actual: "body has no data-scroll-lock" }),
    })
  }

  dontSeeIsLocked() {
    return this.see({
      name: "dontSeeIsLocked",
      check: async () => ({ pass: !(await this.grabIsLocked()), actual: "body has data-scroll-lock" }),
    })
  }

  /** `<html>` has an inline `overflow: hidden` */
  seeHtmlIsLocked() {
    return this.see({
      name: "seeHtmlIsLocked",
      check: async () => {
        const el = await this.first(this.html)
        return { pass: isClipped(el), actual: `html style is ${JSON.stringify(el?.attrs.style ?? null)}` }
      },
    })
  }

  dontSeeHtmlIsLocked() {
    return this.see({
      name: "dontSeeHtmlIsLocked",
      check: async () => {
        const el = await this.first(this.html)
        return { pass: !isClipped(el), actual: `html style is ${JSON.stringify(el?.attrs.style ?? null)}` }
      },
    })
  }

  /** `<body>` has an inline `overflow: hidden` */
  seeBodyIsLocked() {
    return this.see({
      name: "seeBodyIsLocked",
      check: async () => {
        const el = await this.first(this.body)
        return { pass: isClipped(el), actual: `body style is ${JSON.stringify(el?.attrs.style ?? null)}` }
      },
    })
  }

  dontSeeBodyIsLocked() {
    return this.see({
      name: "dontSeeBodyIsLocked",
      check: async () => {
        const el = await this.first(this.body)
        return { pass: !isClipped(el), actual: `body style is ${JSON.stringify(el?.attrs.style ?? null)}` }
      },
    })
  }
}

export const ScrollLockModel = playwrightModel(BaseScrollLockModel)
export type ScrollLockModel = InstanceType<typeof ScrollLockModel>
