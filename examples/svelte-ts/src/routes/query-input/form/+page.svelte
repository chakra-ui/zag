<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import * as query from "@zag-js/query-input"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/query-input.css"

  const grammar = query.grammar({
    filters: {
      is: { type: "enum", values: ["open", "closed"], description: "Filter by state" },
      author: { type: "text", values: ["ada", "grace"], description: "Filter by author" },
      draft: { type: "boolean", description: "Unavailable on this plan" },
    },
  })

  let items = $state.raw<query.Suggestion[]>([])
  let submissions = $state<string[]>([])

  const collection = $derived(query.collection({ items, isItemDisabled: (item) => item.label === "draft" }))

  const id = $props.id()
  const service = useMachine(query.machine as query.Machine<query.Suggestion>, () => ({
    id,
    name: "q",
    defaultValue: "bug ",
    placeholder: "Filter issues",
    tokenize: grammar.tokenize,
    collection,
    applySuggestion: grammar.applySuggestion,
    onSuggestionRequest(context) {
      items = grammar.getSuggestions(context)
    },
  }))

  const api = $derived(query.connect(service, normalizeProps))
</script>

<main class="query-input">
  <form
    onsubmit={(event) => {
      event.preventDefault()
      submissions.push(String(new FormData(event.currentTarget).get("q")))
    }}
  >
    <div {...api.getRootProps()}>
      <!-- svelte-ignore a11y_label_has_associated_control -->
      <label {...api.getLabelProps()}>Search issues</label>
      <div {...api.getControlProps()}>
        <div {...api.getHighlightProps()}>
          {#each api.tokens as token (token.start)}<span {...api.getTokenProps({ token })}>{token.value}</span>{/each}
        </div>
        <input {...api.getInputProps()} />
      </div>
      <div {...api.getPositionerProps()}>
        <div {...api.getContentProps()}>
          <div {...api.getListProps()}>
            {#each api.collection.items as item (item.value)}
              <div {...api.getItemProps({ item })}>
                <span {...api.getItemTextProps({ item })}>{item.label}</span>
              </div>
            {/each}
          </div>
        </div>
      </div>
    </div>
    <div class="hstack">
      <button type="submit">Search</button>
      <button type="reset">Reset</button>
    </div>
  </form>
  <output>submitted: {JSON.stringify(submissions)}</output>
</main>

<Toolbar>
  <StateVisualizer state={service} />
</Toolbar>
