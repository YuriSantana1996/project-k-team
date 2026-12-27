import Image from "next/image";
import Link from "next/link";
import LoginForm from "@/components/auth/LoginForm/LoginForm";
import TypedWord from "@/components/auth/TypedWord/TypedWord";
import logo from "@/components/ui/Brand/logo.png";
import { safeNextPath } from "@/lib/redirect";
import styles from "./page.module.css";

export const metadata = { title: "Entrar · K-TEAM" };

// Quem já está logado nem chega aqui: o proxy.js manda para /quadros.
export default async function LoginPage({ searchParams }) {
  const { next } = await searchParams;

  return (
    <div className={styles.page}>
      <div className={styles.photo}>
        <Image
          src="/login/login-foto.webp"
          alt="Duas mulheres sorrindo em um café, cada uma segurando um celular com o símbolo K na tela"
          fill
          sizes="(min-width: 1024px) 50vw, 100vw"
          loading="eager"
          fetchPriority="high"
        />
      </div>

      <main className={styles.card}>
        <div className={styles.box}>
          <Link href="/" className={styles.logo} aria-label="K-TEAM, página inicial">
            <Image src={logo} alt="" width={40} height={40} unoptimized />
            K-TEAM
          </Link>

          {/* O leitor de tela lê a frase pronta, e não a palavra sendo digitada. */}
          <h1 className={styles.title}>
            <span className="visually-hidden">Saiba em que pé está seu projeto</span>
            <span aria-hidden="true">Saiba em que pé</span>
            <span aria-hidden="true">
              está seu <TypedWord />
            </span>
          </h1>

          <LoginForm next={safeNextPath(next)} />
        </div>
      </main>
    </div>
  );
}
