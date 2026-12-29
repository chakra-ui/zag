<script lang="ts">
  import * as combobox from "@zag-js/combobox"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/combobox.css"

  const collection = combobox.collection({
    items: [
      { value: "react", label: "React" },
      { value: "solid", label: "Solid" },
      { value: "vue", label: "Vue" },
    ],
  })

  let value = $state(["react"])

  const id = $props.id()
  const service = useMachine(combobox.machine, () => ({
    id,
    collection,
    value,
    // The owner refuses Vue, and clearing
    onValueChange: (details: combobox.ValueChangeDetails) => {
      if (details.value.length > 0 && details.value[0] !== "vue") value = details.value
    },
  }))

  const api = $derived(combobox.connect(service, normalizeProps))
</script>

<main class="combobox">
  <div {...api.getRootProps()}>
    <!-- svelte-ignore a11y_label_has_associated_control -->
    <label {...api.getLabelProps()}>Framework (Vue is refused)</label>
    <div {...api.getControlProps()}>
      <input {...api.getInputProps()} />
      <button {...api.getTriggerProps()}>▼</button>
      <button {...api.getClearTriggerProps()}>✕</button>
    </div>
  </div>
  <div {...api.getPositionerProps()}>
    <div {...api.getContentProps()}>
      <div {...api.getListProps()}>
        {#each collection.items as item (item.value)}
          <div {...api.getItemProps({ item })}>
            <span>{item.label}</span>
          </div>
        {/each}
      </div>
    </div>
  </div>
  <output>value: {value.join(", ")}</output>
</main>
