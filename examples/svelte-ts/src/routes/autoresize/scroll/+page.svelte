<script lang="ts">
  import { autoresizeTextarea } from "@zag-js/dom-query/auto-resize"
  import { onMount } from "svelte"

  const textareaStyle =
    "display: block; width: 100%; box-sizing: border-box; resize: none; padding: 8px; font: 16px/24px sans-serif"

  let messageRef: HTMLTextAreaElement
  let notesRef: HTMLTextAreaElement

  onMount(() => {
    const cleanups = [autoresizeTextarea(messageRef), autoresizeTextarea(notesRef)]
    return () => cleanups.forEach((cleanup) => cleanup?.())
  })
</script>

<main>
  <!-- No scroll anchoring, like Safari, so a lost scroll position stays lost -->
  <div role="region" aria-label="Scroll area" style="height: 400px; overflow-y: auto; overflow-anchor: none">
    <div style="height: 300px">
      <textarea bind:this={notesRef} aria-label="Notes" rows={2} style="{textareaStyle}; max-height: 50%"></textarea>
    </div>
    <div style="height: 600px; background: #eee">Tall content</div>
    <form>
      <textarea bind:this={messageRef} aria-label="Message" rows={2} style={textareaStyle}></textarea>
      <button type="reset">Reset</button>
    </form>
  </div>
</main>
