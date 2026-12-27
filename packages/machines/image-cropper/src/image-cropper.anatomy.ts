import { createAnatomy } from "@zag-js/utils/anatomy"

export const anatomy = createAnatomy("image-cropper").parts("root", "viewport", "image", "selection", "handle", "grid")

export const parts = anatomy.build()
