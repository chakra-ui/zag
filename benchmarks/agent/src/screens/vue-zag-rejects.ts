// Not a benchmark screen: the react-zag-rejects page in Vue.
import { createApp } from "vue"
import Rejects from "./vue/Rejects.vue"

function mount(root: HTMLElement) {
  createApp(Rejects).mount(root)
}

export { mount }
