import { DocsTreeProvider } from "components/docs-tree-provider"
import { docsTree } from "lib/docs-tree"
import { ThemeProvider } from "next-themes"
import { type Metadata } from "next"
import { Geist_Mono, Wix_Madefor_Text } from "next/font/google"
import siteConfig from "site.config"
import "../styles/index.css"
import "../styles/prism.css"

const bodyFont = Wix_Madefor_Text({
  subsets: ["latin"],
  variable: "--font-body",
})

const geistMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: {
    default: siteConfig.title,
    template: "%s - Zag",
  },
  description: siteConfig.description,
  metadataBase: new URL(siteConfig.url),
  alternates: {
    types: {
      "application/rss+xml": [{ url: "/blog/rss.xml", title: "Zag blog" }],
    },
  },
  ...(siteConfig.noindex && { robots: { index: false, follow: false } }),
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteConfig.url,
    title: siteConfig.title,
    description: siteConfig.description,
    siteName: siteConfig.title,
    images: [
      { url: `${siteConfig.url}/og/site.png`, width: 1200, height: 630 },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.title,
    description: siteConfig.description,
    site: "@zag_js",
    creator: "@zag_js",
    images: [`${siteConfig.url}/og/site.png`],
  },
  icons: {
    icon: [
      { url: "/favicon/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: "/favicon/apple-touch-icon.png",
    other: [
      {
        rel: "mask-icon",
        url: "/favicon/safari-pinned-tab.svg",
        color: "#5bbad5",
      },
    ],
  },
  manifest: "/favicon/site.webmanifest",
  other: {
    "msapplication-TileColor": "#00D163",
  },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      data-scroll-behavior="smooth"
      className={`${bodyFont.variable} ${geistMono.variable}`}
    >
      <head>
        {/* ternary, not &&: an empty domain renders as a text node and breaks hydration */}
        {process.env.NODE_ENV === "production" && siteConfig.analyticsDomain ? (
          <script
            async
            defer
            data-domain={siteConfig.analyticsDomain}
            src="https://plausible.io/js/plausible.js"
          />
        ) : null}
      </head>
      <body suppressHydrationWarning>
        <ThemeProvider
          attribute="class"
          defaultTheme="system"
          enableSystem
          disableTransitionOnChange
        >
          <DocsTreeProvider value={docsTree}>{children}</DocsTreeProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
