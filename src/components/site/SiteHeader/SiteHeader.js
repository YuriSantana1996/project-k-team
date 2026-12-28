"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import SceneLink from "@/components/site/SceneLink/SceneLink";
import Brand from "@/components/ui/Brand/Brand";
import ButtonLink from "@/components/ui/ButtonLink/ButtonLink";
import { NAV_LINKS } from "@/lib/landing/links";
import styles from "./SiteHeader.module.css";

export default function SiteHeader() {
  const pathname = usePathname();

  // Voltar e Avançar não têm animação no React: a página deve aparecer pronta.
  useEffect(() => {
    const markHistory = () => {
      document.documentElement.dataset.navigated = "history";
    };
    window.addEventListener("popstate", markHistory);
    return () => window.removeEventListener("popstate", markHistory);
  }, []);

  return (
    <header className={styles.header}>
      <div className={styles.bar}>
        <SceneLink href="/" className={styles.logo}>
          <Brand />
        </SceneLink>
        <nav aria-label="Páginas" className={styles.nav}>
          {NAV_LINKS.map(({ href, label }) => (
            <SceneLink
              key={href}
              href={href}
              className={styles.link}
              aria-current={pathname === href ? "page" : undefined}
            >
              {label}
            </SceneLink>
          ))}
        </nav>
        {/* prefetch desligado: senão o Next consultaria a sessão antes do clique. */}
        <ButtonLink
          href="/login"
          prefetch={false}
          variant="secondary"
          className={styles.open}
          aria-label="Abrir o K-TEAM"
        >
          Abrir
        </ButtonLink>
      </div>
    </header>
  );
}
