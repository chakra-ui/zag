import { inertOutside } from "@zag-js/dom-query/inert"
import {
  createLiveRegion,
  type LiveRegion,
} from "@zag-js/dom-query/live-region"
import { lockScroll } from "@zag-js/dom-query/scroll-lock"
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

function ScrollLockToggle() {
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

function InertOutsidePanel() {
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

function LiveRegionAnnounce() {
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

export const layerUtilitiesExamples = {
  ScrollLockToggle,
  InertOutsidePanel,
  LiveRegionAnnounce,
}
