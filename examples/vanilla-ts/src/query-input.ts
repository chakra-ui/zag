import * as query from "@zag-js/query-input"
import { Component } from "./component"
import { normalizeProps, VanillaMachine } from "@zag-js/vanilla"

const grammar = query.grammar({
  filters: {
    is: { type: "enum", values: ["open", "closed", "merged", "draft"], description: "Filter by state" },
    author: { type: "text", values: ["ada", "grace", "linus"], description: "Filter by author" },
    label: { type: "text", values: ["bug", "docs", "a11y"], repeatable: true, description: "Filter by label" },
    comments: { type: "number", description: "Filter by comment count" },
    created: { type: "date", description: "Filter by creation date" },
    draft: { type: "boolean", description: "Only drafts" },
  },
  logicalOperators: ["AND", "OR"],
})

const groupLabels: Record<string, string> = {
  key: "Filters",
  value: "Values",
  operator: "Comparisons",
  logical: "Combine",
}

const getCollection = (items: query.Suggestion[]) => query.collection({ items, groupBy: (item) => item.type })

const connect = (service: query.Service<query.Suggestion>) => query.connect(service, normalizeProps)

export type QueryInputComponentProps = Omit<query.Props<query.Suggestion>, "collection" | "tokenize">

export class QueryInput extends Component<QueryInputComponentProps, ReturnType<typeof connect>> {
  initMachine(props: QueryInputComponentProps) {
    const self = this
    return new VanillaMachine(query.machine as query.Machine<query.Suggestion>, {
      ...props,
      placeholder: "Filter issues",
      tokenize: grammar.tokenize,
      collection: getCollection([]),
      applySuggestion: grammar.applySuggestion,
      onSuggestionRequest(context) {
        self.machine.updateProps({ collection: getCollection(grammar.getSuggestions(context)) })
      },
      onSubmit({ value }) {
        const outputEl = self.doc.querySelector<HTMLElement>("[data-testid=submitted]")
        if (outputEl) outputEl.textContent = value
      },
    })
  }

  initApi() {
    return connect(this.machine.service)
  }

  // Elements are rebuilt only when the token or item list changes, so pointer and focus state survive renders
  private tokensKey = ""
  private itemsKey = ""

  renderTokens = (highlightEl: HTMLElement) => {
    const tokens = this.api.tokens
    const key = tokens.map((token) => `${token.start}:${token.value}`).join("|")
    if (key !== this.tokensKey) {
      this.tokensKey = key
      highlightEl.replaceChildren(
        ...tokens.map((token) => {
          const spanEl = this.doc.createElement("span")
          spanEl.textContent = token.value
          return spanEl
        }),
      )
    }
    tokens.forEach((token, index) => {
      this.spreadProps(highlightEl.children[index], this.api.getTokenProps({ token }))
    })
  }

  renderItems = (listEl: HTMLElement) => {
    const groups = this.api.collection.group()
    const key = groups.map(([group, items]) => `${group}:${items.map((item) => item.value).join(",")}`).join("|")
    if (key !== this.itemsKey) {
      this.itemsKey = key
      listEl.replaceChildren(
        ...groups.map(([group, items]) => {
          const groupEl = this.doc.createElement("div")
          const labelEl = this.doc.createElement("div")
          labelEl.textContent = groupLabels[group] ?? group
          groupEl.append(labelEl)
          items.forEach((item) => {
            const itemEl = this.doc.createElement("div")
            const textEl = this.doc.createElement("span")
            textEl.textContent = item.label
            itemEl.append(textEl)
            if (item.description) {
              const descriptionEl = this.doc.createElement("span")
              descriptionEl.textContent = item.description
              itemEl.append(descriptionEl)
            }
            groupEl.append(itemEl)
          })
          return groupEl
        }),
      )
    }

    groups.forEach(([group, items], groupIndex) => {
      const groupEl = listEl.children[groupIndex]
      this.spreadProps(groupEl, this.api.getItemGroupProps({ id: group }))
      this.spreadProps(groupEl.children[0], this.api.getItemGroupLabelProps({ htmlFor: group }))
      items.forEach((item, itemIndex) => {
        const itemEl = groupEl.children[itemIndex + 1]
        this.spreadProps(itemEl, this.api.getItemProps({ item }))
        this.spreadProps(itemEl.children[0], this.api.getItemTextProps({ item }))
        if (item.description) this.spreadProps(itemEl.children[1], this.api.getItemDescriptionProps({ item }))
      })
    })
  }

  render = () => {
    const find = <T extends HTMLElement>(selector: string) => this.rootEl.querySelector<T>(selector)!

    this.spreadProps(this.rootEl, this.api.getRootProps())
    this.spreadProps(find(".query-input-label"), this.api.getLabelProps())
    this.spreadProps(find(".query-input-control"), this.api.getControlProps())

    const highlightEl = find(".query-input-highlight")
    this.spreadProps(highlightEl, this.api.getHighlightProps())
    this.renderTokens(highlightEl)

    this.spreadProps(find(".query-input-input"), this.api.getInputProps())
    this.spreadProps(find(".query-input-clear-trigger"), this.api.getClearTriggerProps())

    this.spreadProps(find(".query-input-positioner"), this.api.getPositionerProps())
    this.spreadProps(find(".query-input-content"), this.api.getContentProps())

    const listEl = find(".query-input-list")
    this.spreadProps(listEl, this.api.getListProps())
    this.renderItems(listEl)
  }
}
