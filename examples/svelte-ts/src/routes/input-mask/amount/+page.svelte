<script lang="ts">
  import { createNumberMask, trackInputMask } from "@zag-js/dom-query/mask"
  import { onMount } from "svelte"

  const mask = createNumberMask({ locale: "de-DE", formatOptions: { style: "currency", currency: "EUR" } })

  let inputRef: HTMLInputElement
  let rawValue = $state("")

  onMount(() => {
    return trackInputMask(inputRef, {
      mask,
      onValueChange: (details) => (rawValue = details.rawValue),
    })
  })
</script>

<main>
  <label>
    Amount
    <input bind:this={inputRef} type="text" inputmode="decimal" />
  </label>
  <output aria-label="Raw value">{rawValue}</output>
  <button type="button">Next</button>
</main>
