import "@styles/global.css"
import "@styles/file-upload.css"

import { nanoid } from "nanoid"
import { FileUpload } from "../src/file-upload"

document.querySelectorAll<HTMLElement>(".file-upload").forEach((rootEl) => {
  const fileUpload = new FileUpload(rootEl, {
    id: nanoid(),
    multiple: true,
    maxFiles: 5,
    accept: "image/*",
  })

  fileUpload.init()
})
