import DemoBoard from "@/components/site/DemoBoard/DemoBoard";
import Print from "@/components/site/Print/Print";
import Scene from "@/components/site/Scene/Scene";
import ButtonLink from "@/components/ui/ButtonLink/ButtonLink";
import { AUTHOR_NAME, GITHUB_URL, SITE_URL } from "@/lib/site";
import styles from "./page.module.css";

const TITLE = "K-TEAM: saiba em que pé está cada projeto";
const DESCRIPTION =
  "Kanban pessoal para organizar estudo, vendas e trabalho. Projeto feito com Next.js, React e CSS Modules.";

export const metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/" },
  // RNF08: a home é a única página que aparece nos buscadores.
  robots: { index: true, follow: true },
  openGraph: {
    title: "K-TEAM",
    description: "Kanban pessoal para estudo, vendas e trabalho.",
    locale: "pt_BR",
    type: "website",
    url: "/",
  },
  twitter: { card: "summary_large_image" },
};

// Dados fixos do próprio código, sem texto de usuário: seguro para o <script>.
const JSON_LD = JSON.stringify({
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: "K-TEAM",
  url: SITE_URL,
  description: DESCRIPTION,
  applicationCategory: "ProductivityApplication",
  inLanguage: "pt-BR",
  author: { "@type": "Person", name: AUTHOR_NAME },
});

export default function HomePage() {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON_LD }} />
      <Scene
        large
        title="Saiba em que pé está cada projeto"
        lead="O K-TEAM é um kanban pessoal para organizar estudo, vendas e trabalho. Cada tarefa vira um card e anda de coluna em coluna até ser publicada."
        action={<ButtonLink href={GITHUB_URL}>Código no GitHub</ButtonLink>}
      >
        <Print className={styles.print}>
          <DemoBoard />
        </Print>
      </Scene>
    </>
  );
}
