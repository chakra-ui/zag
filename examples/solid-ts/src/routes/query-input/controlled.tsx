import * as query from "@zag-js/query-input"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { XIcon } from "lucide-solid"
import { For, createMemo, createSignal, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import "@styles/query-input.css"

const grammar = query.grammar({
  filters: {
    is: { type: "enum", values: ["open", "closed", "merged", "draft"], description: "Filter by state" },
    author: { type: "text", values: ["ada", "grace", "linus"], description: "Filter by author" },
  },
})

export default function Page() {
  const [items, setItems] = createSignal<query.Suggestion[]>([])
  const [value, setValue] = createSignal("")

  const collection = createMemo(() => query.collection({ items: items() }))

  const id = createUniqueId()
  const service = useMachine(query.machine as query.Machine<query.Suggestion>, () => ({
    id,
    placeholder: "Filter issues",
    tokenize: grammar.tokenize,
    collection: collection(),
    applySuggestion: grammar.applySuggestion,
    onSuggestionRequest(context) {
      setItems(grammar.getSuggestions(context))
    },
    value: value(),
    onValueChange(details) {
      setValue(details.value)
    },
  }))

  const api = createMemo(() => query.connect(service, normalizeProps))

  return (
    <>
      <main class="query-input">
        <div class="hstack">
          <button onClick={() => setValue("")}>Reset</button>
          <button onClick={() => setValue("is:open")}>Set to is:open</button>
        </div>
        <div {...api().getRootProps()}>
          <label {...api().getLabelProps()}>Search issues</label>
          <div {...api().getControlProps()}>
            <div {...api().getHighlightProps()}>
              <For each={api().tokens} keyed={(token) => token.start}>
                {(token) => <span {...api().getTokenProps({ token: token() })}>{token().value}</span>}
              </For>
            </div>
            <input {...api().getInputProps()} />
            <button {...api().getClearTriggerProps()}>
              <XIcon />
            </button>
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
        <output>value: {JSON.stringify(value())}</output>
      </main>

      <Toolbar>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
