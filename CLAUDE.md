# Frontend de pronúncia

Tela (Vite + React + TypeScript) onde se digita uma palavra ou frase em inglês e se vê a pronúncia americana escrita com letras do português, o IPA, a tradução e a legenda dos sons especiais, com botão para ouvir, explicação e chat tira-dúvidas. Consome `GET /pronunciations`, `GET /explanations` e `POST /tutor/messages` do `../pronuncia-backend`; design em `../docs/superpowers/specs/2026-11-19-pronuncia-design.md` e `2026-11-30-tradutor-ia-design.md`.

## Comandos

- `npm run dev` — http://localhost:5173 (precisa do backend em `VITE_API_URL`, padrão http://localhost:3333)
- `npm run test:run` — testes (vitest + Testing Library, jsdom)
- `npm run lint` — checagem de tipos
- `npm run build` — tipos + build de produção

## Arquitetura

Hexagonal também no front:

- `src/domain` — tipos do contrato da API (`Pronunciation`, `Explanation`, `ChatMessage`), `LookupError` e as regras puras da correção da busca (`chooseCorrection`, `diffWords`, `isSearchable` em `correction.ts`).
- `src/application` — casos de uso `LookupPronunciation`, `PlayPronunciation`, `ExplainText` e `AskTutor`; portas `PronunciationGateway`, `AudioPlayer`, `ExplanationGateway` e `TutorGateway`.
- `src/infrastructure` — os gateways HTTP (fetch), `HtmlAudioPlayer` (mp3), `SpeechSynthesisPlayer` (voz en-US do navegador) e `FallbackAudioPlayer` (mp3 → voz).
- `src/presentation` — React: `App` recebe as dependências por props e não instancia nada.
- `src/main/composition-root.ts` — único lugar com `new` de infraestrutura.

## Convenções

- **Regras fonéticas são do backend.** O front só exibe; não recalcula grafia, tônica nem IPA.
- Código em inglês; textos de UI e descrições de teste em pt-BR.
- Nenhum teste acessa a rede nem toca áudio: `fetch`, `Audio` e `speechSynthesis` entram por injeção; os testes usam os fakes de `tests/support`.
- vite fica na versão 6 e vitest na 3: as versões seguintes exigem Node 22.12+, e o Node desta máquina é 22.2.
- Correção da busca: `CorrectionBanner` sugere e espera o clique, nunca troca sozinho. Qual correção vale (`chooseCorrection`): com a explicação pronta, a `correction` do Claude (inclusive `null`); enquanto carrega, se falhou ou se a IA está desligada, a `suggestion` do dicionário (vem em `Pronunciation` e no 404, via `LookupError.suggestion`). Correção que o servidor recusaria (`isSearchable`) não vira banner.
- O campo de busca é controlado pelo `App` (`text`), para a correção poder preenchê-lo.
