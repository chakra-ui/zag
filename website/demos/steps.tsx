import * as steps from "@zag-js/steps"
import { useMachine, normalizeProps } from "@zag-js/react"
import { useId } from "react"
import { LuCheck } from "react-icons/lu"
import styles from "../styles/machines/steps.module.css"

const items = [
  { value: "shipping", title: "Shipping", detail: "12 Analytical Way, London" },
  { value: "payment", title: "Payment", detail: "Visa ending 4242" },
  { value: "review", title: "Review", detail: "2 items · $48.00" },
]

interface StepsProps extends Omit<steps.Props, "id" | "items"> {}

export function Steps(props: StepsProps) {
  const service = useMachine(steps.machine, {
    id: useId(),
    items,
    ...props,
  })

  const api = steps.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <div className={styles.List} {...api.getListProps()}>
        {items.map((item, index) => (
          <div
            key={item.value}
            className={styles.Item}
            {...api.getItemProps({ value: item.value })}
          >
            <button
              className={styles.Trigger}
              {...api.getTriggerProps({ value: item.value })}
            >
              <span
                className={styles.Indicator}
                {...api.getIndicatorProps({ value: item.value })}
              >
                {api.getItemState({ value: item.value }).completed ? (
                  <LuCheck />
                ) : (
                  index + 1
                )}
              </span>
              {item.title}
            </button>
            <div
              className={styles.Separator}
              {...api.getSeparatorProps({ value: item.value })}
            />
          </div>
        ))}
      </div>

      <div className={styles.Panels}>
        {items.map((item) => (
          <div
            key={item.value}
            className={styles.Content}
            {...api.getContentProps({ value: item.value })}
          >
            <strong>{item.title}</strong>
            {item.detail}
          </div>
        ))}

        <div className={styles.Content} {...api.getCompletedContentProps()}>
          <strong>Order placed</strong>
          The receipt is on its way to your inbox.
        </div>

        {!api.complete && (
          <div className={styles.Actions}>
            <button
              className={styles.PrevTrigger}
              {...api.getPreviousTriggerProps()}
            >
              Back
            </button>
            <button
              className={styles.NextTrigger}
              {...api.getNextTriggerProps()}
            >
              {api.isLastStep ? "Place order" : "Continue"}
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
