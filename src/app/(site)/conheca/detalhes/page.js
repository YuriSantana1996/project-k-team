import { ViewTransition } from "react";
import DetailsList from "@/components/site/DetailsList/DetailsList";
import Print from "@/components/site/Print/Print";
import Scene from "@/components/site/Scene/Scene";
import { PRINTS } from "@/lib/landing/prints";
import styles from "./page.module.css";

export const metadata = {
  title: "Detalhes",
  description: "O K-TEAM salva sozinho, deixa desfazer, avisa quando o prazo passou e funciona pelo teclado.",
};

const DETAILS = [
  {
    term: "Salva sozinho",
    description: "Pare de digitar e o card mostra a hora em que foi salvo.",
  },
  {
    term: "Dá para desfazer",
    description: "Excluiu um item sem querer? O aviso traz o botão Desfazer.",
  },
  {
    term: "Atraso à vista",
    description: "O card avisa quando o prazo passou, com ícone e texto, não só com cor.",
  },
  {
    term: "Funciona pelo teclado",
    description: "Crie, mova e conclua cards sem usar o mouse.",
  },
];

export default function DetailsPage() {
  return (
    <Scene title="Feito para não atrapalhar">
      {/* A lista entra como texto; o print, com nome próprio, viaja sozinho. */}
      <ViewTransition enter="text-2" exit="text-out" default="none">
        <div className={styles.layout}>
          <DetailsList items={DETAILS} />
          <Print print={PRINTS.detalhes} className={styles.print} />
        </div>
      </ViewTransition>
    </Scene>
  );
}
