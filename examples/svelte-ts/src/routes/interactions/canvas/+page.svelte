<script lang="ts" module>
  import {
    applyMatrix,
    composeMatrix,
    invertMatrix,
    rotateMatrix,
    scaleMatrix,
    subtractPoints,
    translateMatrix,
    type Point,
    type RectInit,
  } from "@zag-js/utils/geometry"
  import type { BoxEdit, SnapIndex } from "@zag-js/utils/interaction"

  const CANVAS = { width: 640, height: 400 }
  const CENTER = { x: CANVAS.width / 2, y: CANVAS.height / 2 }
  const MIN_SIZE = { width: 40, height: 30 }

  interface View {
    pan: Point
    zoom: number
    rotation: number
  }

  const initialView: View = { pan: { x: 0, y: 0 }, zoom: 1, rotation: 0 }

  const getWorldToScreen = (view: View) =>
    composeMatrix(translateMatrix(view.pan.x, view.pan.y), scaleMatrix(view.zoom), rotateMatrix(view.rotation, CENTER))

  // keeps the world point under the pointer in place
  function zoomAt(view: View, pointer: Point, zoom: number): View {
    const world = applyMatrix(invertMatrix(getWorldToScreen(view))!, pointer)
    const placed = applyMatrix(composeMatrix(scaleMatrix(zoom), rotateMatrix(view.rotation, CENTER)), world)
    return { ...view, zoom, pan: subtractPoints(pointer, placed) }
  }

  const clampZoom = (zoom: number) => Math.min(4, Math.max(0.25, zoom))

  const initialBoxes: Record<string, RectInit> = {
    header: { x: 40, y: 40, width: 220, height: 60 },
    card: { x: 340, y: 140, width: 160, height: 120 },
    note: { x: 80, y: 240, width: 120, height: 90 },
  }

  interface Session {
    id: string
    edit: BoxEdit
    index: SnapIndex
  }
</script>

<script lang="ts">
  import { trackDrag } from "@zag-js/dom-query/drag"
  import { addPoints, toCssMatrix } from "@zag-js/utils/geometry"
  import {
    createBoxEdit,
    createSnapIndex,
    getGuides,
    snapMove,
    snapResize,
    type SnapGuide,
  } from "@zag-js/utils/interaction"
  import { onMount } from "svelte"
  import "@styles/snap-canvas.css"

  let viewportRef: HTMLDivElement
  let boxes = $state.raw(initialBoxes)
  let guides = $state.raw<SnapGuide[]>([])
  let view = $state.raw(initialView)

  const worldToScreen = $derived(getWorldToScreen(view))
  const screenToWorld = $derived(invertMatrix(worldToScreen)!)

  const toViewport = (point: Point): Point => {
    const rect = viewportRef.getBoundingClientRect()
    return { x: point.x - rect.left, y: point.y - rect.top }
  }

  const toCanvas = (point: Point): Point => applyMatrix(screenToWorld, toViewport(point))

  onMount(() => {
    const viewport = viewportRef
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      const pointer = toViewport({ x: event.clientX, y: event.clientY })
      view = zoomAt(view, pointer, clampZoom(view.zoom * Math.exp(-event.deltaY / 300)))
    }
    viewport.addEventListener("wheel", onWheel, { passive: false })
    return () => viewport.removeEventListener("wheel", onWheel)
  })

  const startPan = (event: PointerEvent) => {
    if (event.button !== 0) return
    const startPan = view.pan
    trackDrag(document, {
      startPoint: { x: event.clientX, y: event.clientY },
      pointerId: event.pointerId,
      onMove: ({ offset }) => {
        view = { ...view, pan: addPoints(startPan, offset) }
      },
      onEnd() {},
    })
  }

  const start = (event: PointerEvent, id: string, type: "move" | "resize") => {
    if (event.button !== 0) return
    event.stopPropagation()

    const box = boxes[id]
    const point = toCanvas({ x: event.clientX, y: event.clientY })
    const others = Object.entries(boxes)
      .filter(([key]) => key !== id)
      .map(([, rect]) => rect)

    const session: Session = {
      id,
      edit: type === "move" ? createBoxEdit({ type, box, point }) : createBoxEdit({ type, box, handle: "se", point }),
      index: createSnapIndex(others, {
        x: [0, CANVAS.width / 2, CANVAS.width],
        y: [0, CANVAS.height / 2, CANVAS.height],
      }),
    }

    trackDrag(document, {
      startPoint: { x: event.clientX, y: event.clientY },
      pointerId: event.pointerId,
      threshold: 3,
      cancelOnEscape: true,
      transformPoint: toCanvas,
      onMove: ({ point, event }) => update(session, point, event.metaKey || event.ctrlKey),
      onEnd: ({ cancelled }) => {
        if (cancelled) boxes = { ...boxes, [id]: session.edit.box }
        guides = []
      },
    })
  }

  const update = (session: Session, point: Point, free: boolean) => {
    const { edit, index } = session
    const rules = { boundary: { x: 0, y: 0, ...CANVAS }, minSize: MIN_SIZE }
    const threshold = 8 / view.zoom

    let nudge = { x: 0, y: 0 }
    if (!free) {
      const raw = edit.update(point)
      nudge =
        edit.type === "move"
          ? snapMove(raw, index, { threshold }).nudge
          : snapResize(raw, index, { handle: "se", threshold }).nudge
    }

    const box = edit.update(addPoints(point, nudge), rules)
    boxes = { ...boxes, [session.id]: box }
    guides = free ? [] : getGuides(box, index, edit.type === "resize" ? { handle: "se" } : {})
  }
