import { defineConfig } from "tsdown"

export default defineConfig({
  // A test in the build would also bundle vitest into the published package
  entry: ["src/**/*.ts", "src/**/*.tsx", "!src/**/*.test.*"],
  format: ["esm", "cjs"],
  target: "es2020",
  unbundle: true,
  clean: true,
  dts: true,
  // Match the previous published layout: .mjs/.d.mts for ESM, .js/.d.ts for CJS
  outExtensions: ({ format }) => (format === "es" ? { js: ".mjs", dts: ".d.mts" } : { js: ".js", dts: ".d.ts" }),
  outputOptions: { esModule: true, exports: "named" },
})
