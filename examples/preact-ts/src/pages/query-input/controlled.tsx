import * as query from "@zag-js/query-input"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { XIcon } from "lucide-preact"
import { useId, useState } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import "@styles/query-input.css"

const grammar = query.grammar({
  filters: {
    is: { type: "enum", values: ["open", "closed", "merged", "draft"], description: "Filter by state" },
    author: { type: "text", values: ["ada", "grace", "linus"], description: "Filter by author" },
  },
})

export default function Page() {
  const [items, setItems] = useState<query.Suggestion[]>([])
  const [value, setValue] = useState("")

  const collection = query.collection({ items })

  const service = useMachine(query.machine as query.Machine<query.Suggestion>, {
    id: useId(),
    placeholder: "Filter issues",
    tokenize: grammar.tokenize,
    collection,
    applySuggestion: grammar.applySuggestion,
    onSuggestionRequest(context) {
      setItems(grammar.getSuggestions(context))
    },
    value,
    onValueChange(details) {
      setValue(details.value)
    },
  })

  const api = query.connect(service, normalizeProps)

  return (
    <>
      <main className="query-input">
        <div className="hstack">
          <button onClick={() => setValue("")}>Reset</button>
          <button onClick={() => setValue("is:open")}>Set to is:open</button>
        </div>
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
                {api.collection.items.map((item) => (
                  <div key={item.value} {...api.getItemProps({ item })}>
                    <span {...api.getItemTextProps({ item })}>{item.label}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
        <output>value: {JSON.stringify(value)}</output>
      </main>

      <Toolbar>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
