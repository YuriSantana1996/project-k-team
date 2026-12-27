# HANDOFF: tela de login do K-TEAM (desktop e mobile)

Trata **só** da tela `/login`. Stack: Next.js (App Router), React, JavaScript e CSS Modules. Visual: design system Turno, o mesmo do app.

> **Para quem vai implementar:** isto é uma troca de visual. Mantenha a autenticação que já existe (chamada, sessão, bloqueio, redirecionamento). Reutilize os tokens (`tokens.css`) e os componentes atuais (`TextField`, `PasswordField`, `Checkbox`, `Button`, `Alert`). Não duplique valores nem instale biblioteca. Se algo conflitar com o código, pergunte antes. Nos pontos em que o handoff geral descreve o login antigo, vale este arquivo.

Referência visual: canvas "K-TEAM", página "2. Telas" (`Login-1280`, `Login-360`, `Login-360-card`) e página "3. Estados". CSS de referência: `login.css`.

**Arquivo da foto:** `login-foto.webp`, 1856 × 2304 px. Coloque em `public/login/login-foto.webp`.

## 1. Desktop (a partir de 1024px)

- Tela dividida ao meio: foto à esquerda, formulário à direita.
- A foto ocupa a altura toda da janela e fica parada se o formulário rolar.
- Formulário com no máximo 400px, centralizado na metade direita, fundo `--surface`.
- Título: 34px. Sem cantos arredondados.

## 2. Mobile (até 767px)

- A foto fica no topo, com 42% da altura da tela (mínimo de 256px).
- O formulário vem em um card com cantos de cima de 28px, que começa 28px por cima da foto.
- **Ao rolar, a foto fica parada e o card sobe por cima dela até cobrir a tela.** É só CSS: `position: sticky` na foto e `z-index` no card. Não use JavaScript para isso.
- O card tem no mínimo a altura da tela, para conseguir cobrir a foto inteira.
- Em 360 × 800, e-mail, senha e "Entrar" aparecem sem rolar.
- Título: 28px.

**Tablet (768 a 1023px):** igual ao mobile, com a foto em 54% da altura e o formulário centralizado com 400px.

## 3. Conteúdo, nesta ordem

1. Símbolo K (40px) e "K-TEAM", com link para `/`
2. Título: "Saiba em que pé está seu **projeto**"
3. Aviso de erro, só quando houver
4. E-mail (exemplo no campo: "Ex: ana@exemplo.com")
5. Senha (exemplo: "Digite sua senha"), com o botão "Mostrar" ou "Ocultar"
6. "Lembrar de mim" à esquerda e "Esqueci minha senha" à direita
7. Botão "Entrar", na largura toda

## 4. Página

```jsx
// src/app/login/page.js
import Image from "next/image";
import Link from "next/link";
import { LoginForm } from "@/components/login/LoginForm/LoginForm";
import { TypedWord } from "@/components/login/TypedWord/TypedWord";
import styles from "./page.module.css";

export const metadata = { title: "Entrar no K-TEAM", robots: { index: false } };

export default function LoginPage() {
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
            <Image src="/icon.svg" alt="" width={40} height={40} unoptimized />
            K-TEAM
          </Link>
          <h1 className={styles.title}>
            <span className={styles.srOnly}>Saiba em que pé está seu projeto</span>
            <span aria-hidden="true">Saiba em que pé</span>
            <span aria-hidden="true">está seu <TypedWord /></span>
          </h1>
          <LoginForm />
        </div>
      </main>
    </div>
  );
}
```

O símbolo é o `icon.svg` do favicon. Copie-o para `public/icon.svg`, se ainda não estiver lá, ou use o componente do símbolo que o projeto já tiver.

