"use client"

import { normalizeProps, Portal, useMachine } from "@zag-js/react"
import * as select from "@zag-js/select"
import { locationData, type LocationNode } from "@zag-js/shared"
import { ChevronsUpDownIcon } from "lucide-react"
import { useId, useState } from "react"
import "@styles/select.css"

interface LocationSelectProps {
  label: string
  name: string
  items: LocationNode[]
  value: string | null
  onValueChange: (value: string | null) => void
}

function LocationSelect(props: LocationSelectProps) {
  const { label, name, items, value, onValueChange } = props

  const service = useMachine(select.machine as select.Machine<LocationNode>, {
    id: useId(),
    collection: select.collection({ items }),
    name,
    disabled: items.length === 0,
    value: value ? [value] : [],
    onValueChange: (details) => onValueChange(details.value[0] ?? null),
  })

  const api = select.connect(service, normalizeProps)

  return (
    <div {...api.getRootProps()}>
      <label {...api.getLabelProps()}>{label}</label>
      <div {...api.getControlProps()}>
        <button type="button" {...api.getTriggerProps()}>
          <span>{api.valueAsString || "Select option"}</span>
          <span {...api.getIndicatorProps()}>
            <ChevronsUpDownIcon />
          </span>
        </button>
      </div>

      <select {...api.getHiddenSelectProps()}>
        {api.empty && <option value="" />}
        {items.map((item) => (
          <option key={item.value} value={item.value}>
            {item.label}
          </option>
        ))}
      </select>

      <Portal>
        <div {...api.getPositionerProps()}>
          <div {...api.getContentProps()}>
            <div {...api.getListProps()}>
              {items.map((item) => (
                <div key={item.value} {...api.getItemProps({ item })}>
                  <span {...api.getItemTextProps({ item })}>{item.label}</span>
                  <span {...api.getItemIndicatorProps({ item })}>✓</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Portal>
    </div>
  )
}

const getChildren = (nodes: LocationNode[], value: string | null) =>
  nodes.find((node) => node.value === value)?.children ?? []

export default function Page() {
  const [country, setCountry] = useState<string | null>(null)
  const [region, setRegion] = useState<string | null>(null)
  const [city, setCity] = useState<string | null>(null)

  const regions = getChildren(locationData, country)
  const cities = getChildren(regions, region)

  return (
    <main className="select">
      <form style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
        <LocationSelect
          label="Country"
          name="country"
          items={locationData}
          value={country}
          onValueChange={(value) => {
            setCountry(value)
            setRegion(null)
            setCity(null)
          }}
        />
        <LocationSelect
          label="Region"
          name="region"
          items={regions}
          value={region}
          onValueChange={(value) => {
            setRegion(value)
            setCity(null)
          }}
        />
        <LocationSelect label="City" name="city" items={cities} value={city} onValueChange={setCity} />
      </form>
    </main>
  )
}
