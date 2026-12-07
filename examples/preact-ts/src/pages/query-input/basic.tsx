import * as queryInput from "@zag-js/query-input"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { XIcon } from "lucide-preact"
import { useId, useState } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import "@styles/query-input.css"

const groupLabels: Record<string, string> = {
  key: "Filters",
  value: "Values",
  operator: "Comparisons",
  logical: "Combine",
}

const grammar = queryInput.createGrammar({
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

export default function Page() {
  const [items, setItems] = useState<queryInput.Suggestion[]>([])
  const [submitted, setSubmitted] = useState("")

  const collection = queryInput.collection({ items, groupBy: (item) => item.type })

  const service = useMachine(queryInput.machine as queryInput.Machine<queryInput.Suggestion>, {
    id: useId(),
    placeholder: "Filter issues",
    tokenize: grammar.tokenize,
    collection,
    applySuggestion: grammar.applySuggestion,
    onSuggestionRequest(context) {
      setItems(grammar.getSuggestions(context))
    },
    onSubmit({ value }) {
      setSubmitted(value)
    },
  })

  const api = queryInput.connect(service, normalizeProps)

  return (
    <>
      <main className="query-input">
        <div {...api.getRootProps()}>
          <label {...api.getLabelProps()}>Search issues</label>
          <div {...api.getControlProps()}>
            <div {...api.getHighlightProps()}>
              {api.tokens.map((token) => (
                <span key={token.start} {...api.getTokenProps({ token })}>
                  {token.value}
                </span>
              ))}
            </div>
            <input {...api.getInputProps()} />
            <button {...api.getClearTriggerProps()}>
              <XIcon />
            </button>
          </div>
          <div {...api.getPositionerProps()}>
            <div {...api.getContentProps()}>
              <div {...api.getListProps()}>
                {api.collection.group().map(([group, groupItems]) => (
                  <div key={group} {...api.getItemGroupProps({ id: group })}>
                    <div {...api.getItemGroupLabelProps({ htmlFor: group })}>{groupLabels[group] ?? group}</div>
                    {groupItems.map((item) => (
                      <div key={item.value} {...api.getItemProps({ item })}>
                        <span {...api.getItemTextProps({ item })}>{item.label}</span>
                        {item.description && <span {...api.getItemDescriptionProps({ item })}>{item.description}</span>}
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <output data-testid="submitted">{submitted}</output>
      </main>

      <Toolbar>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
