import ScrollNavigator from "@/components/site/ScrollNavigator/ScrollNavigator";
import SiteFooter from "@/components/site/SiteFooter/SiteFooter";
import SiteHeader from "@/components/site/SiteHeader/SiteHeader";
import "@/styles/site.css";
import styles from "./layout.module.css";

// Vale para as páginas de /conheca; a home define o próprio título.
export const metadata = { title: { default: "K-TEAM", template: "%s · K-TEAM" } };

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
    </div>
  );
}
