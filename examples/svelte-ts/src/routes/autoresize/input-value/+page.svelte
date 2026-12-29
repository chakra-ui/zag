<script lang="ts">
  import { autoResizeInput } from "@zag-js/dom-query/auto-resize"
  import { onMount } from "svelte"
  import "@styles/autoresize.css"

  let boardRef: HTMLInputElement
  let teamRef: HTMLInputElement
  let board = $state("Roadmap")

  onMount(() => autoResizeInput(boardRef))
  onMount(() => autoResizeInput(teamRef))
</script>

<main>
  <div class="autoresize-input-width">
    <label>
      <span>Board name</span>
      <input
        bind:this={boardRef}
        value={board}
        oninput={(event) => {
          const next = event.currentTarget.value.replace(/\d/g, "")
          event.currentTarget.value = next
          board = next
        }}
        spellcheck={false}
      />
    </label>
    <button onclick={() => (board = "Roadmap for the whole team")}>Suggest a name</button>
    <button onclick={() => (board = "")}>Clear</button>

    <form>
      <label>
        <span>Team name</span>
        <input bind:this={teamRef} value="Design" spellcheck={false} />
      </label>
      <button type="reset">Reset</button>
    </form>
  </div>
</main>
