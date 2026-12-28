# HANDOFF: landing animada do K-TEAM no New-Kanban

Atualizado em 2026-12-28. Para quem vai adaptar ou revisar a landing no New-Kanban. Trata principalmente do formato hero das páginas e das animações.

- **Origem (referência de movimento):** `C:\Users\yuric\OneDrive\Área de Trabalho\Teste Animação LP`
- **Destino:** `C:\Users\yuric\New-Kanban`
- **Stack:** Next.js 16.5.3 (App Router), React 19.3, JavaScript, CSS Modules. Nenhuma dependência nova.
- Os textos vêm de `Design-LandingPage/handoff landing.md`. Em formato e movimento, vale este documento.

## 1. Ponto de partida

As cinco páginas já existem e estão completas. Não recrie os arquivos: use este documento para conferir, ajustar ou explicar o que está lá.

Desde 2026-12-28, **os prints deram lugar a réplicas do K-TEAM em HTML**, que se movem e, em duas páginas, respondem ao toque. Neste documento, "print" é a moldura que viaja entre as páginas, com a réplica dentro.

## 2. Rotas

| Menu | Rota | Título (`h1`) |
|---|---|---|
| logotipo | `/` | Saiba em que pé está cada projeto |
| O card | `/conheca/card` | Tudo sobre a tarefa fica no card |
| Quadros | `/conheca/quadros` | Um quadro para cada projeto |
| No celular | `/conheca/celular` | No celular, deslize entre as colunas |
| Detalhes | `/conheca/detalhes` | Feito para não atrapalhar |

- **Mantenha o prefixo `/conheca`.** `/quadros` já é a tela de quadros do app; sem o prefixo, as duas rotas entram em conflito.
- A ordem do menu, em `src/lib/landing/links.js`, também define a ordem da rolagem.
- O `src/proxy.js` deixa `conheca/` fora da checagem de sessão. **Tudo nesse caminho é público: nunca coloque ali uma tela do app.**
- Só `/` aparece no Google. As outras herdam o `noindex` do layout raiz. Não mexa em `next.config.mjs` nem no sitemap.

## 3. Formato hero

Toda página é um hero: uma mensagem centralizada e um print como protagonista. Não há seções empilhadas.

```text
┌──────────────────────────────────────────┐
│ K-TEAM     menu centralizado       Abrir │  topo fixo: 64px (112px no celular)
├──────────────────────────────────────────┤
│              Título (h1)                 │
│         Texto de apoio, até 36em         │
│           [Código no GitHub]             │  botão só na home
│   ┌──────────────────────────────────┐   │
│   │              print               │   │  ocupa a altura que sobra
│   └──────────────────────────────────┘   │
├──────────────────────────────────────────┤
│                 rodapé                   │
└──────────────────────────────────────────┘
```

**Estrutura**, em `src/app/(site)/layout.module.css`:

- `.page`: grid com linhas `auto 1fr auto` e `min-height: 100svh`. Em 1280 x 800 e 768 x 1024, a página inteira cabe sem rolar.
- `.main`: coluna flex centralizada, `gap: 16px`, no máximo 1200px. Espaço vertical de 32px; a partir de 1024px, 48px em cima e 32px embaixo.

**Texto**, em `Scene.module.css`:

| Elemento | Tamanho | Detalhes |
|---|---|---|
| `h1` da home | `--lp-display`, 38 a 64px | entrelinha 1.08, espaçamento -0.025em |
| `h1` das outras | `--lp-title`, 28 a 40px | entrelinha 1.18, espaçamento -0.015em |
| Apoio | `--lp-lead`, 17 a 20px | cor `--text-muted`, entrelinha 1.6 |

**Réplica em cada página:**

