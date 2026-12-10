// Not a benchmark screen: the react-zag-rejects page in Solid.
import { render } from "@solidjs/web"
import { flush } from "solid-js"
import { Screen } from "./solid/rejects"

function mount(root: HTMLElement) {
  render(Screen, root)
  flush()
}

export { mount }