```css
/* src/app/login/page.module.css */
.page { position: relative; background: var(--surface); }

.photo {
  position: sticky; top: 0;
  height: 42svh; min-height: 256px;
  overflow: hidden;
  background: var(--primary-soft); /* aparece enquanto a foto carrega */
}
.photo img { object-fit: cover; object-position: 50% 20%; }

.card {
  position: relative; z-index: 1;
  min-height: 100svh;
  margin-top: -28px;
  padding: var(--space-6) var(--space-5) var(--space-5);
  border-radius: 28px 28px 0 0;
  background: var(--surface);
}
.box {
  display: flex; flex-direction: column; gap: var(--space-5);
  width: 100%; max-width: 400px; margin-inline: auto;
}
.logo {
  align-self: flex-start;
  display: inline-flex; align-items: center; gap: var(--space-3);
  min-height: 48px;
  color: var(--text); font-size: 1.125rem; font-weight: 700; text-decoration: none;
  border-radius: var(--radius-sm);
}
.logo:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
.title { margin: 0; font-size: 1.75rem; line-height: 1.25; font-weight: 700; letter-spacing: -0.015em; }
.title > span { display: block; }
.title > .srOnly {
  position: absolute; width: 1px; height: 1px;
  overflow: hidden; clip-path: inset(50%); white-space: nowrap;
}

@media (min-width: 768px) and (max-width: 1023.98px) {
  .photo { height: 54svh; }
  .photo img { object-position: 50% 38%; }
}
@media (min-width: 1024px) {
  .page { display: grid; grid-template-columns: 1fr 1fr; }
  .photo { height: 100svh; }
  .photo img { object-position: 50% 50%; }
  .card {
    display: flex; flex-direction: column; justify-content: center;
    margin: 0; padding: var(--space-7) var(--space-6); border-radius: 0;
  }
  .box { gap: var(--space-6); }
  .logo { min-height: 44px; }
  .title { font-size: 2.125rem; }
}
```

- `svh` é a altura da tela com a barra do navegador aberta. Com `vh`, o botão poderia ficar escondido no celular.
- `position: sticky` deixa de funcionar se algum elemento acima tiver `overflow: hidden` ou `auto`. Confira o layout raiz.
- `object-position` escolhe a parte da foto que aparece. Os valores mantêm os rostos e os celulares visíveis.

## 5. Palavra animada

Digita *estudo*, *trabalho* e para em *projeto*. Roda uma vez, em menos de 5 segundos.

```jsx
// src/components/login/TypedWord/TypedWord.js
"use client";
import { useEffect, useState } from "react";
import styles from "./TypedWord.module.css";

const WORDS = ["estudo", "trabalho", "projeto"];
const LAST = WORDS[WORDS.length - 1];

export function TypedWord() {
  const [word, setWord] = useState(LAST);
  const [typing, setTyping] = useState(false);

  useEffect(() => {
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (calm.matches) return;

    let timer;
    let index = 0;
    let length = 0;
    let erasing = false;

    function finish() {
      clearTimeout(timer);
      setWord(LAST);
      setTyping(false);
    }

    function tick() {
      const full = WORDS[index];
      length += erasing ? -1 : 1;
      setWord(full.slice(0, length));
      setTyping(true);

      if (!erasing && length === full.length) {
        if (index === WORDS.length - 1) {
          timer = setTimeout(finish, 600);
          return;
        }
        erasing = true;
        timer = setTimeout(tick, 800);
        return;
      }
      if (erasing && length === 0) {
        erasing = false;
        index += 1;
      }
      timer = setTimeout(tick, erasing ? 30 : 60);
    }

    timer = setTimeout(tick, 300);
    calm.addEventListener("change", finish);
    return () => {
      clearTimeout(timer);
      calm.removeEventListener("change", finish);
    };
  }, []);

  return (
    <>
      <span className={styles.word}>{word}</span>
      {typing && <span className={styles.caret} />}
    </>
  );
}
```

```css
/* TypedWord.module.css */
.word { color: var(--primary); }
.caret {
  display: inline-block; width: 2px; height: 0.95em;
  margin-left: 2px; vertical-align: -0.12em;
  background: var(--primary);
}
```

## 6. Formulário

`LoginForm` reaproveita os campos e a lógica atuais. A novidade é a linha entre a senha e o botão:

```jsx
<div className={styles.row}>
  <Checkbox name="remember" label="Lembrar de mim" />
  <Link href="/recuperar-senha" className={styles.forgot}>Esqueci minha senha</Link>
</div>
```

