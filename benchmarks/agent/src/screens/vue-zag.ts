// The benchmark screen in Vue, the same as react-zag, to check the agent against Vue's batched updates.
import { createApp } from "vue"
import Settings from "./vue/Settings.vue"

function mount(root: HTMLElement) {
  createApp(Settings).mount(root)
}

export { mount }
