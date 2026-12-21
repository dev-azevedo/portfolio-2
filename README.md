# Portfolio — Jhonatan Azevedo

Portfolio pessoal feito com [Astro](https://astro.build), com visual moderno em alta definição (4K), tema claro e escuro e alternância entre português e inglês. A escolha de tema fica salva no navegador.

Produção: <https://dev-azevedo.netlify.app>

## Começando

Requer Node 22 (veja `.nvmrc`).

```sh
npm install
npm run dev       # servidor de desenvolvimento em http://localhost:4321
npm run build     # astro check + build estático em dist/
npm run preview   # serve o build localmente
npm run check     # só a checagem de tipos
```

## Stack

| Área | Ferramenta |
| --- | --- |
| Framework | Astro 7, saída estática, TypeScript strict |
| Estilo | Tailwind CSS v4 (CSS-first) + CSS com escopo por componente |
| Fontes | `@fontsource`: Bricolage Grotesque, Instrument Sans e JetBrains Mono |
| Ícones | `@iconify-json/simple-icons` e `@iconify-json/lucide`, renderizados no build por `src/components/Icon.astro` |
| Imagens | `astro:assets` (gera AVIF/WebP e tamanhos responsivos) |
| SEO | `@astrojs/sitemap`, meta OG/Twitter, JSON-LD |
| Deploy | Netlify (`netlify.toml`) |

Não há framework de UI no cliente. O JavaScript são alguns scripts pequenos em `src/scripts/` e dentro das seções.

## Estrutura

```
src/
  assets/images/     retrato, logo e screenshots dos projetos (fontes para astro:assets)
  components/        Header, ModeSwitch, Toggles, ProjectCard, TechChip, Icon, ...
  data/              conteúdo: experience, projects, skills, socials, navigation, seo
  i18n/              textos da interface em pt-BR.ts e en.ts
  layouts/           Base (head, SEO, script pré-paint) e Page (monta as seções)
  pages/             index.astro (pt-BR), en/index.astro, 404.astro
  scripts/           app.ts (tema, idioma, reveal, scroll-spy, menu); bottom-nav.ts (barra inferior do mobile); glide.ts (rolagem suave dos links internos)
  sections/          Hero, Experience, Projects, Skills, About, Contact
  styles/global.css  tokens e primitivas compartilhadas
```

## Como o visual funciona

O `<html>` leva `data-mode="4k"` (fixo, em `Base.astro`) e `data-theme="light" | "dark"`.

- **Tokens:** `src/styles/global.css` define tokens semânticos (`--bg`, `--fg`, `--accent`, `--font-display`, `--radius`, `--ease`...) e cada tema os redefine. Os componentes só leem os tokens.
- **Sem flash:** um script inline em `Base.astro` aplica o tema salvo antes da primeira pintura.

## Editando o conteúdo

Todo o texto fica em arquivos tipados. Uma tradução faltando vira erro no `npm run build`.

| O quê | Onde |
| --- | --- |
| Cargos e experiência | `src/data/experience.ts` (o mais recente primeiro; o hero lê o cargo atual daqui) |
| Projetos e screenshots | `src/data/projects.ts` (a primeira imagem é a capa do card) |
| Habilidades | `src/data/skills.ts` |
| Redes e e-mail | `src/data/socials.ts` |
| Textos da interface | `src/i18n/pt-BR.ts` (fonte da verdade) e `src/i18n/en.ts` |
| Descrição para buscadores | `meta.description` nos arquivos de i18n |

Para adicionar um projeto, coloque as screenshots em `src/assets/images/` (16:9, cerca de 1200 px de largura), importe-as em `projects.ts` e adicione a entrada com `alt` nos dois idiomas. O Astro gera as versões otimizadas.

Os ícones usam ids do Iconify, como `simple-icons:python` ou `lucide:mail`. Procure nomes em <https://icon-sets.iconify.design>.

## Idiomas

O roteamento i18n do Astro serve pt-BR em `/` e inglês em `/en/`. O seletor PT/EN no topo navega entre as duas páginas.

## SEO

- `<title>`, description, canonical e `hreflang` (pt-BR, en, x-default) por idioma.
- Open Graph e Twitter Card completos, com `og:locale:alternate` e alt da imagem.
- JSON-LD (`src/data/seo.ts`): `WebSite`, `ProfilePage`, `Person` (cargo, empresa, formação, `knowsAbout`, `sameAs`) e um `SoftwareApplication` por projeto. Tudo vem dos mesmos arquivos de dados da página, então não diverge do conteúdo visível.
- `sitemap-index.xml` gerado no build, com os pares de idioma; `robots.txt` aponta para ele.
- `404.astro` com `noindex`.
- Um único `<h1>`, um `<h2>` por seção, imagens com `alt`, `width` e `height`.
- Performance: a foto em alta resolução usa `loading="lazy"`.

O domínio fica em `site` no `astro.config.mjs` e em `public/robots.txt`. Se mudar, altere os dois.

## Deploy

No Netlify, o `netlify.toml` já define build (`npm run build`), pasta publicada (`dist`), Node 22, cache imutável para `/_astro/*` e headers de segurança.

## Acessibilidade

- Skip link, foco visível nos dois modos e `aria-pressed` nos botões de modo e som.
- As abas de experiência seguem o padrão `tablist` e funcionam com as setas do teclado.
- O lightbox abre num `<dialog>` com setas e Esc.
- Animações, piscadas e flicker do CRT são desligados com `prefers-reduced-motion`.
- Sem JavaScript, todo o conteúdo continua visível: as abas mostram todos os cargos empilhados.
