<script setup lang="ts">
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
import { computed, onBeforeUnmount, onMounted, ref, shallowRef } from "vue"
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

const clips = shallowRef(initialClips)
const draft = shallowRef<Draft | null>(null)
const playhead = ref(10)
const zoom = ref(1)
const viewStart = ref(0)
const snapping = ref(true)
const ripple = ref(false)
const rulerWidth = ref(0)
const trackEls: Record<string, HTMLDivElement | null> = {}
const rulerRef = ref<HTMLDivElement | null>(null)
let liveRegion: LiveRegion | undefined

let rulerObserver: ResizeObserver | undefined

onMounted(() => {
  liveRegion = createLiveRegion({ level: "polite", document })
  const el = rulerRef.value
  if (!el) return
  rulerObserver = new ResizeObserver(() => (rulerWidth.value = el.clientWidth))
  rulerObserver.observe(el)
})

onBeforeUnmount(() => rulerObserver?.disconnect())

onBeforeUnmount(() => liveRegion?.destroy())

const announce = (message: string) => liveRegion?.announce(message)

const visible = computed(() => DURATION / zoom.value)
const view = computed(() => ({ min: viewStart.value, max: viewStart.value + visible.value }))

// zooming centers the playhead; the view stays put while scrubbing
const zoomTo = (next: number) => {
  const length = DURATION / next
  zoom.value = next
  viewStart.value = Math.min(Math.max(0, playhead.value - length / 2), DURATION - length)
}

const getScale = (el: HTMLElement | null | undefined) =>
  createRangeScale({ ...view.value, rect: el?.getBoundingClientRect() })

const getRules = (track: string, id: string, pxWidth: number): RangeRules<Clip> => {
  const others = clips.value.filter((clip) => clip.track === track && clip.id !== id)
  return {
    track,
    min: 0,
    max: DURATION,
    step: 1 / FPS,
    minSize: 1,
    // with ripple, a moved clip pushes its neighbours along; otherwise it stops at them
    overlap: ripple.value ? "push" : "clamp",
    others,
    snapTargets: snapping.value ? [playhead.value, ...others.flatMap((clip) => [clip.start, clip.end])] : undefined,
    snapDistance: (SNAP_PX / pxWidth) * visible.value,
  }
}

// a ripple trim shifts every later clip on the track, gap or not

