import { cookies } from "next/headers"
import { getPrefAttributes } from "@/components/shell/prefs"
import { Shell } from "@/components/shell/shell"
import "@styles/global.css"
import "@styles/playground.css"

export const metadata = {
  title: "Zag Playground",
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const prefAttributes = getPrefAttributes(await cookies())

  return (
    // The shell updates these attributes when a preference changes
    <html lang="en" suppressHydrationWarning {...prefAttributes}>
      <body>
        <Shell>{children}</Shell>
      </body>
    </html>
  )
}
