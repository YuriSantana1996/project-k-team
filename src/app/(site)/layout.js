import { getImageProps } from "next/image";
import PrintPreloader from "@/components/site/PrintPreloader/PrintPreloader";
import ScrollNavigator from "@/components/site/ScrollNavigator/ScrollNavigator";
import SiteFooter from "@/components/site/SiteFooter/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader/SiteHeader";
import { CARD_PRINTS, PRINTS } from "@/lib/landing/prints";
import "@/styles/site.css";
import styles from "./layout.module.css";

// Vale para as páginas de /conheca; a home define o próprio título.
export const metadata = { title: { default: "K-TEAM", template: "%s · K-TEAM" } };

// Mesmas URLs que o Print pede; com outras, o navegador baixaria a imagem de novo.
const srcSetOf = (image, sizes) => getImageProps({ ...image, sizes, alt: "" }).props.srcSet;
const ALL_PRINTS = [...Object.values(PRINTS), ...Object.values(CARD_PRINTS)];
const PRELOAD = ALL_PRINTS.map(({ desktop, mobile, sizes }) => ({
  sizes,
  desktop: srcSetOf(desktop, sizes),
  mobile: srcSetOf(mobile, sizes),
}));

// Páginas públicas de apresentação: não leem sessão nem banco.
export default function SiteLayout({ children }) {
  return (
    <div className={styles.page}>
      <a href="#conteudo" className={styles.skip}>
        Pular para o conteúdo
      </a>
      <SiteHeader />
      <main id="conteudo" tabIndex={-1} className={styles.main}>
        {children}
      </main>
      <SiteFooter />
      <ScrollNavigator />
      <PrintPreloader prints={PRELOAD} />
    </div>
  );
}
