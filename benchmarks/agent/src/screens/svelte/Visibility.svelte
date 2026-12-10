<script lang="ts">
  import * as select from "@zag-js/select"
  import { normalizeProps, portal, useMachine } from "@zag-js/svelte"
  import { visibilities } from "../../settings"

  const { value, onChange }: { value: string; onChange: (value: string) => void } = $props()

  const id = $props.id()
  const collection = select.collection({ items: visibilities })
  const service = useMachine(select.machine, () => ({
    id,
    collection,
    value: [value],
    onValueChange: (details: select.ValueChangeDetails) => onChange(details.value[0]),
  }))
  const api = $derived(select.connect(service, normalizeProps))
</script>

<div {...api.getRootProps()} class="field">
  <label {...api.getLabelProps()}>Visibility</label>
  <div {...api.getControlProps()}>
    <button {...api.getTriggerProps()} class="trigger">{api.valueAsString}</button>
  </div>
  <div use:portal {...api.getPositionerProps()}>
    <ul {...api.getContentProps()} class="popup">
      {#each collection.items as item (item.value)}
        <li {...api.getItemProps({ item })} class="item">
          <span {...api.getItemTextProps({ item })}>{item.label}</span>
        </li>
      {/each}
    </ul>
  </div>
  <select {...api.getHiddenSelectProps()}></select>
</div>
