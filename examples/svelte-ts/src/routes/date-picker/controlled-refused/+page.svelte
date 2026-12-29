<script lang="ts">
  import * as datePicker from "@zag-js/date-picker"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import "@styles/date-picker.css"

  let value = $state.raw<datePicker.DateValue[]>([])

  const id = $props.id()
  const service = useMachine(datePicker.machine, () => ({
    id,
    locale: "en-US",
    value,
    // The owner refuses dates before 2025, and clearing
    onValueChange: (details: datePicker.ValueChangeDetails) => {
      if (details.value[0]?.year >= 2025) value = details.value
    },
  }))

  const api = $derived(datePicker.connect(service, normalizeProps))
</script>

<main class="date-picker">
  <div {...api.getRootProps()}>
    <!-- svelte-ignore a11y_label_has_associated_control -->
    <label {...api.getLabelProps()}>Start date (2025 or later)</label>
    <div {...api.getControlProps()}>
      <input {...api.getInputProps()} />
    </div>
  </div>
  <output class="date-output">Selected: {api.valueAsString.join(", ") || "-"}</output>
</main>
