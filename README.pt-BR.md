# Leilões / Vue 3

[Read in English](./README.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Grátis](https://img.shields.io/badge/pre%C3%A7o-gr%C3%A1tis-brightgreen)

Uma casa de leilões com os dois lados, feita em Vue 3.5, TypeScript, Vite 6 e Tailwind CSS v4: o pregão onde se dá lance e a mesa onde o leiloeiro conduz. Quem compra encontra pregões com contagem regressiva, página do lote com galeria, laudo e caixa de lance que cobra o incremento mínimo, lance automático com teto, histórico ao vivo e a área "meus lances" separando ganhando, coberto e arrematado. O leiloeiro tem CRUD de pregões e lotes, preço de reserva que nunca vaza, cancelamento de lance, arremates com a comissão calculada e participantes habilitados. O preço atual é sempre o maior lance válido, não um campo gravado — então cancelar um lance recalcula tudo na hora. Cinco pregões, vinte e oito lotes e cento e quarenta lances vêm como dados de exemplo, persistidos em `localStorage`, sem backend nenhum.

Prévia ao vivo: https://template.dev.br/preview/auction-vue3/

## Telas incluídas

15 telas, cobrindo o site público e a área autenticada:

- Início: pregão em destaque com contagem regressiva, lotes encerrando hoje, categorias, como funciona e últimos arremates
- Pregões: todos por status — agendado, aberto, encerrado — com data, número de lotes e leiloeiro
- Pregão: descrição, edital, condições de pagamento e a grade de lotes com filtro e ordenação
- Lote: galeria, descrição, laudo, caixa de lance com incremento mínimo e cronômetro de segundo em segundo, histórico de lances e lotes parecidos
- Meus lances: os lotes em que você deu lance, separados em ganhando, coberto e arrematado
- Como funciona: os passos, as taxas e um FAQ em acordeão
- Login e Registro: telas de autenticação em layout próprio
- Visão geral: lotes abertos, lances hoje, valor em disputa, taxa de arremate, gráfico de lances por dia, lotes encerrando e lances recentes
- Pregões (gestão): CRUD com data de abertura e encerramento, comissão, status e edital
- Lotes: tabela com busca e filtros por pregão, categoria e status, mais lance inicial, incremento e reserva
- Editor do lote: quatro abas — dados, fotos, preço e lances, com cancelamento de lance
- Arremates: lotes vendidos com comprador, valor, comissão e situação do pagamento
- Participantes: quem está habilitado em cada pregão, com documento, limite e bloqueio
- Configurações: perfil, casa de leilões, regras padrão, tema e idioma
- Não encontrado: página 404

## Stack

- Vue 3.5 em SFC com `<script setup lang="ts">` e TypeScript 5.7
- Tailwind CSS v4 configurado em CSS (`@tailwindcss/vite`)
- Vite 6 com `vite-plugin-pwa` (PWA instalável, cache offline)
- Vue Router 4 com guard de navegação nas rotas da área logada
- Pinia 3 com `pinia-plugin-persistedstate`
- vue-i18n 11 (en, es, pt-BR)
- ApexCharts 5 via vue3-apexcharts
- Validação de formulário com VeeValidate 4 + Yup

## Requisitos

- Node.js 18 ou mais novo
- npm

## Como rodar

```bash
npm install
npm run dev
```

O Vite sobe um servidor de desenvolvimento com hot reload. A autenticação é simulada no store de auth (Pinia), então não há backend. Credenciais de demonstração:

- `leiloeiro@martelo.com` / `demo123`

Qualquer e-mail e senha não vazios entram; o par acima é a conta sugerida na tela de login e a dona dos dados de exemplo.

## Build de produção

```bash
npm run build
```

Roda o `vue-tsc` e escreve o bundle de produção em `dist/`. Para ver localmente: `npm run preview`.

## Estrutura do projeto

```
src/
├── components/{app,layout,au,ui}/
├── data/              types.ts, mock.ts, query.ts
├── i18n/locales/      en.json, es.json, pt-BR.json
├── router/
├── stores/            auth.ts, ui.ts, auction.ts, watch.ts (Pinia + persistedstate)
└── views/{public,app}/
```

## Tema e customização

O Tailwind CSS v4 é configurado em CSS, não em arquivo de configuração JavaScript. A folha de estilo importa o Tailwind, declara a variante dark e define os tokens dentro de `@theme`: a fonte Outfit, breakpoints extras e a rampa de cor da marca (`--color-brand-25` até `--color-brand-950`). Os tokens semânticos de superfície usam o prefixo `--tx-`. O dark mode é uma classe no elemento raiz, alternada em runtime e persistida. A cor e o ícone da categoria são dados, então acrescentar uma categoria é mudança de dado, não de template.

## Internacionalização

O template vem com três idiomas: inglês, espanhol e português do Brasil. O idioma do navegador é detectado no primeiro acesso e o seletor do cabeçalho guarda a escolha. Os plurais seguem as regras CLDR do idioma ativo, então as contagens saem certas nos três. Datas, moeda e durações são formatadas por idioma.

## O mesmo sistema em outras tecnologias

O mesmo sistema existe em cinco tecnologias, com as mesmas telas e a mesma identidade visual, e todas são gratuitas:

- React 19: https://github.com/danilo62x/auction-react
- Angular 19: https://github.com/danilo62x/auction-angular
- Laravel 11 + Blade: https://github.com/danilo62x/auction-laravel
- HTML estático: https://github.com/danilo62x/auction-html

O catálogo completo, de templates grátis e pagos, está em https://template.dev.br

## Apoie este projeto

Este template é gratuito e licenciado sob MIT. Se ele te poupou tempo, você pode apoiar o trabalho com uma doação em https://template.dev.br/doar?template=auction-vue3

## Licença

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
