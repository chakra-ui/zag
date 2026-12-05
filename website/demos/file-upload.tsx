import * as fileUpload from "@zag-js/file-upload"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import { LuFile, LuUpload, LuX } from "react-icons/lu"
import styles from "../styles/machines/file-upload.module.css"

interface FileUploadProps extends Omit<fileUpload.Props, "id"> {}

export function FileUpload(props: FileUploadProps) {
  const service = useMachine(fileUpload.machine, {
    id: useId(),
    multiple: true,
    ...props,
  })

  const api = fileUpload.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Attachments
      </label>

      <div className={styles.Dropzone} {...api.getDropzoneProps()}>
        <input {...api.getHiddenInputProps()} />
        <LuUpload className={styles.DropzoneIcon} />
        <span className={styles.DropzoneText}>
          Drop files here or{" "}
          <button className={styles.Trigger} {...api.getTriggerProps()}>
            browse
          </button>
        </span>
        <span className={styles.Hint}>Any file type</span>
      </div>

      <ul className={styles.ItemGroup} {...api.getItemGroupProps()}>
        {api.acceptedFiles.map((file, index) => (
          <li
            key={`${file.name}-${index}`}
            className={styles.Item}
            {...api.getItemProps({ file })}
          >
            <LuFile className={styles.ItemIcon} />
            <div className={styles.ItemBody}>
              <div
                className={styles.ItemName}
                {...api.getItemNameProps({ file })}
              >
                {file.name}
              </div>
              <div
                className={styles.ItemMeta}
                {...api.getItemSizeTextProps({ file })}
              >
                {api.getFileSize(file)}
              </div>
            </div>
            <button
              className={styles.ItemRemove}
              {...api.getItemRemoveTriggerProps({ file })}
            >
              <LuX />
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
