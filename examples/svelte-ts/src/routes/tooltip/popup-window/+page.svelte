<script lang="ts">
  import { openPopupWindow } from "@zag-js/shared"
  import { mount, onDestroy, unmount } from "svelte"
  import Tooltip from "./tooltip.svelte"

  let content: Record<string, any> | undefined

  const openPopup = () => {
    const popup = openPopupWindow()
    // Mounted rather than portalled, so Svelte handles events in the popup's document
    if (popup) content = mount(Tooltip, { target: popup.body, props: { popup } })
  }

  onDestroy(() => {
    if (content) unmount(content)
  })
</script>

<main>
  <p>Rendered into another window, where it keeps working while this page is hidden.</p>
  <button onclick={openPopup}>Open popup</button>
</main>
