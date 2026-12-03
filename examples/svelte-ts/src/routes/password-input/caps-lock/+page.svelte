<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import * as passwordInput from "@zag-js/password-input"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { EyeIcon, EyeOffIcon, TriangleAlertIcon } from "lucide-svelte"
  import "@styles/password-input.css"

  const id = $props.id()
  const service = useMachine(passwordInput.machine, { id })

  const api = $derived(passwordInput.connect(service, normalizeProps))
</script>

<main class="password-input">
  <div {...api.getRootProps()}>
    <label {...api.getLabelProps()}>Password</label>
    <div {...api.getControlProps()}>
      <input {...api.getInputProps()} />
      <button {...api.getVisibilityTriggerProps()}>
        <span {...api.getIndicatorProps()}>
          {#if api.visible}
            <EyeIcon />
          {:else}
            <EyeOffIcon />
          {/if}
        </span>
      </button>
    </div>
    {#if api.capsLock}
      <p class="caps-lock-warning">
        <TriangleAlertIcon /> Caps Lock is on
      </p>
    {/if}
  </div>
</main>

<Toolbar viz>
  <StateVisualizer state={service} />
</Toolbar>
