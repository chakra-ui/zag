import * as carousel from "@zag-js/carousel"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { carouselData } from "@zag-js/shared"
import { createMemo, createSignal, createUniqueId, For } from "solid-js"
import "@styles/carousel.css"

export default function Page() {
  const [page, setPage] = createSignal(0)

  const id = createUniqueId()
  const service = useMachine(carousel.machine, () => ({
    id,
    count: carouselData.length,
    allowMouseDrag: true,
    page: page(),
    // The rest is for members: the owner refuses anything past the second page
    onPageChange: (details) => {
      if (details.page <= 1) setPage(details.page)
    },
  }))

  const api = createMemo(() => carousel.connect(service, normalizeProps))

  return (
    <main>
      <div class="carousel">
        <div {...api().getRootProps()}>
          <div {...api().getControlProps()}>
            <button {...api().getPreviousTriggerProps()}>Previous</button>
            <div {...api().getViewportProps()}>
              <For keyed={false} each={carouselData}>
                {(image, index) => (
                  <div {...api().getItemProps({ index })} class="carousel-photo">
                    <img src={image()} alt="" />
                  </div>
                )}
              </For>
            </div>
            <button {...api().getNextTriggerProps()}>Next</button>
          </div>
          <div class="carousel-footer">
            <div {...api().getIndicatorGroupProps()}>
              <For keyed={false} each={api().pageSnapPoints}>
                {(_, index) => <button {...api().getIndicatorProps({ index })} />}
              </For>
            </div>
            <span {...api().getProgressTextProps()}>{api().getProgressText()}</span>
          </div>
        </div>
      </div>
    </main>
  )
}
