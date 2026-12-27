import * as select from "@zag-js/select"
import { locationData, type LocationNode } from "@zag-js/shared"
import { normalizeProps, useMachine } from "@zag-js/solid"
import { Portal } from "@solidjs/web"
import { ChevronsUpDownIcon } from "lucide-solid"
import { createMemo, createSignal, createUniqueId, For, Show } from "solid-js"
import "@styles/select.css"

interface LocationSelectProps {
  label: string
  name: string
  items: LocationNode[]
  value: string | null
  onValueChange: (value: string | null) => void
}

function LocationSelect(props: LocationSelectProps) {
  const id = createUniqueId()

  const service = useMachine(select.machine as select.Machine<LocationNode>, () => ({
    id,
    collection: select.collection({ items: props.items }),
    name: props.name,
    disabled: props.items.length === 0,
    value: props.value ? [props.value] : [],
    onValueChange: (details) => props.onValueChange(details.value[0] ?? null),
  }))

  const api = createMemo(() => select.connect(service, normalizeProps))

  return (
    <div {...api().getRootProps()}>
      <label {...api().getLabelProps()}>{props.label}</label>
      <div {...api().getControlProps()}>
        <button type="button" {...api().getTriggerProps()}>
          <span>{api().valueAsString || "Select option"}</span>
          <span {...api().getIndicatorProps()}>
            <ChevronsUpDownIcon />
          </span>
        </button>
      </div>

      <select {...api().getHiddenSelectProps()}>
        <Show when={api().empty}>
          <option value="" />
        </Show>
        <For each={props.items}>{(item) => <option value={item.value}>{item.label}</option>}</For>
      </select>

      <Portal>
        <div {...api().getPositionerProps()}>
          <div {...api().getContentProps()}>
            <div {...api().getListProps()}>
              <For each={props.items}>
                {(item) => (
                  <div {...api().getItemProps({ item })}>
                    <span {...api().getItemTextProps({ item })}>{item.label}</span>
                    <span {...api().getItemIndicatorProps({ item })}>✓</span>
                  </div>
                )}
              </For>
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
  const [country, setCountry] = createSignal<string | null>(null)
  const [region, setRegion] = createSignal<string | null>(null)
  const [city, setCity] = createSignal<string | null>(null)

  const regions = createMemo(() => getChildren(locationData, country()))
  const cities = createMemo(() => getChildren(regions(), region()))

  return (
    <main class="select">
      <form style={{ display: "flex", "flex-direction": "column", gap: "16px" }}>
        <LocationSelect
          label="Country"
          name="country"
          items={locationData}
          value={country()}
          onValueChange={(value) => {
            setCountry(value)
            setRegion(null)
            setCity(null)
          }}
        />
        <LocationSelect
          label="Region"
          name="region"
          items={regions()}
          value={region()}
          onValueChange={(value) => {
            setRegion(value)
            setCity(null)
          }}
        />
        <LocationSelect label="City" name="city" items={cities()} value={city()} onValueChange={setCity} />
      </form>
    </main>
  )
}
