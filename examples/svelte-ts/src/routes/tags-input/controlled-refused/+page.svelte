<script lang="ts">
  import * as tagsInput from "@zag-js/tags-input"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import { XIcon } from "lucide-svelte"
  import "@styles/tags-input.css"

  let inputValue = $state("")

  const id = $props.id()
  const service = useMachine(tagsInput.machine, () => ({
    id,
    defaultValue: ["React"],
    inputValue,
    // The owner refuses digits
    onInputValueChange: (details: tagsInput.InputValueChangeDetails) => {
      if (!/\d/.test(details.inputValue)) inputValue = details.inputValue
    },
  }))

  const api = $derived(tagsInput.connect(service, normalizeProps))
</script>

<main class="tags-input">
  <div {...api.getRootProps()}>
    <!-- svelte-ignore a11y_label_has_associated_control -->
    <label {...api.getLabelProps()}>Frameworks (no digits)</label>
    <div {...api.getControlProps()}>
      {#each api.value as value, index (index)}
        <span {...api.getItemProps({ index, value })}>
          <div {...api.getItemPreviewProps({ index, value })}>
            <span {...api.getItemTextProps({ index, value })}>{value}</span>
            <button {...api.getItemRemoveTriggerProps({ index, value })}>
              <XIcon />
            </button>
          </div>
          <input {...api.getItemInputProps({ index, value })} />
        </span>
      {/each}
      <input {...api.getInputProps()} />
    </div>
    <input {...api.getHiddenInputProps()} />
  </div>
  <output>text: {JSON.stringify(inputValue)}</output>
</main>
