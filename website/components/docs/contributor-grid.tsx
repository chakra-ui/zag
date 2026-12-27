import styles from "./contributor-grid.module.css"

interface Contributor {
  login: string
  name: string
}

/** GitHub avatars with name and username, linking to each profile */
export function ContributorGrid(props: { contributors: Contributor[] }) {
  return (
    <ul className={styles.root}>
      {props.contributors.map((person) => (
        <li key={person.login}>
          {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label -- the name is nested too deep for the rule */}
          <a
            href={`https://github.com/${person.login}`}
            className={styles.item}
            target="_blank"
            rel="noreferrer"
          >
            <img
              src={`https://github.com/${person.login}.png?size=96`}
              alt=""
              width={40}
              height={40}
              loading="lazy"
              className={styles.avatar}
            />
            <span className={styles.text}>
              <span className={styles.name}>{person.name}</span>
              <span className={styles.login}>@{person.login}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  )
}
