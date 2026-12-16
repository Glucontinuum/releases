# Glucontinuum

Ecossistema multiplataforma para acompanhar dados de glicose, tendências e tratamentos, com ferramentas para celular, relógio e web.

[![Quality](https://github.com/Glucontinuum/releases/actions/workflows/quality.yml/badge.svg?branch=main)](https://github.com/Glucontinuum/releases/actions/workflows/quality.yml)

**[Site oficial](https://glucontinuum.github.io/releases/)** · **[Baixar a release mais recente](https://glucontinuum.github.io/releases/?download=latest)** · **[Ver todas as releases](https://github.com/Glucontinuum/releases/releases)**

## Prévia do Android nativo

<p>
  <a href="https://glucontinuum.github.io/releases/"><img src="https://raw.githubusercontent.com/Glucontinuum/releases/screenshots/latest/home-light.png" alt="Home do Glucontinuum nativo no modo claro" width="160"></a>
  <a href="https://glucontinuum.github.io/releases/"><img src="https://raw.githubusercontent.com/Glucontinuum/releases/screenshots/latest/home-dark.png" alt="Home do Glucontinuum nativo no modo escuro" width="160"></a>
</p>

Capturas validadas com dados fictícios. A prévia do site alterna entre as telas do
catálogo publicado, com setas, atalhos, seletor de telas e pausa, acompanhando o tema claro/escuro.

O botão e o link direto de download usam o APK de produção da versão estável mais recente do Glucon com o padrão `glucon-vX.Y.Z`. Sem uma versão elegível, o site direciona para o histórico. A lista mostra as três publicações mais recentes, com notas e APKs expansíveis. Pré-lançamentos podem aparecer no histórico.

A seção [Glucon Watch](https://glucontinuum.github.io/releases/#watch-faces) apresenta o miniapp para Zepp OS e os mostradores Glucon Simple e Glucontinuum B para o Amazfit Bip 6. As imagens são prévias. O site ainda não oferece instalação para o relógio.

## Produtos

| Produto | Plataforma e finalidade | Código e estado |
| --- | --- | --- |
| **Glucontinuum Native** | Aplicativo Android nativo para monitoramento, alertas, tratamentos e relatórios. | [Repositório](https://github.com/Glucontinuum/glucontinuum) · Em desenvolvimento beta. |
| **Glucontinuum Legacy** | Aplicativo React com PWA e versão Android baseada em Capacitor; segue recebendo manutenção durante a migração nativa. | [Repositório](https://github.com/Glucontinuum/glucontinuum-legacy) |
| **Glucontinuum Watch** | Miniapp Zepp OS e watch face para integração com o Amazfit Bip 6. | [Repositório](https://github.com/Glucontinuum/glucontinuum-watch) · Publicação condicionada à aprovação do relatório de soak do relógio. |
| **Site e releases** | Página pública do projeto, com apresentação e downloads das versões publicadas. | [Este repositório](https://github.com/Glucontinuum/releases) |

O [Design System](https://github.com/Glucontinuum/glucontinuum-design-system) compartilha tokens, componentes e assets entre os produtos.

## Esteira de qualidade e publicação

O badge **Quality** no topo mostra o resultado mais recente do workflow deste repositório. A esteira instala as dependências e o Chromium e executa `npm run check` — validação do Design System, testes da prévia e do carrossel em navegador, lint e build — em alterações de código e pull requests. Em pushes na `main`, publica o mesmo `dist/` aprovado no GitHub Pages. Também permite execução manual na `main` para republicar. Pull requests, tags e outras branches executam somente a validação.

O setup do repositório deve usar **Settings → Pages → Build and deployment → Source: GitHub Actions**. A configuração e os critérios para confirmar uma publicação ficam em [`docs/site-deployment.md`](docs/site-deployment.md).

[Ver execuções e detalhes da esteira](https://github.com/Glucontinuum/releases/actions/workflows/quality.yml)

## Desenvolvimento do site

Requer Node.js 20 ou superior.

```bash
npm ci
npm run dev
```

Para validar e gerar o build de produção:

```bash
npx playwright install --with-deps chromium
npm run check
```

O site é feito com React, TypeScript e Vite e publicado no GitHub Pages.

A prévia usa imagens e um manifest público na branch `screenshots`; não cria releases de imagens e não exige novo deploy do site a cada captura. Consulte [`docs/native-preview.md`](docs/native-preview.md).
