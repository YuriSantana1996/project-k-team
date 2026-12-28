import { ViewTransition } from "react";
import Image from "next/image";
import Print from "@/components/site/Print/Print";
import Scene from "@/components/site/Scene/Scene";
import { PRINTS } from "@/lib/landing/prints";
import styles from "./page.module.css";

export const metadata = {
  title: "No celular",
  description: "Cada coluna do quadro ocupa a tela do celular. Deslize entre elas e toque em um card para abrir.",
};

const SIDES = [
  {
    src: "/landing/quadro-banco-360.webp",
    alt: "Coluna Banco Dev, com um pedaço das colunas vizinhas nas bordas",
    className: styles.left,
  },
  {
    src: "/landing/card-360.webp",
    alt: "Card aberto em um painel que sobe da parte de baixo da tela",
    className: styles.right,
  },
];

export default function PhonePage() {
  return (
    <Scene
      title="No celular, deslize entre as colunas"
      lead="Cada coluna ocupa a tela, com um pedaço da próxima aparecendo na borda. Toque em um card e ele sobe em um painel, sem tirar você do quadro."
    >
      {/* Na saída, a fila esmaece e o print do meio segue viagem sozinho. */}
      <ViewTransition exit="phones-out" default="none">
        {/* tabIndex: sem ele, quem usa teclado não consegue deslizar a fila. */}
        <ul className={styles.phones} tabIndex={0} aria-label="Telas do K-TEAM no celular">
          <li>
            <Print print={PRINTS.celular} className={styles.screen} />
          </li>
          {SIDES.map(({ src, alt, className }) => (
            <li key={src} className={className}>
              <Image
                src={src}
                alt={alt}
                width={720}
                height={1480}
                sizes="280px"
                loading="eager"
                className={`${styles.screen} ${styles.side}`}
              />
            </li>
          ))}
        </ul>
      </ViewTransition>
    </Scene>
  );
}
