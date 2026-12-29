"use client"

import * as carousel from "@zag-js/carousel"
import { normalizeProps, useMachine } from "@zag-js/react"
import { carouselData } from "@zag-js/shared"
import { useId, useState } from "react"
import "@styles/carousel.css"

export default function Page() {
  const [page, setPage] = useState(0)
  const [playing, setPlaying] = useState(false)

  const service = useMachine(carousel.machine, {
    id: useId(),
    count: carouselData.length,
    slidesPerPage: 2,
    spacing: "16px",
    allowMouseDrag: true,
    page,
    onPageChange: (details) => setPage(details.page),
    playing,
    onPlayingChange: (details) => setPlaying(details.playing),
  })

  const api = carousel.connect(service, normalizeProps)

  return (
    <main>
      <div className="carousel">
        <div {...api.getRootProps()}>
          <div className="carousel-toolbar">
            <button onClick={() => setPage(0)}>First page</button>
            <button onClick={() => setPage(2)}>Last page</button>
            <button onClick={() => setPlaying(true)}>Start slideshow</button>
            <button onClick={() => setPlaying(false)}>Stop slideshow</button>
          </div>

          <div {...api.getControlProps()}>
            <button {...api.getPreviousTriggerProps()}>Previous</button>
            <div {...api.getViewportProps()}>
              {carouselData.map((image, index) => (
                <div {...api.getItemProps({ index })} key={index} className="carousel-photo">
                  <img src={image} alt="" />
                </div>
              ))}
            </div>
            <button {...api.getNextTriggerProps()}>Next</button>
          </div>

          <div className="carousel-footer">
            <button {...api.getAutoplayTriggerProps()}>{api.isPlaying ? "Stop" : "Play"}</button>
            <div {...api.getIndicatorGroupProps()}>
              {api.pageSnapPoints.map((_, index) => (
                <button {...api.getIndicatorProps({ index })} key={index} />
              ))}
            </div>
          </div>
        </div>
      </div>

      <output>
        Page {page + 1}, slideshow {playing ? "on" : "off"}
      </output>
    </main>
  )
}
