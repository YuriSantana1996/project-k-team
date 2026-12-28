import PriorityTag from "@/components/kanban/PriorityTag/PriorityTag";
import {
  AlertIcon,
  CalendarIcon,
  ChecklistIcon,
  DoubleCheckIcon,
  ImageIcon,
  MoveIcon,
} from "@/components/ui/icons";
import styles from "./DemoCard.module.css";

// A aparência do TaskCard do app. as="button" onde ele abre o card (DemoPhone); por isso,
// dentro só há <span>.
// flying: está no ar, entre uma coluna e outra.
export default function DemoCard({ card, as: Tag = "div", flying = false, ...props }) {
  const { title, priority, due, late, done, checklist, images } = card;

  return (
    <Tag className={`${styles.card} ${flying ? styles.flying : ""}`} {...props}>
      <span className={styles.top}>
        <span className={styles.title}>{title}</span>
        <span className={styles.move}>
          <MoveIcon />
        </span>
      </span>
      <span className={styles.row}>
        <PriorityTag priority={priority} />
        {done && (
          <span className={`${styles.badge} ${styles.done}`}>
            <DoubleCheckIcon />
            Concluído
          </span>
        )}
        {late && !done && (
          <span className={`${styles.badge} ${styles.late}`}>
            <AlertIcon />
            Atrasado · {late}
          </span>
        )}
        {(due || checklist || images) && (
          <span className={styles.metas}>
            {due && (
              <span className={styles.meta}>
                <CalendarIcon />
                {due}
              </span>
            )}
            {checklist && (
              <span className={styles.meta}>
                <ChecklistIcon />
                {checklist}
              </span>
            )}
            {images && (
              <span className={styles.meta}>
                <ImageIcon />
                {images}
              </span>
            )}
          </span>
        )}
      </span>
    </Tag>
  );
}