```css
.form { display: flex; flex-direction: column; gap: var(--space-4); }
.row {
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between;
  gap: 0 var(--space-2); margin-top: calc(-1 * var(--space-2));
  font-size: var(--font-size-small);
}
.forgot {
  display: inline-flex; align-items: center; min-height: 48px;
  color: var(--on-primary-soft); font-weight: 600; text-decoration: none;
  border-radius: var(--radius-sm);
}
.forgot:hover { text-decoration: underline; }
.forgot:focus-visible { outline: 2px solid var(--primary); outline-offset: 2px; }
@media (min-width: 1024px) { .forgot { min-height: 44px; } }
```

Atenção: o `Checkbox` do app risca o texto quando marcado, porque serve para checklist. Aqui o texto **não** pode ficar riscado.

### Duas decisões do dono, antes de construir

- **"Lembrar de mim".** Proposta: marcado, a sessão dura 30 dias; desmarcado, acaba ao fechar o navegador. Quem define a validade é o servidor, no cookie de sessão (`httpOnly`, `secure`, `sameSite`). Nunca guarde a senha no navegador.
- **"Esqueci minha senha".** As telas de recuperação ainda não foram desenhadas. Se `/recuperar-senha` não existir, **não publique o link**.

## 7. Estados

| Estado | O que muda | Referência |
|---|---|---|
| Padrão | campos vazios | `Login-1280`, `Login-360` |
| Card sobre a foto | mobile, depois de rolar | `Login-360-card` |
| Entrando | campos desabilitados; botão com spinner e "Entrando…" | `Carregando-login-360` |
| Campo vazio | "Preencha o e-mail e a senha." | mesmo aviso de erro |
| Login errado | "E-mail ou senha incorretos. Confira os dois e tente de novo." O e-mail fica, a senha é limpa | `Erro-login-1280`, `Erro-login-360` |
| Muitas tentativas | "Muitas tentativas seguidas. Aguarde 15 minutos e tente de novo." Campos e botão desabilitados | `Erro-tentativas-360` |

O aviso fica entre o título e o campo de e-mail. No mobile, quando ele surgir, leve o card até ele, para não ficar escondido:

```js
alertRef.current?.scrollIntoView({ block: "start" }); // com scroll-margin-top: 160px no aviso
passwordRef.current?.focus({ preventScroll: true });
```

Os 160px mantêm o logotipo e o título à vista. Não mude a regra de bloqueio nem diga qual dos dois campos está errado.

## 8. Acessibilidade

- Um só `h1`. O leitor de tela lê a frase pronta; a parte animada tem `aria-hidden`.
- Com "reduzir movimento" ligado, a palavra já aparece como "projeto", sem digitar.
- Todo campo tem `<label>` visível. O texto de exemplo não substitui o rótulo.
- `autoComplete="username"` no e-mail e `"current-password"` na senha, para o gerenciador de senhas funcionar.
- O botão de senha anuncia "Mostrar senha" ou "Ocultar senha".
- O aviso de erro usa `role="alert"`.
- Ordem do Tab: logotipo, e-mail, senha, Mostrar, Lembrar de mim, Esqueci minha senha, Entrar.
- Não use `autoFocus`: no celular, abriria o teclado por cima da foto.
- Alvos de toque com 48px no mobile e 44px no desktop.

## 9. Pastas

```text
public/login/login-foto.webp
src/app/login/
  page.js
  page.module.css
src/components/login/
  LoginForm/LoginForm.js          LoginForm.module.css
  TypedWord/TypedWord.js          TypedWord.module.css
```

## 10. Pronto quando

- [ ] 1280: foto e formulário dividem a tela ao meio, sem rolagem em uma janela de 1280 × 800
- [ ] 360: ao rolar, a foto fica parada e o card sobe até cobri-la
- [ ] 360 × 800: "Entrar" aparece sem rolar
- [ ] Rostos e celulares da foto visíveis em 360, 768 e 1280
- [ ] Com o teclado do celular aberto, o campo em uso continua visível
- [ ] A palavra digita uma vez e para em "projeto"
- [ ] Com "reduzir movimento", nada se mexe
- [ ] Erro, muitas tentativas e "Entrando…" aparecem como nas telas de estado
- [ ] Com zoom de 200% em 1280, entra o layout de mobile, sem cortar nada
- [ ] Entrar, sair e o bloqueio por tentativas funcionam como antes
