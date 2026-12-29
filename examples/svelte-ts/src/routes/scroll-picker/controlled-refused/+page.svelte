<script lang="ts">
  import * as scrollPicker from "@zag-js/scroll-picker"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/scroll-picker.css"

  const collection = scrollPicker.collection({
    items: ["React", "Vue", "Svelte", "Solid", "Preact", "Lit"],
  })

  let value = $state<string | null>("Vue")

  const id = $props.id()
  const service = useMachine(scrollPicker.machine, () => ({
    id,
    collection,
    value,
    // The owner refuses Svelte
    onValueChange: (details: scrollPicker.ValueChangeDetails) => {
      if (details.value !== "Svelte") value = details.value
    },
  }))

  const api = $derived(scrollPicker.connect(service, normalizeProps))
</script>

<main class="scroll-picker">
  <div {...api.getRootProps()}>
    <!-- svelte-ignore a11y_label_has_associated_control -->
    <label {...api.getLabelProps()}>Framework</label>
    <div {...api.getControlProps()}>
      <div {...api.getViewportProps()}>
        {#each collection.items as item (item)}
          <div {...api.getItemProps({ item })}>
            <span>{item}</span>
          </div>
        {/each}
      </div>
      <div {...api.getIndicatorProps()}></div>
    </div>
    <input {...api.getHiddenInputProps()} />
  </div>
  <output>value: {value} (Svelte is refused)</output>
</main>
