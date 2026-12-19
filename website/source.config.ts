import { defineCollections, defineConfig } from "fumadocs-mdx/config"
import rehypeAutolinkHeadings from "rehype-autolink-headings"
import remarkDirective from "remark-directive"
import { z } from "zod"
import { componentGroups, utilityGroups } from "./lib/component-groups"
import { rehypeCodeTitle } from "./lib/rehype-code-title"
import { remarkInstall } from "./lib/remark-install"
import { remarkAdmonition } from "./lib/remark-utils"
import { rehypeSvelte } from "./lib/svelte-highlight"

const docSchema = z.object({
  title: z.string(),
  description: z.string(),
  package: z.string().optional(),
  slugAlias: z.string().optional(),
  /** repo path for the "Source" link, when the one worked out from `package` and the imports is wrong */
  source: z.string().optional(),
  /** sidebar label, when it differs from the title */
  label: z.string().optional(),
  new: z.boolean().optional(),
  /** overview and demo gallery group; a typo fails the build */
  group: z.enum([...componentGroups, ...utilityGroups]).optional(),
})

export const overview = defineCollections({
  type: "doc",
  dir: "data/overview",
  schema: docSchema,
})

export const guides = defineCollections({
  type: "doc",
  dir: "data/guides",
  schema: docSchema,
})

export const agents = defineCollections({
  type: "doc",
  dir: "data/agents",
  schema: docSchema,
})

export const components = defineCollections({
  type: "doc",
  dir: "data/components",
  schema: docSchema,
})

export const utilities = defineCollections({
  type: "doc",
  dir: "data/utilities",
  schema: docSchema,
})

export const blog = defineCollections({
  type: "doc",
  dir: "data/blog",
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    type: z.enum(["article", "release"]),
    featured: z.boolean().optional(),
    cover: z
      .object({ label: z.string(), glyph: z.string(), foot: z.string() })
      .optional(),
    authors: z.array(z.object({ name: z.string(), github: z.string() })).min(1),
  }),
})

export const snippets = defineCollections({
  type: "doc",
  dir: "data/snippets",
  schema: docSchema.partial(),
})

// Fumadocs is only the content layer here: its code highlighting, image and
// npm transforms are off, and the site keeps its own prism + Panda styling.
export default defineConfig({
  mdxOptions: {
    rehypeCodeOptions: false,
    remarkImageOptions: false,
    remarkNpmOptions: false,
    remarkCodeTabOptions: false,
    remarkPlugins: (v) => [
      remarkDirective,
      remarkAdmonition,
      remarkInstall,
      ...v,
    ],
    rehypePlugins: (v) => [
      rehypeCodeTitle,
      [rehypeSvelte, { ignoreMissing: true }],
      ...v,
      [
        rehypeAutolinkHeadings,
        {
          behavior: "append",
          test: ["h2", "h3", "h4"],
          properties: { className: ["anchor"], ariaHidden: true, tabIndex: -1 },
        },
      ],
    ],
  },
})
