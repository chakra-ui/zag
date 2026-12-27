import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("marquee").parts("root", "viewport", "content", "edge", "item")

export const parts = anatomy.build()
