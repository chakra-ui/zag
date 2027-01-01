import {
  getDismissableLayerAttrs,
  getDismissableLayerStyle,
  getDismissablePositionerStyle,
  trackDismissableElement,
  type DismissReason,
  type LayerSnapshot,
} from "@zag-js/dom-query/dismissable"
import { inertOutside } from "@zag-js/dom-query/inert"
import {
  createLiveRegion,
  type LiveRegion,
} from "@zag-js/dom-query/live-region"
import { lockScroll } from "@zag-js/dom-query/scroll-lock"
import { getPlacement, getPlacementStyles } from "@zag-js/popper"
import { Portal } from "@zag-js/react"
import { useEffect, useRef, useState } from "react"
import styles from "../../styles/machines/layer-utilities.module.css"
import { Button, Ghost, Log, Logs, Row, Stack } from "./shared"

/* -----------------------------------------------------------------------------
 * Scroll lock
 * -----------------------------------------------------------------------------*/

function useScrollLock(locked: boolean) {
  useEffect(() => {
    if (!locked) return
    return lockScroll()
  }, [locked])
}

function readPageLock() {
  const locked = document.body.hasAttribute("data-scroll-lock")
  const gap =
    document.documentElement.style.getPropertyValue("--scrollbar-width")
  return { locked, gap: gap || "—" }
}

export function ScrollLockToggle() {
  const [dialog, setDialog] = useState(false)
  const [drawer, setDrawer] = useState(false)
  useScrollLock(dialog)
  useScrollLock(drawer)

  const [page, setPage] = useState({ locked: false, gap: "—" })
  // read after the effects above ran
  useEffect(() => setPage(readPageLock()), [dialog, drawer])

  return (
    <Stack>
      <Row>
        <Button aria-pressed={dialog} onClick={() => setDialog((v) => !v)}>
          Dialog lock
        </Button>
        <Button aria-pressed={drawer} onClick={() => setDrawer((v) => !v)}>
          Drawer lock
        </Button>
      </Row>
      <Logs>
        <Log label="locks" value={Number(dialog) + Number(drawer)} />
        <Log label="page scroll" value={page.locked ? "locked" : "scrolls"} />
        <Log label="--scrollbar-width" value={page.gap} />
      </Logs>
    </Stack>
  )
}

/* -----------------------------------------------------------------------------
 * Inert outside
 * -----------------------------------------------------------------------------*/

const INERT_SECONDS = 10

export function InertOutsidePanel() {
  const panelRef = useRef<HTMLDivElement>(null)
  const [left, setLeft] = useState(0)
  const active = left > 0

  useEffect(() => {
    if (!active) return
    return inertOutside([panelRef.current])
  }, [active])

  useEffect(() => {
    if (!active) return
    const id = setTimeout(() => setLeft((n) => n - 1), 1000)
    return () => clearTimeout(id)
  }, [active, left])

  return (
    <div
      ref={panelRef}
      className={styles.Panel}
      data-active={active || undefined}
    >
      <p className={styles.Text}>
        {active
          ? "The rest of the page is inert. Try clicking or tabbing to it."
          : "Make everything outside this panel inert."}
      </p>
      <Row>
        <Button onClick={() => setLeft(active ? 0 : INERT_SECONDS)}>
          {active ? "Release" : "Make the page inert"}
        </Button>
        <Log label="releases in" value={active ? `${left}s` : "—"} />
      </Row>
    </div>
  )
}

/* -----------------------------------------------------------------------------
 * Live region
 * -----------------------------------------------------------------------------*/

type Level = "polite" | "assertive"

interface Entry {
  id: number
  level: Level
  message: string
}

const messages: Record<Level, string[]> = {
  polite: ["Draft saved", "3 results", "Item added to cart"],
  assertive: ["Connection lost", "Payment failed"],
}

// the text a screen reader hears, read back from the region element
function useRegionText(level: Level) {
  const [text, setText] = useState("")
  useEffect(() => {
    const region = document.querySelector(
      `[data-live-announcer][aria-live="${level}"]`,
    )
    if (!region) return
    const read = () => setText(region.textContent ?? "")
    read()
    const observer = new MutationObserver(read)
    observer.observe(region, {
      childList: true,
      characterData: true,
      subtree: true,
    })
    return () => observer.disconnect()
  }, [level])
  return text
}

export function LiveRegionAnnounce() {
  const regions = useRef<Record<Level, LiveRegion> | null>(null)
  const [entries, setEntries] = useState<Entry[]>([])
  const [ready, setReady] = useState(false)

  useEffect(() => {
    regions.current = {
      polite: createLiveRegion({ level: "polite" }),
      assertive: createLiveRegion({ level: "assertive" }),
    }
    setReady(true)
    return () => {
      regions.current?.polite.destroy()
      regions.current?.assertive.destroy()
      regions.current = null
    }
  }, [])

  const announce = (level: Level) => {
    const list = messages[level]
    const count = entries.filter((entry) => entry.level === level).length
    const message = list[count % list.length]
    regions.current?.[level].announce(message)
    setEntries((prev) =>
      [{ id: prev.length, level, message }, ...prev].slice(0, 4),
    )
  }

  return (
    <Stack>
      <Row>
        <Button onClick={() => announce("polite")}>Announce politely</Button>
        <Button onClick={() => announce("assertive")}>
          Announce assertively
        </Button>
        <Ghost
          onClick={() => {
            regions.current?.polite.clear()
            regions.current?.assertive.clear()
          }}
        >
          Clear
        </Ghost>
      </Row>
      {ready && <RegionTexts />}
      <ol className={styles.History} aria-label="Announced messages">
        {entries.length === 0 && (
          <li className={styles.Empty}>Nothing announced yet</li>
        )}
        {entries.map((entry) => (
          <li key={entry.id} className={styles.Entry}>
            <span className={styles.Level} data-level={entry.level}>
              {entry.level}
            </span>
            {entry.message}
          </li>
        ))}
      </ol>
    </Stack>
  )
}

