<script lang="ts">
  import Presence from "#lib/components/presence.svelte"
  import * as popover from "@zag-js/popover"
  import { normalizeProps, portal, useMachine } from "@zag-js/svelte"

  const id = $props.id()
  const service = useMachine(popover.machine, {
    id,
    modal: false,
    portalled: true,
  })

  const api = $derived(popover.connect(service, normalizeProps))
</script>

<main class="popover">
  <div data-part="root">
    <button data-testid="button-before">Button :before</button>

    <button data-testid="popover-trigger" {...api.getTriggerProps()}>Click me</button>

    <div use:portal {...api.getPositionerProps()}>
      <Presence data-testid="popover-content" class="popover-content" {...api.getContentProps()}>
        <a href="#" data-testid="focusable-link">Focusable Link</a>
        <input data-testid="input" placeholder="input" />
        <button data-testid="popover-close-button" {...api.getCloseTriggerProps()}>X</button>
      </Presence>
    </div>
  </div>
</main>