</script>

<main class="snap-canvas">
  <div class="snap-canvas-toolbar">
    <label>
      Rotate
      <select
        value={view.rotation}
        onchange={(event) => (view = { ...view, rotation: Number(event.currentTarget.value) })}
      >
        <option value={0}>0°</option>
        <option value={15}>15°</option>
        <option value={45}>45°</option>
        <option value={90}>90°</option>
      </select>
    </label>
    <span>{Math.round(view.zoom * 100)}%</span>
    <button type="button" onclick={() => (view = initialView)}>Reset view</button>
    <span>
      Drag a box or its corner; Cmd or Ctrl places freely, Esc puts it back. Drag the background to pan, scroll to zoom.
    </span>
  </div>

  <!-- svelte-ignore a11y_no_static_element_interactions -->
  <div
    bind:this={viewportRef}
    class="snap-canvas-viewport"
    style:width={`${CANVAS.width}px`}
    style:height={`${CANVAS.height}px`}
    onpointerdown={startPan}
  >
    <div
      class="snap-canvas-surface"
      style:width={`${CANVAS.width}px`}
      style:height={`${CANVAS.height}px`}
      style:transform={toCssMatrix(worldToScreen)}
    >
      {#each Object.entries(boxes) as [id, box] (id)}
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
          class="snap-canvas-box"
          style:left={`${box.x}px`}
          style:top={`${box.y}px`}
          style:width={`${box.width}px`}
          style:height={`${box.height}px`}
          onpointerdown={(event) => start(event, id, "move")}
        >
          {id}
          <span class="snap-canvas-size">{Math.round(box.width)} × {Math.round(box.height)}</span>
          <div class="snap-canvas-handle" onpointerdown={(event) => start(event, id, "resize")}></div>
        </div>
      {/each}

      {#each guides as guide (`${guide.axis}-${guide.position}`)}
        {#if guide.axis === "x"}
          <div
            class="snap-canvas-guide"
            data-axis={guide.axis}
            style:left={`${guide.position}px`}
            style:top={`${guide.start}px`}
            style:height={`${guide.end - guide.start}px`}
          ></div>
        {:else}
          <div
            class="snap-canvas-guide"
            data-axis={guide.axis}
            style:top={`${guide.position}px`}
            style:left={`${guide.start}px`}
            style:width={`${guide.end - guide.start}px`}
          ></div>
        {/if}
      {/each}
    </div>
  </div>
</main>