| Página | Componente | Celular | 768px | 1024px |
|---|---|---|---|---|
| Home | `DemoBoard` | largura toda, proporção 4:5 | altura que sobra, de 320 a 700px, cortado embaixo | igual |
| O card | `OpenCard` | altura `clamp(220px, 100svh - 480px, 420px)`, só a parte do passo | passos em 3 colunas, card embaixo | passos com 304px à esquerda, card de até 752px à direita |
| Quadros | `DemoBoards` | proporção 4:5 | até 960px, altura de 372px | igual |
| No celular | `DemoPhone` | um aparelho de até 300px, para usar com o dedo | 3 aparelhos; o do meio funciona e os lados, com 84%, ilustram | igual |
| Detalhes | `DetailsDemo` | demonstração presa no topo e lista embaixo | lista em 2 colunas, demonstração de até 560px embaixo | lista à esquerda, demonstração de 480px à direita |

Moldura: raio de 20px e `--shadow-print`. O que passa da altura é cortado embaixo.

## 4. Roteiro de movimento

O protagonista é o **print**, que viaja de uma página para a outra. O texto acompanha. Topo e rodapé ficam parados e clicáveis.

| Ação | Gatilho | O que acontece | Início | Duração | Curva | Celular | Movimento reduzido |
|---|---|---|---|---|---|---|---|
| Abertura | primeira página carregada | print sobe 56px e cresce de 0.96 para 1, sem opacidade | 0 | 700ms | entrada | 24px, 0.98, 500ms | parado |
| Viagem do print | menu ou rolagem | a moldura muda de lugar e de tamanho | 0 | 700ms | cena | 500ms | não viaja, só esmaece em 200ms |
| Troca da imagem | durante a viagem | a imagem nova cobre a antiga, que fica opaca embaixo | 280ms | 140ms | linear | 200ms, por 100ms | esmaece em 200ms |
| Texto sai | troca de página | sobe 8px e some | 0 | 200ms | saída | igual | esmaece em 200ms |
| Texto entra | troca de página | sobe 16px e aparece, um item de cada vez | 300ms, mais 80ms por item | 300ms | entrada | 10px, a partir de 220ms | esmaece em 200ms |
| Aparelhos laterais | chegar em "No celular" | saem de trás do aparelho do meio | 450ms | 400ms | entrada | não aparecem | parados |
| Voo do card (home) | 40% do quadro na tela, viagem encerrada | o checklist vai a 5/5 e o card voa de "Em Produção" para "Publicado", onde vira "Concluído" | 700ms | 900ms | cena | anda uma coluna e o quadro acompanha | já em "Publicado" |
| Troca de passo | rolagem ou clique em "O card" | só a parte da esquerda muda: vem de baixo ao avançar, de cima ao voltar | 0 | 250ms | entrada | igual | troca imediata |
| Passo 1, 2 e 3 | passo aberto | o título é escrito; os itens são marcados, um a cada 250ms; os prints e o comentário entram | 0 (700ms ao chegar na página) | cerca de 800ms | entrada | igual | estado final |
| Filtro de Quadros | clique | os quadros vão para o lugar novo e os que voltam aparecem | 0 | 400ms | passa um pouco e volta | igual | troca imediata |
| Demonstração do aparelho | "No celular" na tela | desliza uma coluna, volta, abre e fecha o card; para quando a pessoa mexe | 700ms | 4,4s no total | do navegador | não há: a pessoa desliza | não há |
| Painel do card | toque em um card | sobe em 500ms e desce em 300ms | 0 | 500ms | entrada | igual | imediato |
| Detalhes | mouse, foco ou toque em um item | a cena do item toca uma vez; tocar de novo repete | 0 (700ms na primeira) | até 2s | entrada | só toque | estado final |

**Curvas**, em `src/styles/site.css`:

```css
--ease-enter: cubic-bezier(0.22, 1, 0.36, 1); /* entrada */
--ease-exit: cubic-bezier(0.4, 0, 1, 1); /* saída */
--ease-scene: cubic-bezier(0.76, 0, 0.24, 1); /* cena */
```

