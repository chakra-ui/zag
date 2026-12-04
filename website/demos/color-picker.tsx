import * as colorPicker from "@zag-js/color-picker"
import { Portal, normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import { LuPipette } from "react-icons/lu"
import styles from "../styles/machines/color-picker.module.css"

interface ColorPickerProps extends Omit<colorPicker.Props, "id"> {}

const presets = ["#e5484d", "#f76b15", "#46a758", "#0090ff", "#8e4ec6"]

export function ColorPicker(props: ColorPickerProps) {
  const service = useMachine(colorPicker.machine, {
    id: useId(),
    defaultValue: colorPicker.parse("#46a758"),
    ...props,
  })

  const api = colorPicker.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <label className={styles.Label} {...api.getLabelProps()}>
        Brand color
      </label>

      <div className={styles.Control} {...api.getControlProps()}>
        <button className={styles.Trigger} {...api.getTriggerProps()}>
          <div
            className={styles.TransparencyGrid}
            {...api.getTransparencyGridProps({ size: "6px" })}
          />
          <div
            className={styles.Swatch}
            {...api.getSwatchProps({ value: api.value })}
          />
        </button>
        <input
          className={styles.HexInput}
          {...api.getChannelInputProps({ channel: "hex" })}
        />
      </div>

      <Portal>
        <div className={styles.Positioner} {...api.getPositionerProps()}>
          <div className={styles.Content} {...api.getContentProps()}>
            <div className={styles.Area} {...api.getAreaProps()}>
              <div
                className={styles.AreaBackground}
                {...api.getAreaBackgroundProps()}
              />
              <div className={styles.AreaThumb} {...api.getAreaThumbProps()} />
            </div>

            <div className={styles.SliderRow}>
              <div className={styles.Sliders}>
                <div
                  className={styles.ChannelSlider}
                  {...api.getChannelSliderProps({ channel: "hue" })}
                >
                  <div
                    className={styles.ChannelSliderTrack}
                    {...api.getChannelSliderTrackProps({ channel: "hue" })}
                  />
                  <div
                    className={styles.ChannelSliderThumb}
                    {...api.getChannelSliderThumbProps({ channel: "hue" })}
                  />
                </div>
                <div
                  className={styles.ChannelSlider}
                  {...api.getChannelSliderProps({ channel: "alpha" })}
                >
                  <div
                    className={styles.TransparencyGrid}
                    {...api.getTransparencyGridProps({ size: "8px" })}
                  />
                  <div
                    className={styles.ChannelSliderTrack}
                    {...api.getChannelSliderTrackProps({ channel: "alpha" })}
                  />
                  <div
                    className={styles.ChannelSliderThumb}
                    {...api.getChannelSliderThumbProps({ channel: "alpha" })}
                  />
                </div>
              </div>
              <button
                className={styles.EyeDropperTrigger}
                {...api.getEyeDropperTriggerProps()}
              >
                <LuPipette />
              </button>
            </div>

            <div className={styles.SwatchGroup} {...api.getSwatchGroupProps()}>
              {presets.map((preset) => (
                <button
                  key={preset}
                  className={styles.SwatchTrigger}
                  {...api.getSwatchTriggerProps({ value: preset })}
                >
                  <div
                    className={styles.Swatch}
                    {...api.getSwatchProps({ value: preset })}
                  />
                </button>
              ))}
            </div>
          </div>
        </div>
      </Portal>

      <input {...api.getHiddenInputProps()} />
    </div>
  )
}
