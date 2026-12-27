<script lang="ts">
  import Portal from "#lib/components/portal.svelte"
  import * as select from "@zag-js/select"
  import type { LocationNode } from "@zag-js/shared"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { ChevronsUpDownIcon } from "lucide-svelte"

  interface Props {
    label: string
    name: string
    items: LocationNode[]
    value: string | null
    onValueChange: (value: string | null) => void
  }

  const { label, name, items, value, onValueChange }: Props = $props()

  const id = $props.id()
  const service = useMachine(select.machine as select.Machine<LocationNode>, () => ({
    id,
    collection: select.collection({ items }),
    name,
    disabled: items.length === 0,
    value: value ? [value] : [],
    onValueChange: (details: select.ValueChangeDetails<LocationNode>) => onValueChange(details.value[0] ?? null),
  }))

  const api = $derived(select.connect(service, normalizeProps))
</script>

<div {...api.getRootProps()}>
  <!-- svelte-ignore a11y_label_has_associated_control -->
  <label {...api.getLabelProps()}>{label}</label>
  <div {...api.getControlProps()}>
    <button type="button" {...api.getTriggerProps()}>
      <span>{api.valueAsString || "Select option"}</span>
      <span {...api.getIndicatorProps()}>
        <ChevronsUpDownIcon />
      </span>
    </button>
  </div>

  <select {...api.getHiddenSelectProps()}>
    {#if api.empty}
      <option value=""></option>
    {/if}
    {#each items as item (item.value)}
      <option value={item.value}>{item.label}</option>
    {/each}
  </select>

  <Portal>
    <div {...api.getPositionerProps()}>
      <div {...api.getContentProps()}>
        <div {...api.getListProps()}>
          {#each items as item (item.value)}
            <div {...api.getItemProps({ item })}>
              <span {...api.getItemTextProps({ item })}>{item.label}</span>
              <span {...api.getItemIndicatorProps({ item })}>✓</span>
            </div>
          {/each}
        </div>
      </div>
    </div>
  </Portal>
</div>
