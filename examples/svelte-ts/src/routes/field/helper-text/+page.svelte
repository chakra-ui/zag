<script lang="ts">
  import * as field from "@zag-js/field"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import Toolbar from "#lib/components/toolbar.svelte"
  import StateVisualizer from "#lib/components/state-visualizer.svelte"
  import "@styles/field.css"

  const TAKEN_USERNAMES = ["admin"]

  const VISIBILITY_NOTES = {
    public: "Shown on your public profile.",
    private: "Only you can see this.",
  }

  type Visibility = keyof typeof VISIBILITY_NOTES

  let visibility = $state<Visibility>("public")
  let showNote = $state(true)

  const id = $props.id()
  const service = useMachine(field.machine, () => ({
    id,
    required: true,
    validationMode: "onChange" as const,
    validate({ value }: field.ValidateDetails) {
      if (TAKEN_USERNAMES.includes(value)) return "This username is taken."
    },
  }))

  const api = $derived(field.connect(service, normalizeProps))
</script>

<main class="field-page">
  <h1>Field — Helper Text</h1>
  <div class="options">
    <label>
      Visibility
      <select bind:value={visibility}>
        <option value="public">Public</option>
        <option value="private">Private</option>
      </select>
    </label>
    <label><input type="checkbox" bind:checked={showNote} /> Show visibility note</label>
  </div>
  <form onsubmit={(e) => e.preventDefault()}>
    <div {...api.getRootProps()}>
      <label {...api.getLabelProps()}>Username</label>
      <input {...api.getInputProps()} minlength={3} placeholder="admin is taken" />
      <span {...api.getHelperTextProps()}>Use at least 3 characters.</span>
      {#if showNote}
        <span {...api.getHelperTextProps({ value: visibility })}>{VISIBILITY_NOTES[visibility]}</span>
      {/if}
      {#if api.valid}
        <span {...api.getHelperTextProps({ value: "success" })}>Username is available.</span>
      {/if}
      <span {...api.getErrorTextProps()}>{api.errors[0]}</span>
    </div>
    <div class="actions">
      <button type="submit">Submit</button>
      <button type="reset">Reset</button>
    </div>
  </form>
</main>

<Toolbar viz>
  <StateVisualizer state={service} />
</Toolbar>
