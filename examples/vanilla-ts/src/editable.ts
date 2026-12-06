import * as editable from "@zag-js/editable"
import { Component } from "./component"
import { normalizeProps, VanillaMachine } from "@zag-js/vanilla"

export class Editable extends Component<editable.Props, editable.Api> {
  text = "Hello World"

  initMachine(props: editable.Props) {
    return new VanillaMachine(editable.machine, {
      // Save and Cancel keep the edit open until pressed
      onInteractOutside(details) {
        if (details.target instanceof Element && details.target.closest(".editable-actions")) {
          details.preventDefault()
        }
      },
      onCommit: (details) => {
        this.text = details.text
      },
      ...props,
      getValueText: props.getValueText ?? (() => this.text),
    })
  }

  initApi() {
    return editable.connect(this.machine.service, normalizeProps)
  }

  render() {
    const input = this.rootEl.querySelector<HTMLInputElement>(".editable-input")
    if (input) this.spreadProps(input, this.api.getInputProps())

    const preview = this.rootEl.querySelector<HTMLElement>(".editable-preview")
    if (preview) {
      this.spreadProps(preview, this.api.getPreviewProps())
      preview.textContent = this.text
    }

    const editBtn = this.rootEl.querySelector<HTMLElement>(".editable-edit")
    if (editBtn) {
      editBtn.onclick = () => this.api.edit()
      editBtn.style.display = this.api.editing ? "none" : "inline-block"
    }

    const saveBtn = this.rootEl.querySelector<HTMLElement>(".editable-save")
    if (saveBtn) {
      saveBtn.onclick = () => this.api.commit()
      saveBtn.style.display = this.api.editing ? "inline-block" : "none"
    }

    const cancelBtn = this.rootEl.querySelector<HTMLElement>(".editable-cancel")
    if (cancelBtn) {
      cancelBtn.onclick = () => this.api.cancel()
      cancelBtn.style.display = this.api.editing ? "inline-block" : "none"
    }
  }
}
