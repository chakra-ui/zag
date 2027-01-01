<script lang="ts">
  import * as drawer from "@zag-js/drawer"
  import { normalizeProps, useMachine } from "@zag-js/svelte"
  import Presence from "#lib/components/presence.svelte"
  import styles from "@styles/drawer.module.css"

  let open = $state(false)
  let refuse = $state(true)
  let asked = $state<string[]>([])

  const id = $props.id()
  const service = useMachine(drawer.machine, () => ({
    id,
    open,
    onOpenChange(details) {
      asked.push(`${details.open ? "open" : "close"}: ${details.reason}`)
      if (!refuse) open = details.open
    },
  }))

  const api = $derived(drawer.connect(service, normalizeProps))
</script>

<main>
  <label>
    <input type="checkbox" bind:checked={refuse} />
    Refuse changes
  </label>

  <button type="button" class={styles.trigger} onclick={() => (open = true)}>Open from the owner</button>

  <output aria-label="Asked">{asked.join(", ") || "-"}</output>

  <div class={styles.swipeArea} {...api.getSwipeAreaProps()}></div>

  <Presence class={styles.backdrop} {...api.getBackdropProps()}></Presence>
  <div class={styles.positioner} {...api.getPositionerProps()}>
    <Presence class={styles.content} {...api.getContentProps()}>
      <div class={styles.grabber} {...api.getGrabberProps()}>
        <div class={styles.grabberIndicator} {...api.getGrabberIndicatorProps()}></div>
      </div>
      <div {...api.getTitleProps()}>Drawer</div>
      <p {...api.getDescriptionProps()}>Its owner refuses to open or close it.</p>
      <button {...api.getCloseTriggerProps()}>Close</button>
    </Presence>
  </div>
</main>
