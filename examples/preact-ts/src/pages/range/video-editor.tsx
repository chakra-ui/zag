import { trackDrag } from "@zag-js/dom-query/drag"
import {
  applyRangeEdit,
  createRangeEdit,
  createRangeScale,
  getNearestTrack,
  getRangeTicks,
  rippleRange,
  stepRange,
  type RangeEdge,
  type RangeChangeResult,
  type RangeRules,
  type TrackRange,
} from "@zag-js/utils/range"
import { createLiveRegion, type LiveRegion } from "@zag-js/dom-query/live-region"
import { useEffect, useRef, useState } from "preact/hooks"
import "@styles/range-video-editor.css"

interface Clip extends TrackRange {
  track: string
  title: string
  kind: "video" | "audio"
}

// the dragged clip, and every clip the edit moves
type Draft = RangeChangeResult<Clip> & { id: string }

const tracks = [
  { id: "v2", label: "V2", kind: "video" },
  { id: "v1", label: "V1", kind: "video" },
  { id: "a1", label: "A1", kind: "audio" },
] as const

const DURATION = 60
const FPS = 30
// how close, in px, an edge must come to the playhead or another clip to stick to it
const SNAP_PX = 8
// how far a press moves before it edits, so a click stays a click
const DRAG_THRESHOLD = 4
const TICK_STEPS = [1, 2, 5, 10, 15, 30, 60]

const initialClips: Clip[] = [
  { id: "intro", track: "v1", title: "Intro", kind: "video", start: 0, end: 8 },
  { id: "interview", track: "v1", title: "Interview", kind: "video", start: 8, end: 26 },
  { id: "broll", track: "v2", title: "B-roll", kind: "video", start: 14, end: 20 },
  { id: "outro", track: "v1", title: "Outro", kind: "video", start: 32, end: 40 },
  { id: "music", track: "a1", title: "Music", kind: "audio", start: 0, end: 36 },
]

const timecode = (seconds: number) => {
  const m = Math.floor(seconds / 60)
  const s = Math.floor(seconds % 60)
  const f = Math.round((seconds % 1) * FPS)
  return `${m}:${String(s).padStart(2, "0")}:${String(f).padStart(2, "0")}`
}

