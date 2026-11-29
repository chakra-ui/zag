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
import { For, Show, createMemo, createSignal, onCleanup, onSettled } from "solid-js"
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
  const [clips, setClips] = createSignal(initialClips)
  const [draft, setDraft] = createSignal<Draft | null>(null)
  const [playhead, setPlayhead] = createSignal(10)
  const [zoom, setZoom] = createSignal(1)
  const [viewStart, setViewStart] = createSignal(0)
  const [snapping, setSnapping] = createSignal(true)
  const [ripple, setRipple] = createSignal(false)
  const [rulerWidth, setRulerWidth] = createSignal(0)
  const trackEls: Record<string, HTMLDivElement | undefined> = {}
  let rulerEl: HTMLDivElement | undefined
  let liveRegion: LiveRegion | undefined

  onSettled(() => {
    liveRegion = createLiveRegion({ level: "polite", document })
    const el = rulerEl
    if (!el) return
    const observer = new ResizeObserver(() => setRulerWidth(el.clientWidth))
    observer.observe(el)
    return () => observer.disconnect()
  })

  onCleanup(() => liveRegion?.destroy())

  const announce = (message: string) => liveRegion?.announce(message)

  const visible = () => DURATION / zoom()
  const view = () => ({ min: viewStart(), max: viewStart() + visible() })

  // zooming centers the playhead; the view stays put while scrubbing
  const zoomTo = (next: number) => {
    const length = DURATION / next
    setZoom(next)
    setViewStart(Math.min(Math.max(0, playhead() - length / 2), DURATION - length))
  }

  const getScale = (el: HTMLElement | undefined) => createRangeScale({ ...view(), rect: el?.getBoundingClientRect() })

  const getRules = (track: string, id: string, pxWidth: number): RangeRules<Clip> => {
    const others = clips().filter((clip) => clip.track === track && clip.id !== id)
    return {
      track,
      min: 0,
      max: DURATION,
      step: 1 / FPS,
      minSize: 1,
      // with ripple, a moved clip pushes its neighbours along; otherwise it stops at them
      overlap: ripple() ? "push" : "clamp",
      others,
      snapTargets: snapping() ? [playhead(), ...others.flatMap((clip) => [clip.start, clip.end])] : undefined,
      snapDistance: (SNAP_PX / pxWidth) * visible(),
    }
  }

  // a ripple trim shifts every later clip on the track, gap or not

  const getRippleRules = (pxWidth: number) => ({
    items: clips(),

    trackRules: () => ({ min: 0, max: DURATION, step: 1 / FPS, minSize: 1, overlap: "reject" as const }),

    snapTargets: snapping() && pxWidth ? [playhead()] : undefined,

    snapDistance: (SNAP_PX / pxWidth) * visible(),
  })

  // only tracks of the clip's kind, so it never lands on the wrong one
  const getTrackAt = (point: { x: number; y: number }, kind: Clip["kind"]) => {
    const boxes = tracks
      .filter((track) => track.kind === kind)
      .map((track) => ({ track: track.id, rect: trackEls[track.id]!.getBoundingClientRect() }))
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
    const value = getScale(trackEls[clip.track]).valueAt(point)
    const edit = edge
      ? createRangeEdit({ type: "resize", edge, range: clip, value })
      : createRangeEdit({ type: "move", range: clip, value })
    const ripples = ripple() && edge === "end"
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
        const el = trackEls[track]!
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
      const value = getScale(rulerEl).valueAt(point)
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
      ripple() && event.shiftKey
        ? rippleRange(clip, clip.end + direction * (amount ?? 1 / FPS), getRippleRules(0))
        : stepRange(
            clip,
            { type: event.shiftKey ? "resize" : "move", direction, amount },
            getRules(clip.track, clip.id, 1),
          )
    if (next.valid) commit({ ...next, id: clip.id }, clip)
  }

  const shown = createMemo(() => {
    const current = draft()
    return current ? applyRangeEdit(clips(), current.changes) : clips()
  })
  const placement = (start: number, end: number) => createRangeScale(view()).getPlacement({ start, end })
  const toFraction = (value: number) => createRangeScale(view()).toFraction(value)
  const playheadOffset = () => toFraction(playhead())
  const ticks = createMemo(() => getRangeTicks({ ...view(), size: rulerWidth(), minSpacing: 72, steps: TICK_STEPS }))
  const guideOffset = () => {
    const snappedTo = draft()?.snappedTo
    return snappedTo != null ? toFraction(snappedTo) : null
  }

  return (
    <main class="range-video-editor">
      <div class="range-video-editor-root">
        <div class="hstack justify-between">
          <span class="range-video-editor-timecode" data-testid="playhead">
            {timecode(playhead())}
          </span>
          <div class="hstack gap-2">
            <label class="hstack gap-1 text-sm">
              <input type="checkbox" checked={snapping()} onChange={(e) => setSnapping(e.currentTarget.checked)} />
              Snap
            </label>
            <label class="hstack gap-1 text-sm">
              <input type="checkbox" checked={ripple()} onChange={(e) => setRipple(e.currentTarget.checked)} />
              Ripple
            </label>
            <button onClick={() => zoomTo(Math.max(1, zoom() / 2))} disabled={zoom() === 1}>
              Zoom out
            </button>
            <button onClick={() => zoomTo(Math.min(8, zoom() * 2))} disabled={zoom() === 8}>
              Zoom in
            </button>
          </div>
        </div>

        <div class="range-video-editor-timeline" style={{ "--playhead": playheadOffset() }}>
          <div class="range-video-editor-row">
            <span />
            <div class="range-video-editor-ruler" ref={rulerEl} onPointerDown={startScrub} data-testid="ruler">
              <For each={ticks()}>
                {(tick) => (
                  <span style={{ "inset-inline-start": `${toFraction(tick) * 100}%` }}>
                    {timecode(tick).slice(0, -3)}
                  </span>
                )}
              </For>
            </div>
          </div>

          <For each={tracks}>
            {(track) => (
              <div class="range-video-editor-row" data-kind={track.kind}>
                <span class="range-video-editor-label">{track.label}</span>
                <div
                  class="range-video-editor-track"
                  data-track={track.id}
                  ref={(el) => {
                    trackEls[track.id] = el
                  }}
                >
                  <For each={shown().filter((clip) => clip.track === track.id)} keyed={(clip) => clip.id}>
                    {(clip) => (
                      <Show when={placement(clip().start, clip().end)}>
                        {(place) => (
                          <div
                            class="range-video-editor-clip"
                            role="button"
                            tabindex={0}
                            aria-label={`${clip().title}, ${timecode(clip().start)} to ${timecode(clip().end)}`}
                            data-id={clip().id}
                            data-kind={clip().kind}
                            data-dragging={draft()?.id === clip().id || undefined}
                            style={{
                              "inset-inline-start": `${place().offset * 100}%`,
                              width: `${place().size * 100}%`,
                            }}
                            onPointerDown={(event) => startClipEdit(event, clip())}
                            onKeyDown={(event) => onClipKeyDown(event, clip())}
                          >
                            <span
                              class="range-video-editor-handle"
                              data-edge="start"
                              onPointerDown={(event) => startClipEdit(event, clip(), "start")}
                            />
                            <span class="range-video-editor-title">{clip().title}</span>
                            <span
                              class="range-video-editor-handle"
                              data-edge="end"
                              onPointerDown={(event) => startClipEdit(event, clip(), "end")}
                            />
                          </div>
                        )}
                      </Show>
                    )}
                  </For>
                </div>
              </div>
            )}
          </For>

          <div
            class="range-video-editor-playhead"
            aria-hidden="true"
            hidden={playheadOffset() < 0 || playheadOffset() > 1}
          />
          <Show when={guideOffset() != null}>
            <div
              class="range-video-editor-guide"
              aria-hidden="true"
              data-testid="guide"
              style={{ "--guide": guideOffset()! }}
            />
          </Show>
        </div>

        <p class="text-sm text-muted">
          Drag clips along or between tracks of their kind, or trim them by their edges. Clips stop at their neighbours.
          With Ripple on, trimming an end shifts every later clip on the track, and a moved clip pushes its neighbours.
          Edges stick to the playhead and other clips while Snap is on. Drag the ruler to scrub. Focus a clip and use
          the arrows to nudge it a frame, Alt for a second, Shift to trim.
        </p>

        <ul class="range-video-editor-list" data-testid="clips">
          <For each={clips()}>
            {(clip) => (
              <li>
                {clip.title}: {clip.track.toUpperCase()}, {timecode(clip.start)}–{timecode(clip.end)}
              </li>
            )}
          </For>
        </ul>
      </div>
    </main>
  )
}