Ajuste tempos só pelos tokens desse arquivo. Se `--duration-scene` mudar, ajuste também o `COOLDOWN` do `ScrollNavigator`, que precisa ser maior que a viagem.

**Maior risco:** a fluidez da viagem em celular intermediário. Ela ainda não foi medida em aparelho real.

## 5. Como a animação funciona

A viagem usa o `<ViewTransition>` do React com a API de View Transitions do navegador. Não exige biblioteca nem opção no `next.config.mjs`.

**O print** tem o mesmo `name` em todas as páginas. É isso que faz o navegador ligar um ao outro:

```jsx
<ViewTransition name="print" share="print" default="none">
  <div className={styles.print}>{children}</div>
</ViewTransition>
```

**Os textos** têm só entrada e saída:

```jsx
<ViewTransition enter="text-1" exit="text-out" default="none">
  <h1>{title}</h1>
</ViewTransition>
```

As classes `print`, `text-1`, `text-2`, `text-3`, `text-out` e `phones-out` são animadas em `src/styles/site.css`.

**Antes de toda troca de página por código, chame `startScene()`**, de `src/lib/landing/scene.js`. Ela encerra uma viagem em andamento e registra a direção. Nos links, use o `SceneLink`, que já faz isso.

### Regras que não podem ser quebradas

1. **`Scene` devolve um fragmento, sem `<div>` em volta.** O React só anima entrada e saída se não houver HTML entre o `<ViewTransition>` e a raiz da página. Quem alinha é o `<main>`. O par com `name`, do print, funciona em qualquer nível.
2. **Um só `name="print"` por página.** Em "O card", os três passos ficam dentro da mesma moldura.
3. **O recorte sob o topo usa `100vw` e `100vh`.** O React encolhe `::view-transition` para 0 x 0, e com `inset()` a transição some.
4. **A imagem antiga não esmaece.** Com as duas meio transparentes por muito tempo, os textos dos prints se embaralham.
5. **As classes se repetem no bloco de movimento reduzido.** Um seletor `(*)` perde para elas.
6. **Cena que começa sozinha usa o `useSceneStart`**: ele espera a réplica aparecer na tela e a viagem acabar.
7. **Toda animação em CSS termina no estado normal do elemento.** Assim, com movimento reduzido, basta desligá-la. O atraso precisa sair junto: a regra de `globals.css` só encurta a duração.
8. **Réplica sem ação é `role="img"`, com descrição e sem botões.** A que funciona (Quadros e o aparelho do meio) tem botões de verdade.

**Limitação aceita:** os botões Voltar e Avançar do navegador trocam sem animação.

## 6. Rolagem entre páginas

Fica em `ScrollNavigator.js`. Rolar além do fim abre a próxima página; além do topo, a anterior.

- Só vale o gesto que **começou na borda**. Quem está lendo até o fim não troca sem querer.
- Cada gesto troca no máximo uma página ou um passo. O embalo do touchpad conta como o mesmo gesto.
- Os eventos são `passive`: a rolagem normal nunca é travada.
- São ignorados o zoom (Ctrl + roda), a rolagem lateral e a pinça.

| Constante | Valor | Para quê |
|---|---|---|
| `GESTURE_GAP` | 200ms | tempo sem evento que encerra um gesto |
| `COOLDOWN` | 900ms | espera depois de trocar de página |
| `STEP_COOLDOWN` | 500ms | espera depois de trocar de passo |
| `WHEEL_DISTANCE` | 60px | distância mínima da roda |
| `SWIPE_DISTANCE` | 70px | distância mínima do dedo |

**Passos de "O card":** cada gesto anda um passo e, depois do terceiro, abre Quadros. Quem volta de Quadros rolando chega no passo 3; pelo menu, no passo 1. A rolagem não conhece a página: ela pergunta se há mais um passo por `src/lib/landing/stepRequest.js` e só troca de página quando a resposta é não.