export default function Page() {
  const [clips, setClips] = useState(initialClips)
  const [draft, setDraft] = useState<Draft | null>(null)
  const [playhead, setPlayhead] = useState(10)
  const [zoom, setZoom] = useState(1)
  const [viewStart, setViewStart] = useState(0)
  const [snapping, setSnapping] = useState(true)
  const [ripple, setRipple] = useState(false)
  const [rulerWidth, setRulerWidth] = useState(0)
  const tracksRef = useRef<Record<string, HTMLDivElement | null>>({})
  const rulerRef = useRef<HTMLDivElement | null>(null)
  const liveRegion = useRef<LiveRegion | null>(null)

  useEffect(() => {
    liveRegion.current = createLiveRegion({ level: "polite", document })
    return () => liveRegion.current?.destroy()
  }, [])

  const announce = (message: string) => liveRegion.current?.announce(message)

  useEffect(() => {
    const el = rulerRef.current
    if (!el) return
    const observer = new ResizeObserver(() => setRulerWidth(el.clientWidth))
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  const visible = DURATION / zoom
  const view = { min: viewStart, max: viewStart + visible }

  // zooming centers the playhead; the view stays put while scrubbing
  const zoomTo = (next: number) => {
    const length = DURATION / next
    setZoom(next)
    setViewStart(Math.min(Math.max(0, playhead - length / 2), DURATION - length))
  }

  const getScale = (el: HTMLElement | null) => createRangeScale({ ...view, rect: el?.getBoundingClientRect() })

  const getRules = (track: string, id: string, pxWidth: number): RangeRules<Clip> => {
    const others = clips.filter((clip) => clip.track === track && clip.id !== id)
    return {
      track,
      min: 0,
      max: DURATION,
      step: 1 / FPS,
      minSize: 1,
      // with ripple, a moved clip pushes its neighbours along; otherwise it stops at them
      overlap: ripple ? "push" : "clamp",
      others,
      snapTargets: snapping ? [playhead, ...others.flatMap((clip) => [clip.start, clip.end])] : undefined,
      snapDistance: (SNAP_PX / pxWidth) * visible,
    }
  }

  // a ripple trim shifts every later clip on the track, gap or not

  const getRippleRules = (pxWidth: number) => ({
    items: clips,

    trackRules: () => ({ min: 0, max: DURATION, step: 1 / FPS, minSize: 1, overlap: "reject" as const }),

    snapTargets: snapping && pxWidth ? [playhead] : undefined,

    snapDistance: (SNAP_PX / pxWidth) * visible,
  })

  // only tracks of the clip's kind, so it never lands on the wrong one
  const getTrackAt = (point: { x: number; y: number }, kind: Clip["kind"]) => {
    const boxes = tracks
      .filter((track) => track.kind === kind)
      .map((track) => ({ track: track.id, rect: tracksRef.current[track.id]!.getBoundingClientRect() }))
    return getNearestTrack(boxes, point)!
  }

  const commit = (next: Draft, before: Clip) => {
    const clip = next.changes[0]!.after
    setClips((prev) => applyRangeEdit(prev, next.changes))
    announce(`${clip.title}, ${clip.track.toUpperCase()}, ${timecode(clip.start)} to ${timecode(clip.end)}`)
    // a clip that changes track renders anew there, so focus follows it
    if (clip.track !== before.track && document.activeElement?.getAttribute("data-id") === clip.id) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>(`[data-id="${clip.id}"]`)?.focus())
    }
  }

  const startClipEdit = (event: PointerEvent, clip: Clip, edge?: RangeEdge) => {
    if (event.button !== 0) return
    event.preventDefault()
    event.stopPropagation()

    document.querySelector<HTMLElement>(`[data-id="${clip.id}"]`)?.focus()

    const point = { x: event.clientX, y: event.clientY }
    const trackEl = tracksRef.current[clip.track]
    const value = getScale(trackEl).valueAt(point)
    const edit = edge
      ? createRangeEdit({ type: "resize", edge, range: clip, value })
      : createRangeEdit({ type: "move", range: clip, value })
    const ripples = ripple && edge === "end"
    const grab = value - clip.end
    let latest: Draft | null = null

    trackDrag(document, {
      startPoint: point,
      pointerId: event.pointerId,
      threshold: DRAG_THRESHOLD,
      cancelOnEscape: true,
      onMove({ point }) {
        // a moved clip can change to another track of its kind
        const track = edge ? clip.track : getTrackAt(point, clip.kind)
        const el = tracksRef.current[track]!
        const at = getScale(el).valueAt(point)
        const result = ripples
          ? rippleRange(clip, at - grab, getRippleRules(el.clientWidth))
          : edit.update(at, getRules(track, clip.id, el.clientWidth))
        latest = { ...result, id: clip.id }
        setDraft(latest)
      },
      onEnd({ cancelled }) {
        setDraft(null)
        if (cancelled && latest) announce(`${clip.title} put back`)
        else if (latest?.valid) commit(latest, clip)
      },
    })
  }

  const startScrub = (event: PointerEvent) => {
    if (event.button !== 0) return
    event.preventDefault()
    const point = { x: event.clientX, y: event.clientY }
    const seek = (point: { x: number; y: number }) => {
      const value = getScale(rulerRef.current).valueAt(point)
      setPlayhead(Math.min(DURATION, Math.max(0, Math.round(value * FPS) / FPS)))
    }
    seek(point)
    trackDrag(document, {
      startPoint: point,
      pointerId: event.pointerId,
      threshold: 0,
      onMove: ({ point }) => seek(point),
      onEnd() {},
    })
  }

  const onClipKeyDown = (event: KeyboardEvent, clip: Clip) => {
    // Alt steps a second, as video editors do; Ctrl and Meta belong to the browser
    if (event.ctrlKey || event.metaKey) return
    const direction = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0
    if (!direction) return
    event.preventDefault()
    const amount = event.altKey ? 1 : undefined
    const next =
      ripple && event.shiftKey
        ? rippleRange(clip, clip.end + direction * (amount ?? 1 / FPS), getRippleRules(0))
        : stepRange(
            clip,
            { type: event.shiftKey ? "resize" : "move", direction, amount },
            getRules(clip.track, clip.id, 1),
          )
    if (next.valid) commit({ ...next, id: clip.id }, clip)
  }

  const shown = draft ? applyRangeEdit(clips, draft.changes) : clips
  const scale = createRangeScale(view)
  const ticks = getRangeTicks({ ...view, size: rulerWidth, minSpacing: 72, steps: TICK_STEPS })
  const playheadOffset = scale.toFraction(playhead)
  const guideOffset = draft?.snappedTo != null ? scale.toFraction(draft.snappedTo) : null

  return (
    <main className="range-video-editor">
      <div className="range-video-editor-root">
        <div className="hstack justify-between">
          <span className="range-video-editor-timecode" data-testid="playhead">
            {timecode(playhead)}
          </span>
          <div className="hstack gap-2">
            <label className="hstack gap-1 text-sm">
              <input type="checkbox" checked={snapping} onChange={(e) => setSnapping(e.currentTarget.checked)} />
              Snap
            </label>
            <label className="hstack gap-1 text-sm">
              <input type="checkbox" checked={ripple} onChange={(e) => setRipple(e.currentTarget.checked)} />
              Ripple
            </label>
            <button onClick={() => zoomTo(Math.max(1, zoom / 2))} disabled={zoom === 1}>
              Zoom out
            </button>
            <button onClick={() => zoomTo(Math.min(8, zoom * 2))} disabled={zoom === 8}>
              Zoom in
            </button>
          </div>
        </div>

        <div className="range-video-editor-timeline" style={{ ["--playhead" as string]: playheadOffset }}>
          <div className="range-video-editor-row">
            <span />
            <div className="range-video-editor-ruler" ref={rulerRef} onPointerDown={startScrub} data-testid="ruler">
              {ticks.map((tick) => (
                <span key={tick} style={{ insetInlineStart: `${scale.toFraction(tick) * 100}%` }}>
                  {timecode(tick).slice(0, -3)}
                </span>
              ))}
            </div>
          </div>

          {tracks.map((track) => (
            <div key={track.id} className="range-video-editor-row" data-kind={track.kind}>
              <span className="range-video-editor-label">{track.label}</span>
              <div
                className="range-video-editor-track"
                data-track={track.id}
                ref={(el) => {
                  tracksRef.current[track.id] = el
                }}
              >
                {shown
                  .filter((clip) => clip.track === track.id)
                  .map((clip) => {
                    const place = scale.getPlacement(clip)
                    if (!place) return null
                    return (
                      <div
                        key={clip.id}
                        className="range-video-editor-clip"
                        role="button"
                        tabIndex={0}
                        aria-label={`${clip.title}, ${timecode(clip.start)} to ${timecode(clip.end)}`}
                        data-id={clip.id}
                        data-kind={clip.kind}
                        data-dragging={draft?.id === clip.id || undefined}
                        style={{ insetInlineStart: `${place.offset * 100}%`, width: `${place.size * 100}%` }}
                        onPointerDown={(event) => startClipEdit(event, clip)}
                        onKeyDown={(event) => onClipKeyDown(event, clip)}
                      >
                        <span
                          className="range-video-editor-handle"
                          data-edge="start"
                          onPointerDown={(event) => startClipEdit(event, clip, "start")}
                        />
                        <span className="range-video-editor-title">{clip.title}</span>
                        <span
                          className="range-video-editor-handle"
                          data-edge="end"
                          onPointerDown={(event) => startClipEdit(event, clip, "end")}
                        />
                      </div>
                    )
                  })}
              </div>
            </div>
          ))}

          <div
            className="range-video-editor-playhead"
            aria-hidden="true"
            hidden={playheadOffset < 0 || playheadOffset > 1}
          />
          {guideOffset != null && (
            <div
              className="range-video-editor-guide"
              aria-hidden="true"
              data-testid="guide"
              style={{ ["--guide" as string]: guideOffset }}
            />
          )}
        </div>

        <p className="text-sm text-muted">
          Drag clips along or between tracks of their kind, or trim them by their edges. Clips stop at their neighbours.
          With Ripple on, trimming an end shifts every later clip on the track, and a moved clip pushes its neighbours.
          Edges stick to the playhead and other clips while Snap is on. Drag the ruler to scrub. Focus a clip and use
          the arrows to nudge it a frame, Alt for a second, Shift to trim.
        </p>

        <ul className="range-video-editor-list" data-testid="clips">
          {clips.map((clip) => (
            <li key={clip.id}>
              {clip.title}: {clip.track.toUpperCase()}, {timecode(clip.start)}–{timecode(clip.end)}
            </li>
          ))}
        </ul>
      </div>
    </main>
  )
}
