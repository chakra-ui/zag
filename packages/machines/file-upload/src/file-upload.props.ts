import { createProps } from "@zag-js/types"
import { createSplitProps } from "@zag-js/utils/object"
import type { ItemProps, FileUploadProps } from "./file-upload.types"

export const props = createProps<FileUploadProps>()([
  "accept",
  "acceptedFiles",
  "allowDrop",
  "capture",
  "defaultAcceptedFiles",
  "dir",
  "directory",
  "documentDropBehavior",
  "field",
  "form",
  "disabled",
  "getRootNode",
  "id",
  "ids",
  "invalid",
  "locale",
  "maxFiles",
  "multiple",
  "maxFileSize",
  "minFileSize",
  "name",
  "onFileAccept",
  "onFileChange",
  "onFileReject",
  "onFileRemove",
  "readOnly",
  "required",
  "transformFiles",
  "translations",
  "validate",
])
export const splitProps = createSplitProps<Partial<FileUploadProps>>(props)

export const itemProps = createProps<ItemProps>()(["file", "type"])
export const splitItemProps = createSplitProps<ItemProps>(itemProps)
