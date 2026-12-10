<script lang="ts">
  import * as accordion from "@zag-js/accordion"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { channels, keepPanels, type Settings } from "../../settings"
  import NotificationSwitch from "./NotificationSwitch.svelte"

  const {
    settings,
    onChange,
  }: { settings: Settings; onChange: (channel: "email" | "slack", value: string, on: boolean) => void } = $props()

  const id = $props.id()
  const service = useMachine(accordion.machine, { id, collapsible: true })
  const api = $derived(accordion.connect(service, normalizeProps))
</script>

<div {...api.getRootProps()}>
  {#each channels as channel (channel.value)}
    <div {...api.getItemProps({ value: channel.value })}>
      <button {...api.getItemTriggerProps({ value: channel.value })} class="button">{channel.label}</button>
      {#if keepPanels || api.value.includes(channel.value)}
        <div {...api.getItemContentProps({ value: channel.value })} class="screen">
          {#each channel.notifications as item (item.value)}
            <NotificationSwitch
              label={item.label}
              checked={settings[channel.value][item.value]}
              onChange={(on) => onChange(channel.value, item.value, on)}
            />
          {/each}
        </div>
      {/if}
    </div>
  {/each}
</div>
