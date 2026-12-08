import { useEffect, useRef, useState } from "react"
import {
  getPlacement,
  getPlacementStyles,
  type Placement,
} from "@zag-js/popper"
import styles from "../../styles/machines/positioning.module.css"
import { Button, Controls, Log, Logs, Stack } from "./shared"

const placements: Placement[] = [
  "top",
  "right",
  "bottom",
  "left",
  "bottom-start",
  "bottom-end",
]

export function PositioningPlacement() {
  const anchorRef = useRef<HTMLButtonElement>(null)
  const floatingRef = useRef<HTMLDivElement>(null)
  const arrowRef = useRef<HTMLDivElement>(null)
  const [open, setOpen] = useState(true)
  const [placement, setPlacement] = useState<Placement>("bottom")
  const [current, setCurrent] = useState<Placement>()

  useEffect(() => {
    if (!open) return
    return getPlacement(anchorRef.current, floatingRef.current, {
      placement,
      getArrowElement: () => arrowRef.current,
      onComplete(data) {
        setCurrent(data.placement)
      },
    })
  }, [open, placement])

  const popper = getPlacementStyles({ placement: current })

  return (
    <Stack align="center">
      <div className={styles.Stage}>
        <button
          ref={anchorRef}
          type="button"
          className={styles.Anchor}
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
        >
          Anchor
        </button>
        <div
          ref={floatingRef}
          className={styles.Floating}
          style={popper.floating}
          hidden={!open}
        >
          <div ref={arrowRef} className={styles.Arrow} style={popper.arrow}>
            <div className={styles.ArrowTip} style={popper.arrowTip} />
          </div>
          Placed {current}
        </div>
      </div>
      <Controls>
        {placements.map((value) => (
          <Button
            key={value}
            aria-pressed={placement === value}
            onClick={() => setPlacement(value)}
          >
            {value}
          </Button>
        ))}
      </Controls>
      <Logs>
        <Log label="placement" value={placement} />
        <Log label="onComplete placement" value={current ?? "—"} />
      </Logs>
    </Stack>
  )
}

interface Point {
  x: number
  y: number
}

export function PositioningPoint() {
  const areaRef = useRef<HTMLDivElement>(null)
  const floatingRef = useRef<HTMLDivElement>(null)
  // relative to the area, so the anchor scrolls with it
  const [point, setPoint] = useState<Point | null>(null)
  const [current, setCurrent] = useState<Placement>()

  useEffect(() => {
    const area = areaRef.current
    if (!point || !area) return
    const anchor = {
      contextElement: area,
      getBoundingClientRect() {
        const rect = area.getBoundingClientRect()
        return new DOMRect(rect.x + point.x, rect.y + point.y, 0, 0)
      },
    }
    return getPlacement(anchor, floatingRef.current, {
      placement: "bottom-start",
      gutter: 4,
      onComplete(data) {
        setCurrent(data.placement)
      },
    })
  }, [point])

  useEffect(() => {
    if (!point) return
    const close = (event: Event) => {
      if (event instanceof KeyboardEvent && event.key !== "Escape") return
      if (floatingRef.current?.contains(event.target as Node)) return
      setPoint(null)
    }
    document.addEventListener("pointerdown", close)
    document.addEventListener("keydown", close)
    return () => {
      document.removeEventListener("pointerdown", close)
      document.removeEventListener("keydown", close)
    }
  }, [point])

  const popper = getPlacementStyles({ placement: current })

  return (
    <Stack align="center">
      <div
        ref={areaRef}
        tabIndex={0}
        className={styles.Area}
        onContextMenu={(event) => {
          event.preventDefault()
          const rect = event.currentTarget.getBoundingClientRect()
          // a context menu key press has no pointer position
          const fromKey = event.clientX === 0 && event.clientY === 0
          setPoint({
            x: fromKey ? rect.width / 2 : event.clientX - rect.x,
            y: fromKey ? rect.height / 2 : event.clientY - rect.y,
          })
        }}
      >
        Right-click anywhere here
      </div>
      <div
        ref={floatingRef}
        className={styles.Menu}
        style={popper.floating}
        hidden={!point}
      >
        {point && `At ${Math.round(point.x)}, ${Math.round(point.y)}`}
      </div>
      <Logs>
        <Log
          label="point"
          value={point ? `${Math.round(point.x)}, ${Math.round(point.y)}` : "—"}
        />
      </Logs>
    </Stack>
  )
}

export const positioningExamples = {
  PositioningPlacement,
  PositioningPoint,
}
