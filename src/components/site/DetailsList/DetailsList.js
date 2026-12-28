import styles from "./DetailsList.module.css";

// O botão do título cobre o item inteiro, por CSS. No toque, só o clique conta: o hover
// que o navegador simula repetiria a demonstração.
export default function DetailsList({ items, active, onShow }) {
  return (
    <dl className={styles.list}>
      {items.map(({ term, description }, index) => (
        <div
          key={term}
          className={styles.item}
          data-active={index === active || undefined}
          onPointerEnter={(event) => event.pointerType === "mouse" && onShow(index)}
        >
          <dt className={styles.term}>
            <button
              type="button"
              className={styles.button}
              aria-pressed={index === active}
              onFocus={(event) => event.currentTarget.matches(":focus-visible") && onShow(index)}
              onClick={() => onShow(index, { again: true })}
            >
              {term}
            </button>
          </dt>
          <dd className={styles.description}>{description}</dd>
        </div>
      ))}
    </dl>
  );
}
