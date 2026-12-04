import * as carousel from "@zag-js/carousel"
import { normalizeProps, useMachine } from "@zag-js/react"
import { useId } from "react"
import { LuChevronLeft, LuChevronRight } from "react-icons/lu"
import styles from "../styles/machines/carousel.module.css"

const items = [1015, 1016, 1018, 1036, 1039].map(
  (id) => `https://picsum.photos/id/${id}/600/400`,
)

interface CarouselProps extends Omit<carousel.Props, "id" | "count"> {}

export function Carousel(props: CarouselProps) {
  const service = useMachine(carousel.machine, {
    id: useId(),
    ...props,
    count: items.length,
  })

  const api = carousel.connect(service, normalizeProps)

  return (
    <div className={styles.Root} {...api.getRootProps()}>
      <button className={styles.PrevTrigger} {...api.getPreviousTriggerProps()}>
        <LuChevronLeft />
      </button>
      <div className={styles.ItemGroup} {...api.getItemGroupProps()}>
        {items.map((src, index) => (
          <div
            className={styles.Item}
            {...api.getItemProps({ index })}
            key={index}
          >
            <img src={src} alt={`Slide ${index + 1}`} draggable={false} />
          </div>
        ))}
      </div>
      <button className={styles.NextTrigger} {...api.getNextTriggerProps()}>
        <LuChevronRight />
      </button>
    </div>
  )
}
