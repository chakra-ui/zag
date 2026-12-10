// Not a benchmark screen: the react-zag-rejects page in Svelte.
import { flushSync, mount as mountComponent } from "svelte"
import Rejects from "./svelte/Rejects.svelte"

function mount(root: HTMLElement) {
  flushSync(() => mountComponent(Rejects, { target: root }))
}

export { mount }
