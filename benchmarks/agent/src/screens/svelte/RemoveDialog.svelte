<script lang="ts">
  import * as dialog from "@zag-js/dialog"
  import { normalizeProps, portal, useMachine } from "@zag-js/svelte"
  import type { Member } from "../../settings"

  const { member, onClose, onConfirm }: { member: Member | null; onClose: () => void; onConfirm: () => void } = $props()

  const id = $props.id()
  const service = useMachine(dialog.machine, () => ({
    id,
    role: "alertdialog" as const,
    open: member !== null,
    onOpenChange: (details: dialog.OpenChangeDetails) => !details.open && onClose(),
  }))
  const api = $derived(dialog.connect(service, normalizeProps))

  function confirm() {
    onConfirm()
    api.setOpen(false)
  }
</script>

{#if api.open}
  <div use:portal>
    <div {...api.getBackdropProps()} class="backdrop"></div>
    <div {...api.getPositionerProps()}>
      <div {...api.getContentProps()} class="dialog">
        <h2 {...api.getTitleProps()}>Remove {member?.name}?</h2>
        <p {...api.getDescriptionProps()}>They lose access to this project right away.</p>
        <div class="row">
          <button {...api.getCloseTriggerProps()} class="button">Cancel</button>
          <button type="button" class="button" onclick={confirm}>Remove</button>
        </div>
      </div>
    </div>
  </div>
{/if}
