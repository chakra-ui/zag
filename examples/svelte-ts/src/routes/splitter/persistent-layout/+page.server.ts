import { layouts } from "./layouts"
import type { PageServerLoad } from "./$types"

export const load: PageServerLoad = ({ cookies }) => ({
  initial: layouts.read(cookies),
})
