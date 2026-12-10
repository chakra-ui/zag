import * as combobox from "@zag-js/combobox"
import { createFilter } from "@zag-js/utils/search"
import { comboboxData } from "@zag-js/shared"
import { Component } from "./component"
import { normalizeProps, VanillaMachine } from "@zag-js/vanilla"

interface Item {
  code: string
  label: string
}
const { contains } = createFilter({ sensitivity: "base" })
export class Combobox extends Component<combobox.Props, combobox.Api> {
  options: Item[] = comboboxData.slice()

  setOptions(options: Item[]) {
    this.options = options
    this.renderItems()
  }

  getCollection(items: Item[]) {
    return combobox.collection({
      items,
      itemToValue: (item) => item.code,
      itemToString: (item) => item.label,
    })
  }

  initMachine(props: combobox.Props) {
    const self = this
    return new VanillaMachine(combobox.machine, {
      ...props,
      get collection() {
        return self.getCollection(self.options || comboboxData)
      },
      onOpenChange: () => {
        self.options = comboboxData
      },
      onInputValueChange: ({ inputValue }) => {
        const filtered = comboboxData.filter((item) => contains(item.label, inputValue))
        self.options = filtered.length > 0 ? filtered : comboboxData
      },
    })
  }

  initApi() {
    return combobox.connect(this.machine.service, normalizeProps)
  }

  renderItems = () => {
    const listEl = this.getOrCreateListEl()
    const existingItems = Array.from(listEl.children)

    // Remove excess items
    while (existingItems.length > this.options.length) {
      listEl.removeChild(existingItems.pop()!)
    }

    // Update or create items
    this.options.forEach((item, index) => {
      let itemEl = existingItems[index] as HTMLElement

      if (!itemEl) {
        itemEl = this.doc.createElement("div")
        itemEl.classList.add("combobox-item")
        listEl.appendChild(itemEl)
      }

      itemEl.innerText = item.label
      this.spreadProps(itemEl, this.api.getItemProps({ item }))
    })
  }

  render = () => {
    this.spreadProps(this.rootEl, this.api.getRootProps())

    const inputEl = this.rootEl?.querySelector<HTMLElement>(".combobox-input")
    if (inputEl) this.spreadProps(inputEl, this.api.getInputProps())

    const triggerEl = this.rootEl?.querySelector<HTMLElement>(".combobox-trigger")
    if (triggerEl) this.spreadProps(triggerEl, this.api.getTriggerProps())

    const clearTriggerEl = this.rootEl?.querySelector<HTMLElement>(".combobox-clear-trigger")
    if (clearTriggerEl) this.spreadProps(clearTriggerEl, this.api.getClearTriggerProps())

    const controlEl = this.rootEl?.querySelector<HTMLElement>(".combobox-control")
    if (controlEl) this.spreadProps(controlEl, this.api.getControlProps())

    const contentEl = this.getOrCreateContentEl()
    this.spreadProps(contentEl, this.api.getContentProps())
    this.spreadProps(this.getOrCreateListEl(), this.api.getListProps())

    this.renderItems()
  }

  getOrCreateContentEl = () => {
    let contentEl = this.rootEl?.querySelector<HTMLElement>(".combobox-content")
    if (!contentEl) {
      contentEl = this.doc.createElement("div")
      contentEl.classList.add("combobox-content")
      this.rootEl?.appendChild(contentEl)
    }
    return contentEl
  }

  getOrCreateListEl = () => {
    const contentEl = this.getOrCreateContentEl()
    let listEl = contentEl.querySelector<HTMLElement>(".combobox-list")
    if (!listEl) {
      listEl = this.doc.createElement("div")
      listEl.classList.add("combobox-list")
      contentEl.appendChild(listEl)
    }
    return listEl
  }
}
