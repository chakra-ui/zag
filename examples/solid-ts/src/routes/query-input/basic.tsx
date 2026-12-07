import * as queryInput from "@zag-js/query-input"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { XIcon } from "lucide-solid"
import { For, Show, createMemo, createSignal, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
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
  const [items, setItems] = createSignal<queryInput.Suggestion[]>([])
  const [submitted, setSubmitted] = createSignal("")

  const collection = createMemo(() => queryInput.collection({ items: items(), groupBy: (item) => item.type }))

  const id = createUniqueId()
  const service = useMachine(queryInput.machine as queryInput.Machine<queryInput.Suggestion>, () => ({
    id,
    placeholder: "Filter issues",
    tokenize: grammar.tokenize,
    collection: collection(),
    applySuggestion: grammar.applySuggestion,
    onSuggestionRequest(context) {
      setItems(grammar.getSuggestions(context))
    },
    onSubmit({ value }) {
      setSubmitted(value)
    },
  }))

  const api = createMemo(() => queryInput.connect(service, normalizeProps))

  return (
    <>
      <main class="query-input">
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
                <For each={api().collection.group()} keyed={([group]) => group}>
                  {(entry) => (
                    <div {...api().getItemGroupProps({ id: entry()[0] })}>
                      <div {...api().getItemGroupLabelProps({ htmlFor: entry()[0] })}>
                        {groupLabels[entry()[0]] ?? entry()[0]}
                      </div>
                      <For each={entry()[1]} keyed={(item) => item.value}>
                        {(item) => (
                          <div {...api().getItemProps({ item: item() })}>
                            <span {...api().getItemTextProps({ item: item() })}>{item().label}</span>
                            <Show when={item().description}>
                              <span {...api().getItemDescriptionProps({ item: item() })}>{item().description}</span>
                            </Show>
                          </div>
                        )}
                      </For>
                    </div>
                  )}
                </For>
              </div>
            </div>
          </div>
        </div>
        <output data-testid="submitted">{submitted()}</output>
      </main>

      <Toolbar>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
