<script lang="ts">
  import { lockScroll } from "@zag-js/dom-query/scroll-lock"
  import "@styles/scroll-lock.css"

  let locked = $state(false)

  $effect(() => {
    if (!locked) return
    return lockScroll()
  })
</script>

<main>
  <div class="scrollbar-gutter">
    <div class="header">Northwind Design</div>
    <p class="hint">Lock scrolling and watch the header keep its width.</p>
    <button aria-pressed={locked} onclick={() => (locked = !locked)}>
      {locked ? "Unlock scrolling" : "Lock scrolling"}
    </button>
  </div>
</main>
