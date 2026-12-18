# StreamDeck LP

Painel de atalhos estilo Stream Deck para Windows (Electron).

## Atualizações

O programa (1.30.0 em diante) procura versão nova aqui no GitHub, em dois lugares, e usa a mais nova:

1. A pasta `atualizacao/` do branch padrão: `versao.json` (versão, nome do arquivo e novidades) e o zip de atualização.
2. Os [Releases](https://github.com/LuizPauloFoto/STREAMDESK-LP/releases), com o arquivo `StreamDeck-LP-atualizacao.zip` e a versão na tag (ex.: `v1.30.0`).

O zip tem a pasta `app/` com `package.json` e `src/`. Não leva scripts nem .bat.

## Instalador (Setup.exe)

O script NSIS está em `instalador/setup.nsi`. Instala sem pedir administrador em `%LOCALAPPDATA%\Programs\StreamDeck LP`, sem .bat nem PowerShell.
Com o programa montado em `dist/win-unpacked`, rode na raiz do projeto: `makensis -DVER=1.35.0 instalador/setup.nsi`
(o script acha `dist` e `build` a partir da pasta dele; no Linux use o makensis do cache do electron-builder).

O Setup.exe tem mais de 100 MB, que é o limite do GitHub para arquivos no repositório. Por isso ele não fica aqui: vai como anexo de um Release.

## Para mexer no código

    npm install
    npm start        (abre o programa)
    npm run dist     (gera os .exe na pasta dist)
