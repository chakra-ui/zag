<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import * as query from "@zag-js/query-input"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { XIcon } from "lucide-svelte"
  import "@styles/query-input.css"

  const grammar = query.grammar({
    filters: {
      is: { type: "enum", values: ["open", "closed", "merged", "draft"], description: "Filter by state" },
      author: { type: "text", values: ["ada", "grace", "linus"], description: "Filter by author" },
    },
  })

  let items = $state.raw<query.Suggestion[]>([])
  let value = $state("")

  const collection = $derived(query.collection({ items }))

  const id = $props.id()
  const service = useMachine(query.machine as query.Machine<query.Suggestion>, () => ({
    id,
    placeholder: "Filter issues",
    tokenize: grammar.tokenize,
    collection,
    applySuggestion: grammar.applySuggestion,
    onSuggestionRequest(context) {
      items = grammar.getSuggestions(context)
    },
    value,
    onValueChange(details) {
      value = details.value
    },
  }))

  const api = $derived(query.connect(service, normalizeProps))
</script>

<main class="query-input">
  <div class="hstack">
    <button onclick={() => (value = "")}>Reset</button>
    <button onclick={() => (value = "is:open")}>Set to is:open</button>
  </div>
  <div {...api.getRootProps()}>
    <!-- svelte-ignore a11y_label_has_associated_control -->
    <label {...api.getLabelProps()}>Search issues</label>
    <div {...api.getControlProps()}>
      <div {...api.getHighlightProps()}>
        {#each api.tokens as token (token.start)}<span {...api.getTokenProps({ token })}>{token.value}</span>{/each}
      </div>
      <input {...api.getInputProps()} />
      <button {...api.getClearTriggerProps()}>
        <XIcon />
      </button>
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
  <output>value: {JSON.stringify(value)}</output>
</main>

<Toolbar>
  <StateVisualizer state={service} />
</Toolbar>
