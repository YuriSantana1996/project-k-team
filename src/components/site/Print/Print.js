import { ViewTransition } from "react";
import styles from "./Print.module.css";

// A moldura protagonista do site. Toda página tem uma, com o mesmo `name`: é isso que faz
// o navegador levá-la de um lugar ao outro na troca de rota. O conteúdo é a réplica do
// K-TEAM em HTML de cada página, que preenche a moldura.
export default function Print({ className = "", children }) {
  return (
    <ViewTransition name="print" share="print" default="none">
      <div className={`${styles.print} ${className}`}>{children}</div>
    </ViewTransition>
  );
}
