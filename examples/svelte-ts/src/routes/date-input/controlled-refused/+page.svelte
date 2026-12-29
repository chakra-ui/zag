<script lang="ts">
  import * as dateInput from "@zag-js/date-input"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/date-input.css"

  let value = $state.raw<dateInput.DateValue[]>([dateInput.parse("2025-06-15")])

  const id = $props.id()
  const service = useMachine(dateInput.machine, () => ({
    id,
    locale: "en-US",
    value,
    // The owner refuses December
    onValueChange: (details: dateInput.ValueChangeDetails) => {
      if (details.value[0]?.month !== 12) value = details.value
    },
  }))

  const api = $derived(dateInput.connect(service, normalizeProps))
</script>

<main class="date-input">
  <div {...api.getRootProps()}>
    <!-- svelte-ignore a11y_label_has_associated_control -->
    <label {...api.getLabelProps()}>Date (not in December)</label>
    <div {...api.getControlProps()}>
      <div {...api.getSegmentGroupProps()}>
        {#each api.getSegments() as segment, i (i)}
          <span {...api.getSegmentProps({ segment })}>{segment.text}</span>
        {/each}
      </div>
    </div>
    <input {...api.getHiddenInputProps()} />
  </div>
  <output class="date-output">Selected: {api.valueAsString.join(", ") || "-"}</output>
</main>
