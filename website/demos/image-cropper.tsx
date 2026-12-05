import * as imageCropper from "@zag-js/image-cropper"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useEffect, useId, useState } from "react"
import { LuCheck, LuFlipHorizontal2, LuRotateCw } from "react-icons/lu"
import styles from "../styles/machines/image-cropper.module.css"

interface ImageCropperProps extends Omit<imageCropper.Props, "id"> {}

export function ImageCropper(props: ImageCropperProps) {
  const [result, setResult] = useState<string | null>(null)

  const service = useMachine(imageCropper.machine, {
    id: useId(),
    defaultCrop: { x: 120, y: 40, width: 140, height: 140 },
    ...props,
  })

  const api = imageCropper.connect(service, normalizeProps)

  useEffect(() => {
    return () => {
      if (result) URL.revokeObjectURL(result)
    }
  }, [result])

  const done = async () => {
    const blob = await api.getCroppedImage()
    if (blob instanceof Blob) setResult(URL.createObjectURL(blob))
  }

  return (
    <div className={styles.Editor}>
      <div className={styles.Root} {...api.getRootProps()}>
        <div className={styles.Viewport} {...api.getViewportProps()}>
          <img
            src="/image-cropper-demo.jpg"
            alt="Two puppies in a field"
            width={500}
            height={280}
            className={styles.Image}
            {...api.getImageProps()}
          />
          <div className={styles.Selection} {...api.getSelectionProps()}>
            <div
              className={styles.Grid}
              {...api.getGridProps({ axis: "horizontal" })}
            />
            <div
              className={styles.Grid}
              {...api.getGridProps({ axis: "vertical" })}
            />
            {imageCropper.placements.map((placement) => (
              <div
                key={placement}
                className={styles.Handle}
                {...api.getHandleProps({ placement })}
              />
            ))}
          </div>
        </div>
      </div>

      <div className={styles.Toolbar}>
        <button
          type="button"
          className={styles.Tool}
          onClick={() => api.rotateBy(90)}
        >
          <LuRotateCw /> Rotate
        </button>
        <button
          type="button"
          className={styles.Tool}
          aria-pressed={api.flip.horizontal}
          onClick={() => api.flipHorizontally()}
        >
          <LuFlipHorizontal2 /> Flip
        </button>
        <span className={styles.Spacer} />
        <button type="button" className={styles.Done} onClick={done}>
          <LuCheck /> Done
        </button>
      </div>

      {result && (
        <div className={styles.Bubble}>
          <img src={result} alt="Your crop" />
        </div>
      )}
    </div>
  )
}
