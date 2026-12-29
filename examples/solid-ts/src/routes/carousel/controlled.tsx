import * as carousel from "@zag-js/carousel"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { carouselData } from "@zag-js/shared"
import { createMemo, createSignal, createUniqueId, For } from "solid-js"
import "@styles/carousel.css"

export default function Page() {
  const [page, setPage] = createSignal(0)
  const [playing, setPlaying] = createSignal(false)

  const id = createUniqueId()
  const service = useMachine(carousel.machine, () => ({
    id,
    count: carouselData.length,
    slidesPerPage: 2,
    spacing: "16px",
    allowMouseDrag: true,
    page: page(),
    onPageChange: (details) => setPage(details.page),
    playing: playing(),
    onPlayingChange: (details) => setPlaying(details.playing),
  }))

  const api = createMemo(() => carousel.connect(service, normalizeProps))

  return (
    <main>
      <div class="carousel">
        <div {...api().getRootProps()}>
          <div class="carousel-toolbar">
            <button onClick={() => setPage(0)}>First page</button>
            <button onClick={() => setPage(2)}>Last page</button>
            <button onClick={() => setPlaying(true)}>Start slideshow</button>
            <button onClick={() => setPlaying(false)}>Stop slideshow</button>
          </div>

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
            <button {...api().getAutoplayTriggerProps()}>{api().isPlaying ? "Stop" : "Play"}</button>
            <div {...api().getIndicatorGroupProps()}>
              <For keyed={false} each={api().pageSnapPoints}>
                {(_, index) => <button {...api().getIndicatorProps({ index })} />}
              </For>
            </div>
          </div>
        </div>
      </div>

      <output>
        Page {page() + 1}, slideshow {playing() ? "on" : "off"}
      </output>
    </main>
  )
}
