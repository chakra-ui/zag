import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("infinite-scroll").parts("sentinel", "indicator")

export const parts = anatomy.build()
