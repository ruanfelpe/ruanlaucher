# RUAN GAME HUB (fase 1)

## Gerar o instalador no seu PC
1. Instale Node.js LTS, Rust (rustup.rs) e as "Ferramentas de Build do Visual Studio" (opção C++).
2. Nesta pasta: `npm install` e depois `npm run tauri build`.
3. O instalador fica em `src-tauri\target\release\bundle\nsis\`.

## Sem instalar ferramentas
Envie a pasta (inclusive `.github`) para um repositório no GitHub, abra a aba Actions e baixe o artefato "instalador".

## Ainda não incluído
Catálogo, downloads, instalação e atualização de jogos, integração com Steam/Epic, notificações,
página de configurações, controle (gamepad).