## 7. Arquivos

| No New-Kanban | Papel |
|---|---|
| `src/app/(site)/layout.js` | topo, `<main>`, rodapé e rolagem |
| `src/app/(site)/page.js` | home, com metadados e JSON-LD |
| `src/app/(site)/conheca/*/page.js` | as outras quatro páginas |
| `src/components/site/Scene/` | título, apoio e botão |
| `src/components/site/Print/` | a moldura que viaja |
| `src/components/site/DemoBoard/` | quadro da home, card e dados fictícios |
| `src/components/site/OpenCard/` | card aberto, com as três partes |
| `src/components/site/DemoBoards/` | lista de quadros com filtro |
| `src/components/site/DemoPhone/` | aparelho com colunas e painel |
| `src/components/site/DetailsDemo/` | as quatro demonstrações |
| `src/hooks/useSceneStart.js` | quando uma cena pode começar |
| `src/components/site/CardSteps/` | os 3 passos |
| `src/components/site/ScrollNavigator/` | troca por rolagem e toque |
| `src/components/site/SceneLink/` | link com a viagem do print |
| `src/lib/landing/` | links, direção da viagem, pedido de passo e reorganização animada (`flip.js`) |
| `src/styles/site.css` | tokens da landing e tempos da animação |

- `src/lib/steps.js` **é da esteira do app**, não da landing. Não confunda com `stepRequest.js`.
- `globals.css`, `tokens.css`, `Brand`, `ButtonLink` e `Button` são do app. A landing só os reutiliza.
- O botão "Abrir" vai para `/login` com `prefetch={false}`, para não consultar a sessão antes do clique.

## 8. Cuidados e pendências

- **O banco ligado ao projeto é o de produção.** Teste a landing sem entrar no app.
- **Prévia da Vercel:** o build da branch falhou por falta de `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Causa provável, a confirmar no painel: as duas estão marcadas só para Production. Marque também Preview e refaça o build. Não é erro da landing.
- **Prints sem uso:** `public/landing/`, `src/lib/landing/prints.js` e `PrintPreloader` não são mais usados. Falta o ok do dono para apagar; há cópia das imagens em `Design-LandingPage/landing/`.
- **PDF da documentação v3**, no vault: ainda sem `/conheca/` em RNF04. Os dois `.md` já têm.
- Commit e push só com autorização do dono, um pedido para cada.

## 9. Pronto quando

Já conferido no Chrome sem janela:

- [x] Nada rola para o lado em 360, 768 e 1280px, e o menu cabe em uma linha
- [x] Roda, toque, embalo do touchpad, cliques seguidos e tecla Enter funcionam nos passos
- [x] Com movimento reduzido, a troca de passo é imediata
- [x] Sem login, `/quadros` e `/arquivo` continuam indo para a tela de entrada
- [x] 683 testes, lint e build passam
- [x] O site inteiro pode ser percorrido só pelo teclado, com contorno de foco em tudo
- [x] Com movimento reduzido, as cinco páginas mostram o resultado final, sem animação

Falta conferir:

- [ ] O print viaja sem engasgar em um celular e em um computador comuns
- [ ] Em um touchpad de verdade, cada gesto anda só um passo
- [ ] No iPhone, puxar a página do topo volta para a anterior sem recarregar
- [ ] Safari e Firefox: onde a animação não existir, a página troca normalmente
- [x] Lighthouse em 2026-12-28, em servidor local: 100 em desempenho, acessibilidade e boas práticas (5 páginas no Mobile; home e "No celular" no Desktop). SEO 100 na home; 66 nas outras, só pelo `noindex`, que é proposital

```
npm test
npm run lint
npm run build
npm start -- -p 3001
```

Avalie a animação com `npm start`, não com `npm run dev`. No Windows, entre na pasta com `C:` maiúsculo; com `c:` minúsculo, o Vitest falha com "failed to find the current suite".
