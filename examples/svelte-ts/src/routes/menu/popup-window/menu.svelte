<script lang="ts">
  import * as menu from "@zag-js/menu"
  import { normalizeProps, useMachine } from "@zag-js/svelte"

  interface Props {
    popup: Document
  }

  const { popup }: Props = $props()

  const id = $props.id()
  const service = useMachine(menu.machine, { id, getRootNode: () => popup })
  const api = $derived(menu.connect(service, normalizeProps))
</script>

<main>
  <button {...api.getTriggerProps()}>Actions</button>
  <div {...api.getPositionerProps()}>
    <ul {...api.getContentProps()}>
      <li {...api.getItemProps({ value: "edit" })}>Edit</li>
      <li {...api.getItemProps({ value: "copy" })}>Copy</li>
    </ul>
  </div>
  <p>Outside</p>
</main>