function RegionTexts() {
  const polite = useRegionText("polite")
  const assertive = useRegionText("assertive")
  return (
    <Logs>
      <Log label="polite region" value={polite || "—"} />
      <Log label="assertive region" value={assertive || "—"} />
    </Logs>
  )
}

/* -----------------------------------------------------------------------------
 * Dismissable
 * -----------------------------------------------------------------------------*/

interface LayerProps {
  label: string
  onDismiss: (label: string, reason: DismissReason) => void
  children: React.ReactNode
}

const layerPopper = getPlacementStyles({ placement: "bottom-start" })

function Layer(props: LayerProps) {
  const { label, onDismiss, children } = props
  const triggerRef = useRef<HTMLButtonElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)

  // the layer outlives renders, so it reads the latest callback from here
  const onDismissRef = useRef(onDismiss)
  useEffect(() => {
    onDismissRef.current = onDismiss
  })

  useEffect(() => {
    if (!open) return
    const content = contentRef.current
    const stopPlacement = getPlacement(triggerRef.current, content, {
      placement: "bottom-start",
    })
    const stopLayer = trackDismissableElement(content, {
      type: "popover",
      exclude: [triggerRef.current],
      onLayerChange(layer) {
        content?.style.setProperty("--layer-index", String(layer.index))
      },
      onDismiss({ reason }) {
        setOpen(false)
        onDismissRef.current(label, reason)
        if (reason === "escape-key") triggerRef.current?.focus()
      },
    })
    content?.focus({ preventScroll: true })
    return () => {
      stopPlacement?.()
      stopLayer()
    }
  }, [open, label])

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={styles.LayerTrigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {label}
      </button>
      {/* stays mounted, so a layer hears when its parent closes */}
      <Portal>
        <div
          ref={contentRef}
          role="dialog"
          aria-label={label}
          tabIndex={-1}
          hidden={!open}
          className={styles.Layer}
          style={layerPopper.floating}
        >
          {children}
        </div>
      </Portal>
    </>
  )
}

export function DismissableNested() {
  const [log, setLog] = useState<string[]>([])

  const onDismiss = (label: string, reason: DismissReason) =>
    setLog((prev) => [`${label}: ${reason}`, ...prev].slice(0, 4))

  return (
    <Stack align="center">
      {/* above the button, so the layers don't cover it */}
      <ol className={styles.Dismissals} aria-label="Dismissed layers">
        {log.length === 0 && (
          <li className={styles.Empty}>Nothing dismissed yet</li>
        )}
        {log.map((entry, index) => (
          <li key={index}>{entry}</li>
        ))}
      </ol>
      <Layer label="Filters" onDismiss={onDismiss}>
        <p className={styles.Text}>Open a second layer from this one.</p>
        <Layer label="Labels" onDismiss={onDismiss}>
          <p className={styles.Text}>
            Press Escape to close this one, or click outside to close both.
          </p>
        </Layer>
      </Layer>
    </Stack>
  )
}

interface SheetProps {
  title: string
  description: string
  children?: React.ReactNode
}

function Sheet(props: SheetProps) {
  const { title, description, children } = props
  const triggerRef = useRef<HTMLButtonElement>(null)
  const contentRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(false)
  const [layer, setLayer] = useState<LayerSnapshot | null>(null)

  useEffect(() => {
    if (!open) return
    const content = contentRef.current

    const stopLayer = trackDismissableElement(content, {
      type: "dialog",
      pointerBlocking: true,
      exclude: [triggerRef.current],
      onLayerChange: setLayer,
      onDismiss({ reason }) {
        setOpen(false)
        if (reason === "escape-key") triggerRef.current?.focus()
      },
    })

    content?.focus({ preventScroll: true })
    return () => stopLayer()
  }, [open])

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        className={styles.LayerTrigger}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        {title}
      </button>
      <Portal>
        <div
          className={styles.SheetPositioner}
          style={getDismissablePositionerStyle(layer)}
          hidden={!open}
        >
          <div
            ref={contentRef}
            className={styles.Sheet}
            role="dialog"
            aria-label={title}
            tabIndex={-1}
            {...getDismissableLayerAttrs(layer)}
            style={getDismissableLayerStyle(layer, { pointerEvents: true })}
          >
            <h3 className={styles.SheetTitle}>{title}</h3>
            <p className={styles.Text}>{description}</p>
            {children}
            <Logs>
              <Log label="--layer-index" value={layer?.index ?? "—"} />
              <Log
                label="--nested-layer-count"
                value={layer?.nestedCount ?? "—"}
              />
            </Logs>
          </div>
        </div>
      </Portal>
    </>
  )
}

export function DismissableStacked() {
  return (
    <Sheet
      title="Project settings"
      description="Open Members and watch this sheet step back."
    >
      <Sheet
        title="Members"
        description="Open one more, and both sheets step back."
      >
        <Sheet
          title="Invite"
          description="Press Escape or click outside to close the top sheet."
        />
      </Sheet>
    </Sheet>
  )
}
