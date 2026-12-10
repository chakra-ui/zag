<script lang="ts">
  import * as menu from "@zag-js/menu"
  import { normalizeProps, portal, useMachine } from "@zag-js/svelte"
  import type { Member } from "../../settings"

  const { member, onToggleRole, onRemove }: { member: Member; onToggleRole: () => void; onRemove: () => void } =
    $props()

  const id = $props.id()
  const service = useMachine(menu.machine, {
    id,
    onSelect: (details) => (details.value === "remove" ? onRemove() : onToggleRole()),
  })
  const api = $derived(menu.connect(service, normalizeProps))
</script>

<button {...api.getTriggerProps()} class="button" aria-label={`Actions for ${member.name}`}>⋯</button>
<div use:portal {...api.getPositionerProps()}>
  <ul {...api.getContentProps()} class="popup">
    <li {...api.getItemProps({ value: "role" })} class="item">
      {member.role === "admin" ? "Make member" : "Make admin"}
    </li>
    <li {...api.getItemProps({ value: "remove" })} class="item">Remove</li>
  </ul>
</div>
