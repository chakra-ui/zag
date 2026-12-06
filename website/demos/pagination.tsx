import * as pagination from "@zag-js/pagination"
import { normalizeProps, useMachine } from "@zag-js/react"
import { LuChevronLeft, LuChevronRight } from "react-icons/lu"
import { useId } from "react"
import styles from "../styles/machines/pagination.module.css"

interface PaginationProps extends Omit<pagination.Props, "id"> {}

export function Pagination(props: PaginationProps) {
  const service = useMachine(pagination.machine, {
    id: useId(),
    count: 1000,
    ...props,
  })

  const api = pagination.connect(service, normalizeProps)

  return (
    <>
      {api.totalPages > 1 && (
        <nav {...api.getRootProps()}>
          <ul className={styles.List}>
            <li>
              <button
                className={styles.Trigger}
                {...api.getPreviousTriggerProps()}
              >
                <LuChevronLeft />
              </button>
            </li>
            {api.pages.map((page, i) => {
              if (page.type === "page")
                return (
                  <li key={page.value}>
                    <button className={styles.Item} {...api.getItemProps(page)}>
                      {page.value}
                    </button>
                  </li>
                )
              else
                return (
                  <li key={`ellipsis-${i}`}>
                    <span
                      className={styles.Ellipsis}
                      {...api.getEllipsisProps({ index: i })}
                    >
                      &#8230;
                    </span>
                  </li>
                )
            })}
            <li>
              <button className={styles.Trigger} {...api.getNextTriggerProps()}>
                <LuChevronRight />
              </button>
            </li>
          </ul>
        </nav>
      )}
    </>
  )
}
