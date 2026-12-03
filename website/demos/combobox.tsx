import * as combobox from "@zag-js/combobox"
import { Portal, normalizeProps, useMachine } from "@zag-js/react"
import { createFilter } from "@zag-js/utils/search"
import { useId, useState } from "react"
import { LuCheck, LuChevronDown, LuX } from "react-icons/lu"
import styles from "../styles/machines/combobox.module.css"

const { contains } = createFilter({ sensitivity: "base" })

interface ComboboxProps extends Omit<combobox.Props, "id" | "collection"> {}

export function Combobox(props: ComboboxProps) {
  const [inputValue, setInputValue] = useState("")
  const items = comboboxData.filter((item) => contains(item.label, inputValue))

  const service = useMachine(combobox.machine, {
    id: useId(),
    collection: combobox.collection({
      items,
      itemToValue: (item) => item.code,
      itemToString: (item) => item.label,
    }),
    placeholder: "Type or select country",
    inputValue,
    onInputValueChange: (details) => setInputValue(details.inputValue),
    ...props,
  })

  const api = combobox.connect(service, normalizeProps)

  return (
    <>
      <div className={styles.Root} {...api.getRootProps()}>
        <label className={styles.Label} {...api.getLabelProps()}>
          Nationality
        </label>
        <div className={styles.Control} {...api.getControlProps()}>
          <input className={styles.Input} {...api.getInputProps()} />
          <button {...api.getClearTriggerProps()}>
            <LuX />
          </button>
          <button className={styles.Trigger} {...api.getTriggerProps()}>
            <LuChevronDown />
          </button>
        </div>
      </div>
      <Portal>
        <div className={styles.Positioner} {...api.getPositionerProps()}>
          <div className={styles.Content} {...api.getContentProps()}>
            <div className={styles.Empty} {...api.getEmptyProps()}>
              {items.length === 0 && "No countries found"}
            </div>
            <ul className={styles.List} {...api.getListProps()}>
              {items.map((item) => (
                <li
                  className={styles.Item}
                  key={item.code}
                  {...api.getItemProps({ item })}
                >
                  <span className={styles.ItemText}>{item.label}</span>
                  <span
                    className={styles.ItemIndicator}
                    {...api.getItemIndicatorProps({ item })}
                  >
                    <LuCheck />
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Portal>
    </>
  )
}

const comboboxData = [
  { label: "Zambia", code: "ZA" },
  { label: "Benin", code: "BN" },
  { label: "Canada", code: "CA" },
  { label: "United States", code: "US" },
  { label: "Japan", code: "JP" },
  { label: "Nigeria", code: "NG" },
  { label: "Albania", code: "AL" },
  { label: "Algeria", code: "DZ" },
  { label: "American Samoa", code: "AS" },
  { label: "Andorra", code: "AD" },
  { label: "Angola", code: "AO" },
  { label: "Anguilla", code: "AI" },
  { label: "Antarctica", code: "AQ" },
  { label: "Australia", code: "AU" },
  { label: "Austria", code: "AT" },
  { label: "Azerbaijan", code: "AZ" },
  { label: "Bahamas", code: "BS" },
  { label: "Bahrain", code: "BH" },
  { label: "Madagascar", code: "MG" },
  { label: "Malawi", code: "MW" },
  { label: "Malaysia", code: "MY" },
  { label: "Maldives", code: "MV" },
  { label: "Mali", code: "ML" },
  { label: "Malta", code: "MT" },
  { label: "Togo", code: "TG" },
  { label: "Tokelau", code: "TK" },
  { label: "Tonga", code: "TO" },
  { label: "Trinidad and Tobago", code: "TT" },
  { label: "Tunisia", code: "TN" },
]
