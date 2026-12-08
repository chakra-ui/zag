import {
  posts,
  getAgentPaths,
  getComponentPaths,
  getGuidePaths,
  getOverviewPaths,
  getUtilityPaths,
} from "lib/source"
import { getChangelog, releaseHref } from "lib/changelog"
import type { MetadataRoute } from "next"
import siteConfig from "site.config"

// served at /components and /utilities
const sectionIndexes = ["components", "utilities"]

export default function sitemap(): MetadataRoute.Sitemap {
  if (siteConfig.noindex) return []

  // Only posts carry a real date. A build timestamp would mark every page as
  // changed on every deploy, so the rest leave lastModified out
  const staticRoutes = [
    "",
    "/blog",
    "/community",
    "/team",
    "/showcase",
    "/brand",
  ].map((path) => ({
    url: `${siteConfig.url}${path}`,
  }))

  // Prefer canonical component URLs (no framework prefix) for search engines.
  const componentRoutes = getComponentPaths()
    .map(({ params }) => params.slug)
    .filter((slug) => slug.length === 1)
    .map((slug) => ({
      url: `${siteConfig.url}/components/${slug[0]}`,
    }))

  const overviewRoutes = getOverviewPaths().map(({ slug }) => ({
    url: sectionIndexes.includes(slug)
      ? `${siteConfig.url}/${slug}`
      : `${siteConfig.url}/overview/${slug}`,
  }))

  const releaseRoutes = getChangelog().map((release) => ({
    url: `${siteConfig.url}${releaseHref(release)}`,
  }))

  const guideRoutes = getGuidePaths().map(({ slug }) => ({
    url: `${siteConfig.url}/guides/${slug}`,
  }))

  const utilityRoutes = getUtilityPaths().map(({ slug }) => ({
    url: `${siteConfig.url}/utilities/${slug}`,
  }))

  const agentRoutes = getAgentPaths().map(({ slug }) => ({
    url: `${siteConfig.url}/agents/${slug}`,
  }))

  const postRoutes = posts.map((post) => ({
    url: `${siteConfig.url}/blog/${post.slug}`,
    lastModified: post.date,
  }))

  return [
    ...staticRoutes,
    ...postRoutes,
    ...componentRoutes,
    ...overviewRoutes,
    ...releaseRoutes,
    ...guideRoutes,
    ...utilityRoutes,
    ...agentRoutes,
  ]
}
