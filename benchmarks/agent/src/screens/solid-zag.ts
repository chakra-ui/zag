// The benchmark screen in Solid, the same as react-zag, to check the agent against Solid's batched updates.
import { render } from "@solidjs/web"
import { flush } from "solid-js"
import { Screen } from "./solid/settings"

function mount(root: HTMLElement) {
  render(Screen, root)
  // Applies the first batch, so the page is ready once `mount` returns
  flush()
}

export { mount }
