// The benchmark screen in Svelte, the same as react-zag, to check the agent against Svelte's scheduled updates.
import { flushSync, mount as mountComponent } from "svelte"
import Settings from "./svelte/Settings.svelte"

function mount(root: HTMLElement) {
  // Synchronously, with its effects, so the page is ready once `mount` returns
  flushSync(() => mountComponent(Settings, { target: root }))
}

export { mount }
