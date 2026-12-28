import * as query from "@zag-js/query-input"
import { normalizeProps, useMachine } from "@zag-js/preact"
import { useId, useState } from "preact/hooks"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import "@styles/query-input.css"

const grammar = query.grammar({
  filters: {
    is: { type: "enum", values: ["open", "closed"], description: "Filter by state" },
    author: { type: "text", values: ["ada", "grace"], description: "Filter by author" },
    draft: { type: "boolean", description: "Unavailable on this plan" },
  },
})

export default function Page() {
  const [items, setItems] = useState<query.Suggestion[]>([])
  const [submissions, setSubmissions] = useState<string[]>([])

  const collection = query.collection({ items, isItemDisabled: (item) => item.label === "draft" })

  const service = useMachine(query.machine as query.Machine<query.Suggestion>, {
    id: useId(),
    name: "q",
    defaultValue: "bug ",
    placeholder: "Filter issues",
    tokenize: grammar.tokenize,
    collection,
    applySuggestion: grammar.applySuggestion,
    onSuggestionRequest(context) {
      setItems(grammar.getSuggestions(context))
    },
  })

  const api = query.connect(service, normalizeProps)

  return (
    <>
      <main className="query-input">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            const value = String(new FormData(event.currentTarget).get("q"))
            setSubmissions((prev) => [...prev, value])
          }}
        >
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
          <div className="hstack">
            <button type="submit">Search</button>
            <button type="reset">Reset</button>
          </div>
        </form>
        <output>submitted: {JSON.stringify(submissions)}</output>
      </main>

      <Toolbar>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
