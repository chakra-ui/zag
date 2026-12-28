import * as query from "@zag-js/query-input"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { For, createMemo, createSignal, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import "@styles/query-input.css"

const grammar = query.grammar({
  filters: {
    is: { type: "enum", values: ["open", "closed"], description: "Filter by state" },
    author: { type: "text", values: ["ada", "grace"], description: "Filter by author" },
    draft: { type: "boolean", description: "Unavailable on this plan" },
  },
})

export default function Page() {
  const [items, setItems] = createSignal<query.Suggestion[]>([])
  const [submissions, setSubmissions] = createSignal<string[]>([])

  const collection = createMemo(() =>
    query.collection({ items: items(), isItemDisabled: (item) => item.label === "draft" }),
  )

  const id = createUniqueId()
  const service = useMachine(query.machine as query.Machine<query.Suggestion>, () => ({
    id,
    name: "q",
    defaultValue: "bug ",
    placeholder: "Filter issues",
    tokenize: grammar.tokenize,
    collection: collection(),
    applySuggestion: grammar.applySuggestion,
    onSuggestionRequest(context) {
      setItems(grammar.getSuggestions(context))
    },
  }))

  const api = createMemo(() => query.connect(service, normalizeProps))

  return (
    <>
      <main class="query-input">
        <form
          onSubmit={(event) => {
            event.preventDefault()
            const value = String(new FormData(event.currentTarget).get("q"))
            setSubmissions((prev) => [...prev, value])
          }}
        >
          <div {...api().getRootProps()}>
            <label {...api().getLabelProps()}>Search issues</label>
            <div {...api().getControlProps()}>
              <div {...api().getHighlightProps()}>
                <For each={api().tokens} keyed={(token) => token.start}>
                  {(token) => <span {...api().getTokenProps({ token: token() })}>{token().value}</span>}
                </For>
              </div>
              <input {...api().getInputProps()} />
            </div>
            <div {...api().getPositionerProps()}>
              <div {...api().getContentProps()}>
                <div {...api().getListProps()}>
                  <For each={api().collection.items} keyed={(item) => item.value}>
                    {(item) => (
                      <div {...api().getItemProps({ item: item() })}>
                        <span {...api().getItemTextProps({ item: item() })}>{item().label}</span>
                      </div>
                    )}
                  </For>
                </div>
              </div>
            </div>
          </div>
          <div class="hstack">
            <button type="submit">Search</button>
            <button type="reset">Reset</button>
          </div>
        </form>
        <output>submitted: {JSON.stringify(submissions())}</output>
      </main>

      <Toolbar>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
