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
  redirects: async () => [
    ...mergedPageRedirects,
    {
      source: "/guides/agent-tools",
      destination: "/agents/agent-tools",
      permanent: true,
    },
    {
      source: "/guides/collection",
      destination: "/utilities/list-collection",
      permanent: true,
    },
    // pages moved so their folder matches their sidebar tab
    ...[
      ["/guides/migration", "/overview/migration"],
      ["/guides/design-system", "/overview/design-system"],
      ["/guides/custom-machine-example", "/overview/custom-machine"],
      [
        "/guides/custom-machine-typescript",
        "/overview/custom-machine-typescript",
      ],
      ["/guides/framework-adapter-concepts", "/overview/custom-framework"],
      [
        "/guides/framework-adapter-typescript",
        "/overview/custom-framework-typescript",
      ],
      ["/guides/framework-adapter-example", "/overview/custom-framework-lit"],
      ["/overview/agents", "/agents/overview"],
      ["/overview/skills", "/agents/skills"],
      ["/overview/llms-txt", "/agents/llms-txt"],
    ].map(([source, destination]) => ({
      source,
      destination,
      permanent: true,
    })),
    {
      source: "/guides/design-system-overview",
      destination: "/overview/design-system",
      permanent: true,
    },
    {
      source: "/guides/design-system-hook",
      destination: "/overview/design-system#creating-the-hook",
      permanent: true,
    },
    {
      source: "/guides/design-system-components",
      destination: "/overview/design-system#creating-components",
      permanent: true,
    },
    {
      source: "/guides/design-system-styling",
      destination: "/overview/design-system#styling-components",
      permanent: true,
    },
    {
      source: "/guides/custom-machine-concepts",
      destination: "/overview/concepts",
      permanent: true,
    },
    {
      source: "/overview/components",
      destination: "/components",
      permanent: true,
    },
    {
      source: "/overview/utilities",
      destination: "/utilities",
      permanent: true,
    },
    {
      source: "/overview/whats-a-machine",
      destination: "/overview/concepts",
      permanent: true,
    },
    // the build-your-own guides were split into sections, then merged again
    ...[
      ["building-machines", "/overview/concepts"],
      ["framework-adapters", "/overview/custom-framework"],
      ["design-system-with-panda", "/overview/design-system"],
    ].map(([from, to]) => ({
      source: `/guides/${from}`,
      destination: to,
      permanent: true,
    })),
    {
      source: "/guides/popups",
      destination: "/guides/layer-positioning",
      permanent: true,
    },
    {
      source: "/guides/animation",
      destination: "/guides/styling",
      permanent: true,
    },
    {
      source: "/discord",
      destination: "https://discord.gg/ww6HE5xaZ2",
      permanent: true,
    },
    {
      source: "/guides/virtualizer",
      destination: "/utilities/virtualizer",
      permanent: true,
    },
  ],
}

const withMDX = createMDX()

export default withMDX(nextConfig)
