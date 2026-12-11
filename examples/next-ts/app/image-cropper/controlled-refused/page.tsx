"use client"

import * as imageCropper from "@zag-js/image-cropper"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId, useState } from "react"
import { StateVisualizer } from "@/components/state-visualizer"
import { Toolbar } from "@/components/toolbar"
import "@styles/image-cropper.css"

const MAX_ZOOM = 1.5

export default function Page() {
  // The parent refuses any zoom past 1.5x
  const [zoom, setZoom] = useState(1)

  const service = useMachine(imageCropper.machine, {
    id: useId(),
    zoom,
    onZoomChange(details) {
      if (details.zoom <= MAX_ZOOM) setZoom(details.zoom)
    },
  })

  const api = imageCropper.connect(service, normalizeProps)

  return (
    <>
      <main className="image-cropper">
        <div {...api.getRootProps()}>
          <div {...api.getViewportProps()}>
            <img
              src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=500&h=300&fit=crop"
              crossOrigin="anonymous"
              {...api.getImageProps()}
            />
            <div {...api.getSelectionProps()}>
              {imageCropper.placements.map((placement) => (
                <div key={placement} {...api.getHandleProps({ placement })}>
                  <div />
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="hstack">
          <button onClick={() => api.zoomBy(0.2)}>Zoom in</button>
          <button onClick={() => setZoom(1)}>Reset zoom</button>
          <output data-testid="zoom-output">zoom: {zoom}</output>
        </div>
      </main>

      <Toolbar>
        <StateVisualizer state={service} context={["zoom", "offset", "crop"]} />
      </Toolbar>
    </>
  )
}
