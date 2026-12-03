import { cookies } from "next/headers"
import { layouts } from "./layouts"
import { PersistentLayout } from "./persistent-layout"

export default async function Page() {
  const initial = layouts.read(await cookies())
  return <PersistentLayout initial={initial} />
}
