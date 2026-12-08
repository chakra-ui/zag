import { Model, partSelector } from "../model"

const root = partSelector("fieldset", "root")

/** Reads a fieldset: its legend, error text, and the state it passes to the controls inside */
export class FieldsetModel extends Model {
  static readonly anchor = root
  readonly component = "Fieldset"

  get rootPart() {
    return this.find({ from: this.root(), name: "root", css: root, self: true })
  }

  get legend() {
    return this.find({ from: this.rootPart, name: "legend", css: partSelector("fieldset", "legend") })
  }

  get helperText() {
    return this.find({ from: this.rootPart, name: "helperText", css: partSelector("fieldset", "helper-text") })
  }

  get errorText() {
    return this.find({ from: this.rootPart, name: "errorText", css: partSelector("fieldset", "error-text") })
  }

  /** The form controls inside the fieldset */
  get controls() {
    return this.find({ from: this.rootPart, name: "controls", css: "input, select, textarea" })
  }

  protected parts() {
    return { root: this.rootPart, legend: this.legend, errorText: this.errorText }
  }

  /** Whether every control's `aria-describedby` includes the error text's id */
  private async controlsDescribedByErrorText() {
    const [error, controls] = await Promise.all([this.first(this.errorText), this.driver.snapshot(this.controls)])
    const id = error?.attrs.id
    const described = controls.map((el) => !!id && (el.attrs["aria-describedby"] ?? "").split(" ").includes(id))
    return { count: controls.length, described: described.filter(Boolean).length }
  }

  private async rootDescribedByErrorText() {
    const [el, error] = await Promise.all([this.first(this.rootPart), this.first(this.errorText)])
    const describedBy = el?.attrs["aria-describedby"] ?? ""
    return { described: !!error?.attrs.id && describedBy.split(" ").includes(error.attrs.id), describedBy }
  }

  // Assertions

  /** The root is named by its legend */
  seeIsLabelled() {
    return this.see({
      name: "seeIsLabelled",
      check: async () => {
        const [el, legend] = await Promise.all([this.first(this.rootPart), this.first(this.legend)])
        const labelledBy = el?.attrs["aria-labelledby"]
        return { pass: !!legend?.attrs.id && labelledBy === legend.attrs.id, actual: `aria-labelledby=${labelledBy}` }
      },
    })
  }

  /** The root is natively disabled, which disables every control inside */
  seeIsDisabled() {
    return this.see({
      name: "seeIsDisabled",
      check: async () => {
        const el = await this.first(this.rootPart)
        return {
          pass: el?.attrs.disabled != null && el.attrs["data-disabled"] != null,
          actual: "fieldset is enabled",
        }
      },
    })
  }

  dontSeeIsDisabled() {
    return this.see({
      name: "dontSeeIsDisabled",
      check: async () => {
        const el = await this.first(this.rootPart)
        return {
          pass: !!el && el.attrs.disabled == null && el.attrs["data-disabled"] == null,
          actual: el ? "fieldset is disabled" : "fieldset is not rendered",
        }
      },
    })
  }

  /** Marked invalid with `data-invalid`; a fieldset takes no `aria-invalid` */
  seeIsInvalid() {
    return this.see({
      name: "seeIsInvalid",
      check: async () => {
        const el = await this.first(this.rootPart)
        return {
          pass: el?.attrs["data-invalid"] != null && el.attrs["aria-invalid"] == null,
          actual: `data-invalid=${el?.attrs["data-invalid"]} aria-invalid=${el?.attrs["aria-invalid"]}`,
        }
      },
    })
  }

  dontSeeIsInvalid() {
    return this.see({
      name: "dontSeeIsInvalid",
      check: async () => {
        const el = await this.first(this.rootPart)
        return {
          pass: !!el && el.attrs["data-invalid"] == null && el.attrs["aria-invalid"] == null,
          actual: `data-invalid=${el?.attrs["data-invalid"]} aria-invalid=${el?.attrs["aria-invalid"]}`,
        }
      },
    })
  }

  seeErrorText() {
    return this.see({
      name: "seeErrorText",
      check: async () => {
        const el = await this.first(this.errorText)
        return { pass: !!el?.visible, actual: el ? "error text is hidden" : "error text is not rendered" }
      },
    })
  }

  dontSeeErrorText() {
    return this.see({
      name: "dontSeeErrorText",
      check: async () => ({ pass: !(await this.first(this.errorText))?.visible, actual: "error text is visible" }),
    })
  }

  /** The root's `aria-describedby` includes the error text */
  seeIsDescribedByErrorText() {
    return this.see({
      name: "seeIsDescribedByErrorText",
      check: async () => {
        const { described, describedBy } = await this.rootDescribedByErrorText()
        return { pass: described, actual: `aria-describedby=${JSON.stringify(describedBy)}` }
      },
    })
  }

  dontSeeIsDescribedByErrorText() {
    return this.see({
      name: "dontSeeIsDescribedByErrorText",
      check: async () => {
        const { described, describedBy } = await this.rootDescribedByErrorText()
        return { pass: !described, actual: `aria-describedby=${JSON.stringify(describedBy)}` }
      },
    })
  }

  /** Every control inside is described by the error text */
  seeControlsAreDescribedByErrorText() {
    return this.see({
      name: "seeControlsAreDescribedByErrorText",
      check: async () => {
        const { count, described } = await this.controlsDescribedByErrorText()
        return { pass: count > 0 && described === count, actual: `${described} of ${count} controls are described` }
      },
    })
  }

  /** No control inside is described by the error text */
  dontSeeControlsAreDescribedByErrorText() {
    return this.see({
      name: "dontSeeControlsAreDescribedByErrorText",
      check: async () => {
        const { count, described } = await this.controlsDescribedByErrorText()
        return { pass: count > 0 && described === 0, actual: `${described} of ${count} controls are described` }
      },
    })
  }
}
