<script lang="ts">
  import { createPatternMask, trackInputMask } from "@zag-js/dom-query/mask"
  import { onMount } from "svelte"

  const mask = createPatternMask("(999) 999-9999")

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
    Phone
    <input bind:this={inputRef} type="tel" />
  </label>
  <output aria-label="Raw value">{rawValue}</output>
  <button type="button">Next</button>
</main>
