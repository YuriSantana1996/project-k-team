import { ViewTransition } from "react";
import DemoPhone from "@/components/site/DemoPhone/DemoPhone";
import Print from "@/components/site/Print/Print";
import Scene from "@/components/site/Scene/Scene";
import styles from "./page.module.css";

export const metadata = {
  title: "No celular",
  description: "Cada coluna do quadro ocupa a tela do celular. Deslize entre elas e toque em um card para abrir.",
};

export default function PhonePage() {
  return (
    <Scene
      title="No celular, deslize entre as colunas"
      lead="Cada coluna ocupa a tela, com um pedaço da próxima aparecendo na borda. Toque em um card e ele sobe em um painel, sem tirar você do quadro."
    >
      {/* Na saída, a fila esmaece e o aparelho do meio segue viagem sozinho. */}
      <ViewTransition exit="phones-out" default="none">
        <div className={styles.phones}>
          <div className={`${styles.side} ${styles.left}`}>
            <DemoPhone column={1} alt="Coluna Banco Dev, com um pedaço da próxima coluna na borda" />
          </div>
          <Print className={styles.main}>
            <DemoPhone />
          </Print>
          <div className={`${styles.side} ${styles.right}`}>
            <DemoPhone open alt="Card aberto em um painel que sobe da parte de baixo da tela" />
          </div>
        </div>
      </ViewTransition>
    </Scene>
  );
}
