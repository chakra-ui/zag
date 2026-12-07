<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import * as queryInput from "@zag-js/query-input"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { XIcon } from "lucide-svelte"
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

  let items = $state.raw<queryInput.Suggestion[]>([])
  let submitted = $state("")

  const collection = $derived(queryInput.collection({ items, groupBy: (item) => item.type }))

  const id = $props.id()
  const service = useMachine(queryInput.machine as queryInput.Machine<queryInput.Suggestion>, () => ({
    id,
    placeholder: "Filter issues",
    tokenize: grammar.tokenize,
    collection,
    applySuggestion: grammar.applySuggestion,
    onSuggestionRequest(context) {
      items = grammar.getSuggestions(context)
    },
    onSubmit({ value }) {
      submitted = value
    },
  }))

  const api = $derived(queryInput.connect(service, normalizeProps))
</script>

<main class="query-input">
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
          {#each api.collection.group() as [group, groupItems] (group)}
            <div {...api.getItemGroupProps({ id: group })}>
              <div {...api.getItemGroupLabelProps({ htmlFor: group })}>{groupLabels[group] ?? group}</div>
              {#each groupItems as item (item.value)}
                <div {...api.getItemProps({ item })}>
                  <span {...api.getItemTextProps({ item })}>{item.label}</span>
                  {#if item.description}
                    <span {...api.getItemDescriptionProps({ item })}>{item.description}</span>
                  {/if}
                </div>
              {/each}
            </div>
          {/each}
        </div>
      </div>
    </div>
  </div>
  <output data-testid="submitted">{submitted}</output>
</main>

<Toolbar>
  <StateVisualizer state={service} />
</Toolbar>
