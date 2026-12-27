<script lang="ts">
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import * as passwordInput from "@zag-js/password-input"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { EyeIcon, EyeOffIcon } from "lucide-svelte"

  let output = $state("")

  const id = $props.id()
  const service = useMachine(passwordInput.machine, { id, name: "password" })

  const api = $derived(passwordInput.connect(service, normalizeProps))
</script>

<main class="password-input">
  <form
    onsubmit={(e) => {
      e.preventDefault()
      output = [...new FormData(e.currentTarget).keys()].join(", ")
    }}
    onreset={() => (output = "")}
  >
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
    </div>
    <button type="submit">Submit</button>
    <button type="reset">Reset</button>
  </form>
  <output>{output && `Submitted: ${output}`}</output>
</main>

<Toolbar>
  <StateVisualizer state={service} />
</Toolbar>
