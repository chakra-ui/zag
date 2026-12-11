import * as imageCropper from "@zag-js/image-cropper"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { For, createMemo, createSignal, createUniqueId } from "solid-js"
import { StateVisualizer } from "~/components/state-visualizer"
import { Toolbar } from "~/components/toolbar"
import "@styles/image-cropper.css"

export default function Page() {
  const [zoom, setZoom] = createSignal(1)

  const id = createUniqueId()
  const service = useMachine(imageCropper.machine, () => ({
    id,
    zoom: zoom(),
    onZoomChange(details: imageCropper.ZoomChangeDetails) {
      setZoom(details.zoom)
    },
  }))

  const api = createMemo(() => imageCropper.connect(service, normalizeProps))

  return (
    <>
      <main class="image-cropper">
        <div {...api().getRootProps()}>
          <div {...api().getViewportProps()}>
            <img
              src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=500&h=300&fit=crop"
              crossorigin="anonymous"
              {...api().getImageProps()}
            />
            <div {...api().getSelectionProps()}>
              <For each={imageCropper.placements}>
                {(placement) => (
                  <div {...api().getHandleProps({ placement })}>
                    <div />
                  </div>
                )}
              </For>
            </div>
          </div>
        </div>
        <div class="hstack">
          <button onClick={() => setZoom(1)}>1x</button>
          <button onClick={() => setZoom(2)}>2x</button>
          <button onClick={() => setZoom(10)}>10x</button>
          <output data-testid="zoom-output">zoom: {zoom()}</output>
        </div>
      </main>

      <Toolbar>
        <StateVisualizer state={service} context={["zoom", "offset", "crop"]} />
      </Toolbar>
    </>
  )
}
