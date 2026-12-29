"use client"

import * as carousel from "@zag-js/carousel"
import { normalizeProps, useMachine } from "@zag-js/react"
import { carouselData } from "@zag-js/shared"
import { useId, useState } from "react"
import "@styles/carousel.css"

export default function Page() {
  const [page, setPage] = useState(0)

  const service = useMachine(carousel.machine, {
    id: useId(),
    count: carouselData.length,
    allowMouseDrag: true,
    page,
    // The rest is for members: the owner refuses anything past the second page
    onPageChange: (details) => details.page <= 1 && setPage(details.page),
  })

  const api = carousel.connect(service, normalizeProps)

  return (
    <main>
      <div className="carousel">
        <div {...api.getRootProps()}>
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
            <div {...api.getIndicatorGroupProps()}>
              {api.pageSnapPoints.map((_, index) => (
                <button {...api.getIndicatorProps({ index })} key={index} />
              ))}
            </div>
            <span {...api.getProgressTextProps()}>{api.getProgressText()}</span>
          </div>
        </div>
      </div>
    </main>
  )
}
