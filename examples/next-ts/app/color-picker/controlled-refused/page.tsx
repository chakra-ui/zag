"use client"

import * as colorPicker from "@zag-js/color-picker"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import "@styles/color-picker.css"

const brand = colorPicker.parse("hsl(0, 100%, 50%)")

export default function Page() {
  const service = useMachine(colorPicker.machine, {
    id: useId(),
    inline: true,
    // The brand color is locked: the owner refuses every change
    value: brand,
    format: "hsla",
  })

  const api = colorPicker.connect(service, normalizeProps)

  return (
    <main className="color-picker">
      <div {...api.getRootProps()}>
        <div {...api.getContentProps()}>
          <div className="content__inner">
            <select {...api.getFormatSelectProps()}>
              <option value="hsla">HSLA</option>
              <option value="rgba">RGBA</option>
            </select>
            <div className="color-picker-channel-inputs">
              <label>
                H <input {...api.getChannelInputProps({ channel: "hue" })} />
              </label>
              <label>
                S <input {...api.getChannelInputProps({ channel: "saturation" })} />
              </label>
            </div>
            <input {...api.getChannelInputProps({ channel: "hex" })} />
            <output>{api.valueAsString}</output>
          </div>
        </div>
      </div>
    </main>
  )
}
