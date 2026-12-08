import { playwright } from "@vitest/browser-playwright"
import { configDefaults, defineConfig } from "vitest/config"

const exclude = [...configDefaults.exclude, "**/dist/**"]

export default defineConfig({
  test: {
    projects: [
      {
        test: {
          name: "browser",
          exclude,
          browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
          },
        },
      },
      {
        // The same tests in jsdom with `installDomShims`, the setup users without browser mode get
        test: {
          name: "jsdom",
          exclude,
          environment: "jsdom",
          setupFiles: ["./tests/jsdom-setup.ts"],
        },
      },
    ],
  },
})
