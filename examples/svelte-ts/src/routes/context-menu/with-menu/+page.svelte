<script lang="ts">
  import Portal from "#lib/components/portal.svelte"
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import * as menu from "@zag-js/menu"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/menu.css"

  const id = $props.id()
  const menuService = useMachine(menu.machine, { id: `${id}-menu` })
  const contextService = useMachine(menu.machine, { id: `${id}-context` })

  const menuApi = $derived(menu.connect(menuService, normalizeProps))
  const contextApi = $derived(menu.connect(contextService, normalizeProps))
</script>

<main class="context-menu">
  <button {...menuApi.getTriggerProps()}>Actions</button>
  <Portal>
    <div {...menuApi.getPositionerProps()}>
      <div {...menuApi.getContentProps()}>
        <ul {...menuApi.getListProps()}>
          <li {...menuApi.getItemProps({ value: "edit" })}>Edit</li>
          <li {...menuApi.getItemProps({ value: "delete" })}>Delete</li>
        </ul>
      </div>
    </div>
  </Portal>

  <div {...contextApi.getContextTriggerProps()}>Right Click here</div>
  <Portal>
    <div {...contextApi.getPositionerProps()}>
      <div {...contextApi.getContentProps()}>
        <ul {...contextApi.getListProps()}>
          <li {...contextApi.getItemProps({ value: "copy" })}>Copy</li>
          <li {...contextApi.getItemProps({ value: "paste" })}>Paste</li>
        </ul>
      </div>
    </div>
  </Portal>
</main>

<Toolbar controls={null}>
  <StateVisualizer state={contextService} />
</Toolbar>
