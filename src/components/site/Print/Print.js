import { ViewTransition } from "react";
import { getImageProps } from "next/image";
import styles from "./Print.module.css";

// <picture>: o navegador baixa só um dos dois, celular ou computador.
export function PrintImage({ print, priority = true, className = "", ...props }) {
  const { desktop, mobile, sizes, alt } = print;
  const common = { alt, sizes, loading: "eager", fetchPriority: priority ? "high" : "low" };
  const { props: large } = getImageProps({ ...common, ...desktop });
  const { props: small } = getImageProps({ ...common, ...mobile });

  return (
    <picture className={className} {...props}>
      <source
        media="(min-width: 768px)"
        srcSet={large.srcSet}
        sizes={sizes}
        width={desktop.width}
        height={desktop.height}
      />
      <img {...small} alt={alt} className={styles.image} />
    </picture>
  );
}

// O protagonista do site. Toda página tem um, com o mesmo `name`: é isso que faz
// o navegador levar o print de um lugar ao outro na troca de rota.
// Com `children`, é só a moldura, e a página cuida das imagens.
export default function Print({ print, className = "", children }) {
  const classes = `${styles.print} ${className}`;

  return (
    <ViewTransition name="print" share="print" default="none">
      {children ? (
        <div className={classes}>{children}</div>
      ) : (
        <PrintImage print={print} className={classes} />
      )}
    </ViewTransition>
  );
}
