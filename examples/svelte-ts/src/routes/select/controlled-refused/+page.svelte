<script lang="ts">
  import * as select from "@zag-js/select"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/select.css"

  const collection = select.collection({
    items: [
      { value: "free", label: "Free" },
      { value: "pro", label: "Pro" },
      { value: "enterprise", label: "Enterprise" },
    ],
  })

  let value = $state(["free"])

  const id = $props.id()
  const service = useMachine(select.machine, () => ({
    id,
    name: "plan",
    collection,
    value,
    // Enterprise needs a sales call: the owner refuses it
    onValueChange: (details: select.ValueChangeDetails) => {
      if (details.value[0] !== "enterprise") value = details.value
    },
  }))

  const api = $derived(select.connect(service, normalizeProps))
</script>

<main class="select">
  <div {...api.getRootProps()}>
    <!-- svelte-ignore a11y_label_has_associated_control -->
    <label {...api.getLabelProps()}>Plan (Enterprise is refused)</label>
    <div {...api.getControlProps()}>
      <button {...api.getTriggerProps()}>
        <span>{api.valueAsString || "Select plan"}</span>
      </button>
    </div>
    <select {...api.getHiddenSelectProps()}>
      {#each collection.items as item (item.value)}
        <option value={item.value}>{item.label}</option>
      {/each}
    </select>
  </div>
  <div {...api.getPositionerProps()}>
    <div {...api.getContentProps()}>
      <ul {...api.getListProps()}>
        {#each collection.items as item (item.value)}
          <li {...api.getItemProps({ item })}>
            <span {...api.getItemTextProps({ item })}>{item.label}</span>
          </li>
        {/each}
      </ul>
    </div>
  </div>
  <output>value: {value.join(", ")}</output>
</main>
