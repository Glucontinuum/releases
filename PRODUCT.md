# Glucontinuum no GitHub Pages

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

A prioridade é quem acessa o site pelo celular pela primeira vez para conhecer o Glucontinuum e baixar o APK para Android.

## Product Purpose

Apresentar o acompanhamento de glicose, tendências, alertas e registros no ecossistema Glucontinuum. A pessoa deve conseguir identificar qual aplicativo vai instalar e encontrar o download correspondente.

## Capabilities and Constraints

- O site público fica em https://glucontinuum.github.io/releases/. Os dados das versões vêm do repositório público Glucontinuum/releases.
- O download principal e o atalho `?download=latest` usam a versão de produção mais recente do Glucon elegível segundo `src/services/github.ts`. Pré-lançamentos e pacotes fora do padrão de produção não atendem a esse critério. O seletor não verifica assinaturas.
- O histórico permite consultar outras versões e suas notas no GitHub. As capturas do Android nativo acompanham a publicação do site e podem mostrar uma versão diferente da disponível para download.
- Glucon Watch é o miniapp para Zepp OS que recebe as leituras do Android. O modelo documentado é o Amazfit Bip 6. Glucon Simple e Glucontinuum B são mostradores separados. O site oferece prévias dos mostradores e ainda não distribui pacotes para o relógio.

## Brand Commitments

Preservar a marca Glucontinuum e os recursos do Design System compartilhado, conforme `docs/design-system.md`. Manter português brasileiro e inglês, temas claro e escuro.

## Evidence on Hand

- `public/favicon.svg` contém a marca oficial.
- O diretório `src/assets/demo/` contém capturas validadas do Native com dados fictícios em ambos os temas. O contrato está em `docs/native-preview.md`.
- `public/watch-faces/catalog.json` relaciona as prévias e os modelos de relógio.

## Accessibility & Inclusion

A demonstração responde a toque, clique e teclado. A tela só muda por ação do visitante e a descrição acompanha cada tela.
