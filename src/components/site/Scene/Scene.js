import { ViewTransition } from "react";
import styles from "./Scene.module.css";

// Conteúdo de toda página: texto central e, abaixo, o print.
// Sem <div> em volta: o React só anima entrada e saída de um ViewTransition
// que não esteja dentro de outro elemento da página. Quem alinha é o <main>.
export default function Scene({ title, lead = null, action = null, large = false, children }) {
  return (
    <>
      <ViewTransition enter="text-1" exit="text-out" default="none">
        <h1 className={`${styles.title} ${large ? styles.titleLarge : ""}`}>{title}</h1>
      </ViewTransition>
      {lead && (
        <ViewTransition enter="text-2" exit="text-out" default="none">
          <p className={styles.lead}>{lead}</p>
        </ViewTransition>
      )}
      {action && (
        <ViewTransition enter="text-3" exit="text-out" default="none">
          <div>{action}</div>
        </ViewTransition>
      )}
      {children}
    </>
  );
}
