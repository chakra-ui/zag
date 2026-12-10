import solid from "@solidjs/vite-plugin"
import { svelte } from "@sveltejs/vite-plugin-svelte"
import react from "@vitejs/plugin-react"
import vue from "@vitejs/plugin-vue"
import { defineConfig } from "vite"

// React and Solid both compile .tsx, so each takes only its own screens
const solidScreens = /\/screens\/solid\//

export default defineConfig({
  plugins: [react({ exclude: solidScreens }), solid({ include: solidScreens }), vue(), svelte()],
})
