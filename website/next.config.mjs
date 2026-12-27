import { createMDX } from "fumadocs-mdx/next"
import { mergedPageRedirects } from "./redirects.mjs"

/** @type {import('next').NextConfig} */
const nextConfig = {
  agentRules: false,
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "i.ytimg.com",
        pathname: "/**",
      },
    ],
  },
  experimental: {
    externalDir: true,
    agentUpgrade: "security",
  },
  // /api/mdx and /api/md read page sources and package versions
  outputFileTracingIncludes: {
    "/api/mdx/[...slug]": [
      "./data/**/*.mdx",
      "./node_modules/@zag-js/*/package.json",
    ],
    "/api/md/[...slug]": [
      "./data/**/*.mdx",
      "./node_modules/@zag-js/*/package.json",
    ],
  },
  // Every docs page has a markdown twin, at `<page>.md` or with `Accept: text/markdown`
  rewrites: async () => ({
    beforeFiles: [
      {
        source: "/:page(components|utilities).md",
        destination: "/api/md/overview/:page",
      },
      {
        source: "/:page(components|utilities)",
        has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
        destination: "/api/md/overview/:page",
      },
      {
        source:
          "/:section(overview|guides|utilities|components|agents)/:path*.md",
        destination: "/api/md/:section/:path*",
      },
      {
        source: "/:section(overview|guides|utilities|components|agents)/:path*",
        has: [{ type: "header", key: "accept", value: ".*text/markdown.*" }],
        destination: "/api/md/:section/:path*",
      },
    ],
  }),
  // only v1 URLs: pages renamed or merged in v2
  redirects: async () => [
    ...mergedPageRedirects,
    ...[
      ["/guides/collection", "/utilities/list-collection"],
      ["/guides/migration", "/overview/migration"],
      ["/guides/building-machines", "/overview/concepts"],
      ["/guides/framework-adapters", "/blog/build-a-zag-adapter"],
      ["/overview/whats-a-machine", "/overview/concepts"],
      ["/overview/llms-txt", "/agents/overview#llmstxt-and-markdown"],
    ].map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    })),
    {
      source: "/discord",
      destination: "https://discord.gg/ww6HE5xaZ2",
      permanent: true,
    },
  ],
}

const withMDX = createMDX()

export default withMDX(nextConfig)
