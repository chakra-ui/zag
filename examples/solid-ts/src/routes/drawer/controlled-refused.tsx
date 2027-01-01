import styles from "@styles/drawer.module.css"
import * as drawer from "@zag-js/drawer"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { createMemo, createSignal, createUniqueId } from "solid-js"
import { Presence } from "../../components/presence"

export default function Page() {
  const [open, setOpen] = createSignal(false)
  const [refuse, setRefuse] = createSignal(true)
  const [asked, setAsked] = createSignal<string[]>([])

  const id = createUniqueId()
  const service = useMachine(drawer.machine, () => ({
    id,
    open: open(),
    onOpenChange(details) {
      setAsked((prev) => [...prev, `${details.open ? "open" : "close"}: ${details.reason}`])
      if (!refuse()) setOpen(details.open)
    },
  }))

  const api = createMemo(() => drawer.connect(service, normalizeProps))

  return (
    <main>
      <label>
        <input type="checkbox" checked={refuse()} onChange={(event) => setRefuse(event.currentTarget.checked)} />
        Refuse changes
      </label>

      <button type="button" class={styles.trigger} onClick={() => setOpen(true)}>
        Open from the owner
      </button>

      <output aria-label="Asked">{asked().join(", ") || "-"}</output>

      <div class={styles.swipeArea} {...api().getSwipeAreaProps()} />

      <Presence class={styles.backdrop} {...api().getBackdropProps()} />
      <div class={styles.positioner} {...api().getPositionerProps()}>
        <Presence class={styles.content} {...api().getContentProps()}>
          <div class={styles.grabber} {...api().getGrabberProps()}>
            <div class={styles.grabberIndicator} {...api().getGrabberIndicatorProps()} />
          </div>
          <div {...api().getTitleProps()}>Drawer</div>
          <p {...api().getDescriptionProps()}>Its owner refuses to open or close it.</p>
          <button {...api().getCloseTriggerProps()}>Close</button>
        </Presence>
      </div>
    </main>
  )
}
