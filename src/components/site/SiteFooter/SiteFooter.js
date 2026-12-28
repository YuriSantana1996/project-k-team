import { AUTHOR_NAME, GITHUB_URL } from "@/lib/site";
import styles from "./SiteFooter.module.css";

export default function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <div className={styles.content}>
        <p>K-TEAM, projeto pessoal de {AUTHOR_NAME}</p>
        <p>Next.js, React, CSS Modules e PLpgSQL</p>
        <a href={GITHUB_URL} className={styles.link}>
          Código no GitHub
        </a>
      </div>
    </footer>
  );
}
