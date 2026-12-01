<h1 align="center">🗣️ Pronúncia</h1>

<p align="center">
  Digite uma palavra ou frase em <strong>inglês</strong> e veja como se fala, escrito com <strong>letras do português</strong>.<br>
  <code>water</code> → <strong>UÓ</strong>·rer
</p>

<p align="center">
  <img alt="React 18" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black">
  <img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white">
  <img alt="Vite 6" src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white">
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white">
  <img alt="Licença MIT" src="https://img.shields.io/badge/licen%C3%A7a-MIT-blue">
</p>

<p align="center">
  <img alt="Tela do app mostrando think about water com a grafia THÍNK â·BÁUT UÓ·rer, o IPA, a tradução e os sons que não existem em português" src="docs/screenshot.png" width="760">
</p>

Este repositório é o **frontend**. A API que calcula a pronúncia está em [Graler/pronuncia-backend](https://github.com/Graler/pronuncia-backend).

## O que você vê

- **A pronúncia em português**, com a **sílaba forte em destaque** e sublinhada.
- **O IPA** logo abaixo de cada palavra.
- **A tradução** da palavra ou da frase.
- **Uma legenda dos sons que não existem em português** (`th`, `dh`, `h` aspirado e o `r` americano), com uma dica de como posicionar a língua.
- **O botão Ouvir**, que toca o mp3 americano do dicionário e, quando não há, a voz en-US do navegador.
- **Entenda**: os sentidos do texto, com exemplos e dicas de uso.
- **Tire suas dúvidas**: um chat sobre o texto buscado.

Entenda e o chat dependem da IA ligada no backend. Sem ela, o resto funciona normalmente e a tela avisa que a explicação está indisponível.

> O front só **exibe**. Grafia, tônica e IPA vêm prontas do backend; nada é recalculado aqui.

## Rodando

Os dois projetos ficam lado a lado, e o backend precisa estar de pé antes da tela. Precisa de **Node 22 ou superior**.

```bash
# 1. backend (porta 3333)
git clone https://github.com/Graler/pronuncia-backend.git
cd pronuncia-backend
cp .env.example .env
npm install
npm run dev
```

```bash
# 2. frontend, em outro terminal (porta 5173)
git clone https://github.com/Graler/pronuncia-frontend.git
cd pronuncia-frontend
cp .env.example .env   # VITE_API_URL=http://localhost:3333
npm install
npm run dev
```

Abra <http://localhost:5173>. Para ligar a explicação e o chat, escolha o login do Claude no `.env` do backend (veja o [README dele](https://github.com/Graler/pronuncia-backend#ligando-a-ia-tradução-melhor-explicação-e-tira-dúvidas)).

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento |
| `npm run test:run` | roda os testes (vitest + Testing Library) |
| `npm run lint` | checagem de tipos |
| `npm run build` | tipos + build de produção em `dist/` |
| `npm run preview` | serve o build de produção localmente |

## Arquitetura

Hexagonal também no front: a interface não conhece `fetch`, `Audio` nem `speechSynthesis`.

| Camada | O que tem |
|---|---|
| `src/domain` | Tipos do contrato da API (`Pronunciation`, `Explanation`, `ChatMessage`) e `LookupError`. |
| `src/application` | Casos de uso `LookupPronunciation`, `PlayPronunciation`, `ExplainText` e `AskTutor`, e as portas `PronunciationGateway`, `AudioPlayer`, `ExplanationGateway` e `TutorGateway`. |
| `src/infrastructure` | Gateways HTTP, `HtmlAudioPlayer` (mp3), `SpeechSynthesisPlayer` (voz do navegador) e `FallbackAudioPlayer` (mp3 → voz). |
| `src/presentation` | React: `App` recebe as dependências por props e não instancia nada. |
| `src/main` | `composition-root.ts` é o único lugar que instancia infraestrutura. |

Os testes não acessam a rede nem tocam áudio: `fetch`, `Audio` e `speechSynthesis` entram por injeção, com fakes em `tests/support`.

## Licença

[MIT](LICENSE)