const getRippleRules = (pxWidth: number) => ({
  items: clips.value,

  trackRules: () => ({ min: 0, max: DURATION, step: 1 / FPS, minSize: 1, overlap: "reject" as const }),

  snapTargets: snapping.value && pxWidth ? [playhead.value] : undefined,

  snapDistance: (SNAP_PX / pxWidth) * visible.value,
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
  clips.value = applyRangeEdit(clips.value, next.changes)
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
  const ripples = ripple.value && edge === "end"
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
      draft.value = latest
    },
    onEnd({ cancelled }) {
      draft.value = null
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
    const value = getScale(rulerRef.value).valueAt(point)
    playhead.value = Math.min(DURATION, Math.max(0, Math.round(value * FPS) / FPS))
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
    ripple.value && event.shiftKey
      ? rippleRange(clip, clip.end + direction * (amount ?? 1 / FPS), getRippleRules(0))
      : stepRange(
          clip,
          { type: event.shiftKey ? "resize" : "move", direction, amount },
          getRules(clip.track, clip.id, 1),
        )
  if (next.valid) commit({ ...next, id: clip.id }, clip)
}

const shown = computed(() => (draft.value ? applyRangeEdit(clips.value, draft.value.changes) : clips.value))
const scale = computed(() => createRangeScale(view.value))
const playheadOffset = computed(() => scale.value.toFraction(playhead.value))

const trackClips = (track: string) =>
  shown.value.flatMap((clip) => {
    if (clip.track !== track) return []
    const place = scale.value.getPlacement({ start: clip.start, end: clip.end })
    return place ? [{ clip, place }] : []
  })

const visibleTicks = computed(() =>
  getRangeTicks({ ...view.value, size: rulerWidth.value, minSpacing: 72, steps: TICK_STEPS }).map((tick) => ({
    tick,
    offset: scale.value.toFraction(tick),
  })),
)

const guideOffset = computed(() =>
  draft.value?.snappedTo != null ? scale.value.toFraction(draft.value.snappedTo) : null,
)
</script>

<template>
  <main class="range-video-editor">
    <div class="range-video-editor-root">
      <div class="hstack justify-between">
        <span class="range-video-editor-timecode" data-testid="playhead">{{ timecode(playhead) }}</span>
        <div class="hstack gap-2">
          <label class="hstack gap-1 text-sm">
            <input type="checkbox" v-model="snapping" />
            Snap
          </label>
          <label class="hstack gap-1 text-sm">
            <input type="checkbox" v-model="ripple" />
            Ripple
          </label>
          <button @click="zoomTo(Math.max(1, zoom / 2))" :disabled="zoom === 1">Zoom out</button>
          <button @click="zoomTo(Math.min(8, zoom * 2))" :disabled="zoom === 8">Zoom in</button>
        </div>
      </div>

      <div class="range-video-editor-timeline" :style="{ '--playhead': playheadOffset }">
        <div class="range-video-editor-row">
          <span />
          <div class="range-video-editor-ruler" ref="rulerRef" @pointerdown="startScrub" data-testid="ruler">
            <span
              v-for="{ tick, offset } in visibleTicks"
              :key="tick"
              :style="{ insetInlineStart: `${offset * 100}%` }"
            >
              {{ timecode(tick).slice(0, -3) }}
            </span>
          </div>
        </div>

        <div v-for="track in tracks" :key="track.id" class="range-video-editor-row" :data-kind="track.kind">
          <span class="range-video-editor-label">{{ track.label }}</span>
          <div
            class="range-video-editor-track"
            :data-track="track.id"
            :ref="
              (el) => {
                trackEls[track.id] = el as HTMLDivElement | null
              }
            "
          >
            <div
              v-for="{ clip, place } in trackClips(track.id)"
              :key="clip.id"
              class="range-video-editor-clip"
              role="button"
              tabindex="0"
              :aria-label="`${clip.title}, ${timecode(clip.start)} to ${timecode(clip.end)}`"
              :data-id="clip.id"
              :data-kind="clip.kind"
              :data-dragging="draft?.id === clip.id || undefined"
              :style="{ insetInlineStart: `${place.offset * 100}%`, width: `${place.size * 100}%` }"
              @pointerdown="startClipEdit($event, clip)"
              @keydown="onClipKeyDown($event, clip)"
            >
              <span
                class="range-video-editor-handle"
                data-edge="start"
                @pointerdown="startClipEdit($event, clip, 'start')"
              />
              <span class="range-video-editor-title">{{ clip.title }}</span>
              <span
                class="range-video-editor-handle"
                data-edge="end"
                @pointerdown="startClipEdit($event, clip, 'end')"
              />
            </div>
          </div>
        </div>

        <div
          class="range-video-editor-playhead"
          aria-hidden="true"
          :hidden="playheadOffset < 0 || playheadOffset > 1"
        />
        <div
          v-if="guideOffset != null"
          class="range-video-editor-guide"
          aria-hidden="true"
          data-testid="guide"
          :style="{ '--guide': guideOffset }"
        />
      </div>

      <p class="text-sm text-muted">
        Drag clips along or between tracks of their kind, or trim them by their edges. Clips stop at their neighbours.
        With Ripple on, trimming an end shifts every later clip on the track, and a moved clip pushes its neighbours.
        Edges stick to the playhead and other clips while Snap is on. Drag the ruler to scrub. Focus a clip and use the
        arrows to nudge it a frame, Alt for a second, Shift to trim.
      </p>

      <ul class="range-video-editor-list" data-testid="clips">
        <li v-for="clip in clips" :key="clip.id">
          {{ clip.title }}: {{ clip.track.toUpperCase() }}, {{ timecode(clip.start) }}–{{ timecode(clip.end) }}
        </li>
      </ul>
    </div>
  </main>
</template>
