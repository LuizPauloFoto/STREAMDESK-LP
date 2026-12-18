# StreamDeck LP

Painel de atalhos estilo Stream Deck para Windows (Electron).

## Atualizações

O programa (1.30.0 em diante) procura versão nova aqui no GitHub, em dois lugares, e usa a mais nova:

1. A pasta `atualizacao/` do branch padrão: `versao.json` (versão, nome do arquivo e novidades) e o zip de atualização.
2. Os [Releases](https://github.com/LuizPauloFoto/STREAMDESK-LP/releases), com o arquivo `StreamDeck-LP-atualizacao.zip` e a versão na tag (ex.: `v1.30.0`).

O zip tem a pasta `app/` com `package.json` e `src/`. Não leva scripts nem .bat.

## Para mexer no código

    npm install
    npm start        (abre o programa)
    npm run dist     (gera os .exe na pasta dist)
