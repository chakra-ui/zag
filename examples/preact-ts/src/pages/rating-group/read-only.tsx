import { normalizeProps, useMachine } from "@zag-js/preact"
import * as rating from "@zag-js/rating-group"
import { useId } from "preact/hooks"
import { Star } from "../../components/rating-icons"
import { StateVisualizer } from "../../components/state-visualizer"
import { Toolbar } from "../../components/toolbar"
import "@styles/rating-group.css"

export default function Page() {
  const service = useMachine(rating.machine, {
    id: useId(),
    readOnly: true,
    step: 0.5,
    defaultValue: 4.5,
  })

  const api = rating.connect(service, normalizeProps)

  return (
    <>
      <main className="rating">
        <div {...api.getRootProps()}>
          <label {...api.getLabelProps()}>Average rating</label>
          <div className="hstack">
            <div {...api.getControlProps()}>
              {api.items.map((index) => (
                <span key={index} {...api.getItemProps({ index })}>
                  <Star />
                </span>
              ))}
            </div>
            <span className="rating-summary">
              <strong>{api.value}</strong> · 128 reviews
            </span>
          </div>
          <input {...api.getHiddenInputProps()} />
        </div>
      </main>

      <Toolbar>
        <StateVisualizer state={service} />
      </Toolbar>
    </>
  )
}
