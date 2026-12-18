/* StreamDeck LP - histórico de versões */
'use strict';
window.CHANGELOG = [
  { v: '1.38.3', d: '18/12/2026', items: [
    'Corrigido: ao adicionar ou salvar uma tecla, o painel sumia como se tivesse fechado. Agora ele só volta ao modo "não roubar o foco" quando você clica em outro programa.',
  ] },
  { v: '1.38.2', d: '18/12/2026', items: [
    'O ícone Chinela solado agora é preenchido, na cor que você escolher, em vez de só o contorno. Para trocar numa tecla que já usa o ícone, escolha de novo na Biblioteca.',
  ] },
  { v: '1.38.1', d: '18/12/2026', items: [
    'Corrigido: depois de salvar uma tecla (ou fechar qualquer janela de edição), o painel ia para trás das outras janelas e parecia que tinha fechado. Agora ele continua na frente.',
    'Na macro, o 📋 Lista do atalho tem o grupo "Teclas": Enter, Esc, Tab, Espaço, Delete, setas e outras. O Enter do teclado numérico também passou a ser aceito.',
  ] },
  { v: '1.38.0', d: '18/12/2026', items: [
    'Sequência de atalhos mais fácil: na tecla do tipo Macro, cada "+ Atalho" tem o botão 📋 Lista para escolher um atalho pronto do CorelDRAW, Photoshop, Word, Excel, navegador e outros, sem precisar apertar as teclas.',
    'Novo: "Tempo entre os passos" na macro. Se o programa não acompanhar a sequência, aumente esse tempo.',
  ] },
  { v: '1.37.2', d: '18/12/2026', items: [
    'Sem espaços vazios entre as teclas: os buracos que já existiam somem ao abrir o programa, e as teclas ficam sempre juntas, em ordem. Vale para todas as cenas e perfis.',
    'O quadrado + continua no fim de cada cena para criar uma tecla nova.',
  ] },
  { v: '1.37.1', d: '18/12/2026', items: [
    'O painel abre maximizado (tela cheia) ao iniciar. Para voltar a abrir no tamanho de antes, desmarque em ⚙ → Programa → "Abrir o painel maximizado".',
  ] },
  { v: '1.37.0', d: '18/12/2026', items: [
    'Controle de música na cena Windows: ⏮ Anterior, ⏯ Tocar / Pausar e ⏭ Próxima, logo depois das teclas de volume. Funcionam com Spotify, YouTube no navegador, Windows Media Player e outros. Também aparecem no celular.',
    'Para pôr em outra cena: crie uma tecla do tipo Mídia e escolha a ação.',
  ] },
  { v: '1.36.0', d: '18/12/2026', items: [
    'Apagar uma tecla não deixa mais buraco: as teclas seguintes andam uma casa para trás.',
    'No modo edição (✎), arrastar uma tecla para cima de outra coloca ela naquele lugar e as outras se afastam para abrir espaço (antes elas trocavam de lugar). Uma faixa colorida mostra onde ela vai entrar.',
    'Mover uma tecla para outra cena (arrastando até a aba) também fecha o buraco que ficou.',
  ] },
  { v: '1.35.1', d: '18/12/2026', items: [
    'Corrigido: ao ligar "Ver várias cenas" (▥) ou salvar uma mudança, o painel podia sumir para trás das outras janelas, como se tivesse fechado.',
    'Se uma parte do programa cair, isso fica anotado no arquivo erros.log, para achar a causa mais rápido.',
  ] },
  { v: '1.35.0', d: '18/12/2026', items: [
    'O número da versão no alto do painel fica vermelho quando tem atualização e verde quando você está na versão mais nova.',
    'Botão "Atualizar agora" na janela de novidades (clique no número da versão) e em ⚙ → Atualização. Sem atualização, a janela de novidades tem o botão "Procurar atualização".',
  ] },
  { v: '1.34.1', d: '18/12/2026', items: [
    'Novos desenhos dos ícones Chinela, Chinela alça e Chinela solado na Biblioteca de ícones, feitos a partir dos seus desenhos. Eles pegam a cor que você escolher.',
    'Teclas de atalho com "alça", "solado" ou "chinela" no nome ganham esses ícones sozinhas.',
  ] },
  { v: '1.34.0', d: '18/12/2026', items: [
    'Novo: botão "Logo de site…" no ícone da tecla. Digite o site da marca (ex.: mercadolivre.com.br, itau.com.br, canva.com) e o programa baixa o logo e coloca na tecla. Depois funciona sem internet.',
  ] },
  { v: '1.33.0', d: '18/12/2026', items: [
    'Biblioteca de ícones por segmento: Escritório, Gráfica e comunicação visual, Fotografia e vídeo, Vendas e loja, Financeiro, Calçados e moda, Indústria e produção, Comida e bebida, Saúde e beleza, Educação, Casa e serviços, Computador e internet, Música e áudio, Esportes e lazer, Redes sociais e Tempo e clima. Escolha o segmento no seletor ao lado da pesquisa.',
    'Os ícones dos segmentos têm nome em português, e a pesquisa aceita palavras em português, com ou sem acento (ex.: caminhão, dinheiro, impressora).',
    '78 marcas novas, como Threads, Messenger, Snapchat, Reddit, Kick, Google Agenda, Google Tradutor, Gemini, AutoCAD, SketchUp, LibreOffice, AnyDesk, TeamViewer, Visa, Mastercard, PagSeguro, Shopify, AliExpress, Deezer e Apple Music.',
  ] },
  { v: '1.32.0', d: '18/12/2026', items: [
    'Novos ícones na biblioteca: Chinela, Chinela alça e Chinela solado. Na tecla, clique em Ícone → Biblioteca e procure "chinela".',
  ] },
  { v: '1.31.1', d: '18/12/2026', items: [
    'Corrigido: na lista de programas instalados e nas teclas, os programas mostram o ícone de verdade (CorelDRAW, Photoshop, Office...) em vez da folha branca com seta.',
    'Corrigido: teclas do CorelDRAW, do Office e de outros programas instalados pelo Windows Installer agora abrem o programa certo.',
  ] },
  { v: '1.31.0', d: '18/12/2026', items: [
    'Novo: aviso na hora quando sai versão nova. O programa procura a cada 15 minutos (e quando o PC volta da suspensão) e mostra um aviso do Windows perto do relógio. Clique no aviso para atualizar.',
    'Enquanto não atualizar, aparece um botão verde ⬆ Atualizar na barra de cima, e o ícone perto do relógio ganha a opção "Instalar a versão nova".',
  ] },
  { v: '1.30.1', d: '18/12/2026', items: [
    'Configurações organizadas por categoria: Teclas, Cenas, Organizar janelas, Aparência e tema, Programa, Celular, Backup e Atualização. Clique na categoria à esquerda para ver só as opções dela.',
    'A janela de configurações abre na última categoria que você usou.',
  ] },
  { v: '1.30.0', d: '18/12/2026', items: [
    'Novo: atualização direto pela internet. O programa procura versão nova no GitHub ao abrir (e a cada 6 horas) e, se tiver, pergunta se pode baixar e instalar. Um clique em Sim e pronto.',
    'Também dá para procurar na hora em ⚙ → Atualização → Procurar atualização agora.',
  ] },
  { v: '1.29.1', d: '18/12/2026', items: [
    'Menos alarmes falsos de antivírus: o programa não usa mais comandos codificados do PowerShell, e o instalador ficou mais simples (não mexe mais no registro nem apaga atalhos antigos).',
    'Novo arquivo de atualização sem scripts (StreamDeck-LP-atualizacao.zip): instale em ⚙ → Atualização → Instalar atualização de um arquivo .zip.',
  ] },
  { v: '1.29.0', d: '17/12/2026', items: [
    'Novo: backup automático numa pasta que você escolher (pen drive, OneDrive, Google Drive, rede...). Em ⚙ → Backup → Escolher pasta. A cada mudança o programa salva StreamDeck-LP-config.json nessa pasta e guarda uma cópia por dia (as últimas 30).',
    'Para voltar um backup dessa pasta, use Importar configuração e escolha o arquivo.',
  ] },
  { v: '1.28.4', d: '17/12/2026', items: [
    'Corrigido: na 1.28.3 o ajudante do Windows não abria e os atalhos pediam para selecionar o programa. Voltou a funcionar, com o texto digitado exatamente como foi escrito.',
    'Se o StreamDeck LP não souber qual programa está em uso, o atalho vai para a janela que está na frente, em vez de pedir para clicar no programa.',
  ] },
  { v: '1.28.3', d: '17/12/2026', items: [
    'Corrigido: teclas de digitar texto agora digitam exatamente como você escreveu (MAIÚSCULAS, minúsculas, acentos e símbolos), mesmo com o Caps Lock ligado.',
  ] },
  { v: '1.28.2', d: '17/12/2026', items: [
    'Corrigido: a cena que você escolhe clicando na aba não volta mais sozinha para a cena Windows. Ela fica até você usar um programa que tem cena própria. Clicar na área de trabalho, na barra de tarefas, no Explorador ou num programa sem cena não tira mais da cena escolhida.',
    'No celular também: a cena escolhida no app só muda sozinha quando o PC vai para a cena de um programa.',
  ] },
  { v: '1.28.1', d: '16/12/2026', items: [
    'Fechou (ou minimizou) o programa: a aba da cena dele some na hora, mesmo se for a cena em uso (o painel volta para a cena Windows). As teclas ficam guardadas e a aba volta quando o programa abrir de novo. Vale no PC, na vista de várias cenas e no celular.',
  ] },
  { v: '1.28.0', d: '16/12/2026', items: [
    'Cenas de programa agora são manuais: o StreamDeck LP não cria mais cena sozinho para cada programa aberto (dá para religar em ⚙ → Cenas).',
    'Novo: no + das abas, escolha o programa aberto que vai ter a cena (já vem com os atalhos dele) ou crie uma cena livre.',
    'Novo: botão direito numa aba mostra um menu: ligar/trocar o programa da cena, desligar do programa, renomear ou apagar.',
    'O último quadrado de cada cena fica sempre livre (+) para adicionar um atalho novo, também na vista de várias cenas.',
    'Na vista de várias cenas, a lista para trocar a cena da coluna só mostra as cenas visíveis (programas abertos).',
  ] },
  { v: '1.27.1', d: '16/12/2026', items: [
    'As abas de cenas de programa agora só aparecem para programas com janela aberta na tela. Programa minimizado ou rodando escondido não mostra a cena.',
  ] },
  { v: '1.27.0', d: '16/12/2026', items: [
    'As teclas de uma cena de programa (CorelDRAW, Excel, Chrome...) agora vão direto para esse programa, mesmo se ele estiver minimizado ou atrás de outra janela: o StreamDeck LP traz a janela para a frente e executa o atalho nela.',
    'Se o programa da cena estiver fechado, a tecla avisa em vez de mandar o atalho para outro programa.',
  ] },
  { v: '1.26.1', d: '16/12/2026', items: [
    'Novo na cena Windows (PC e celular): Recortar, Desfazer, Refazer, Selecionar tudo, Excluir e Renomear. Também agem na janela em uso no PC.',
  ] },
  { v: '1.26.0', d: '16/12/2026', items: [
    'Novo na cena Windows (PC e celular): Nova pasta, Copiar e Colar. Agem na janela que está em uso no PC: no Explorador ou na área de trabalho cria a pasta, copia e cola arquivos; num programa, copia e cola o que estiver selecionado.',
  ] },
  { v: '1.25.3', d: '16/12/2026', items: [
    'Detecção de programas abertos mais rigorosa: só conta quem tem janela de verdade na barra de tarefas (aberta ou minimizada). Janelas escondidas ou suspensas não contam mais.',
    'A lista que o programa enxerga fica em %APPDATA%\\StreamDeck LP\\programas-abertos.txt, para conferir.',
  ] },
  { v: '1.25.2', d: '16/12/2026', items: [
    'Só aparecem as cenas dos programas que estão com janela aberta (mesmo minimizada). Programas que ficam rodando escondidos na bandeja, como Chrome, Claude e Copilot, não contam mais como abertos.',
  ] },
  { v: '1.25.1', d: '16/12/2026', items: [
    'Corrigido: o aviso vermelho "ResizeObserver loop" não aparece mais ao abrir o painel (era um aviso inofensivo do ajuste das teclas).',
  ] },
  { v: '1.25.0', d: '15/12/2026', items: [
    'Novo: ▥ mostra várias cenas juntas, lado a lado, cada uma com sua barra de rolagem. Clique de novo para voltar a uma cena por vez.',
    'Clique nas abas (ou em + Cena) para pôr cenas ao lado; em cada coluna dá para trocar a cena, mudar a ordem, abrir só ela ou tirar.',
    'Teclas ajustadas à tela: ficam do maior tamanho que couber, de acordo com a quantidade (no painel, em cada coluna e no celular). − e + passam para o tamanho manual; religue em ⚙ → Teclas.',
    'No celular também: ▥ no topo (toque nas abas para escolher as cenas) e ⤢ liga/desliga o ajuste à tela.'
  ] },
  { v: '1.24.0', d: '15/12/2026', items: [
    'As abas das cenas de programas só aparecem enquanto o programa está aberto. Fechou o programa, a aba some; abriu de novo, ela volta com as mesmas teclas (nada é apagado).',
    'A cena Windows e as cenas sem programa (Cena 1, Cena 2...) aparecem sempre. Vale no PC e no celular.',
    'Dá para mostrar todas de novo em ⚙ → Cenas → "Mostrar só as cenas dos programas que estão abertos".',
    'CopilotAppHost (do Windows) não vira mais cena.'
  ] },
  { v: '1.23.3', d: '15/12/2026', items: [
    'Celular: todas as teclas voltam a executar no PC (Explorador, Downloads, Calculadora, Bloco de notas, sites, capturas...). O botão 📱 saiu.'
  ] },
  { v: '1.23.2', d: '15/12/2026', items: [
    'Corrigido: o ajudante do Windows não abria desde a versão 1.19 (o comando ficou maior que o limite do Windows). Voltam a funcionar: mouse e teclado pelo celular, troca de cena automática pelo programa em uso, atalhos com a tecla Windows, digitar texto e organizar janelas.'
  ] },
  { v: '1.23.1', d: '15/12/2026', items: [
    'Mouse pelo celular: o ajudante do Windows agora lê os comandos sem travar (também deixa a troca de cena automática mais rápida) e texto com acento chega certo.',
    'Se o mouse pelo celular falhar, aparece o motivo no celular e fica gravado no erros.log.',
    'App Android: quando o PC tem um app mais novo, o celular mostra "Atualizar o app" e baixa a versão nova.',
    'App Android 1.2.'
  ] },
  { v: '1.23.0', d: '15/12/2026', items: [
    'Celular: botão 📱/🖥 no topo escolhe se as teclas abrem no celular ou no PC.',
    'No modo 📱: Site abre no navegador do celular; Pasta, Downloads, Documentos e Imagens mostram os arquivos do PC no celular, para abrir ou baixar.',
    'No modo 📱: Captura de tela aparece no celular (com Salvar); Área de transferência mostra o texto do PC e manda texto do celular para o PC.',
    'No modo 📱: Calculadora e Bloco de notas abrem no próprio celular.',
    'App Android 1.1: abre links e arquivos nos apps do celular e baixa arquivos para a pasta Downloads.'
  ] },
  { v: '1.22.2', d: '15/12/2026', items: [
    'Corrigido: uma cópia antiga do programa (como a 1.1.0) podia abrir com o Windows no lugar da versão nova, e o painel aparecia sem teclas. Agora a versão nova fecha a antiga e tira ela do Iniciar com o Windows.',
    'O instalador fecha todas as cópias abertas do StreamDeck LP, apaga atalhos antigos e avisa onde estão as cópias antigas.',
    'Se o painel der erro ao abrir, aparece uma mensagem na tela (e fica gravada no erros.log).'
  ] },
  { v: '1.22.1', d: '15/12/2026', items: [
    'Cópias automáticas da configuração: ao abrir, a cada hora, antes de atualizar e sempre que muitas teclas somem de uma vez.',
    'Novo em ⚙ → Backup: escolha uma cópia pela data e clique em Restaurar esta cópia.',
    'Se o arquivo de configuração estragar ou sumir, o programa volta sozinho a última cópia, sem gravar por cima.'
  ] },
  { v: '1.22.0', d: '15/12/2026', items: [
    'Novo: app StreamDeck LP para Android. Abre o painel em tela cheia, guarda os PCs e conecta sozinho.',
    'Pelo cabo USB, o app acha o PC e conecta sozinho, sem digitar nada (ADB ou ancoragem USB).',
    'Pelo Wi-Fi, o app procura o PC na rede, ou você digita o endereço e o código que aparecem em ⚙ → Celular → App Android.',
    'O painel no navegador do Android mostra um botão para baixar o app.',
    'O modo ADB pelo cabo agora vem ligado.'
  ] },
  { v: '1.21.0', d: '15/12/2026', items: [
    'Celular pelo cabo USB: com a ancoragem USB (Android) ou o Acesso Pessoal (iPhone), aparece o endereço 🔌 Cabo USB com o QR code dele.',
    'Celular pelo cabo USB com ADB (Android): conecta sem usar a internet do celular. O app procura o ADB e, se não tiver, baixa o oficial do Google com um clique.',
    'Os endereços do celular agora mostram se são 📶 Wi-Fi ou 🔌 Cabo USB. Clique num endereço para trocar o QR code.'
  ] },
  { v: '1.20.0', d: '15/12/2026', items: [
    'Celular: todas as teclas aparecem com os mesmos ícones do PC (cena Windows, cenas de programa, captura, notas...).',
    'Celular: 🔗 acompanha a cena do PC (trocou de programa no PC, o celular troca de cena junto).',
    'Celular: ⌨ pesquisa os atalhos do programa em uso no PC e usa com um toque.',
    'Celular: a tecla Bloco de notas abre as notas no próprio celular, para ler e escrever (salva sozinho).',
    'Celular: a tecla Pesquisar atalhos funciona no celular, e 👤 troca o perfil.'
  ] },
  { v: '1.19.0', d: '15/12/2026', items: [
    'Mais leve: os 3 processos de apoio do Windows (programa em uso, envio de teclas/mouse e organizar janelas) viraram 1 só.',
    'Mais leve: o painel não usa mais a placa de vídeo (cerca de 70 MB a menos). Dá para religar em ⚙ → Janela.',
    'Celular vendo a tela: a imagem é capturada só do tamanho que o celular precisa e no máximo 8 vezes por segundo (uso do processador caiu cerca de 4 vezes).',
    'A biblioteca de 2.500 ícones só é carregada quando você abre a biblioteca; as teclas carregam só os ícones que usam.'
  ] },
  { v: '1.18.0', d: '14/12/2026', items: [
    'Celular: o PC reconhece quantas telas (monitores) tem e mostra um botão para cada uma (🖥 1, 🖥 2...).',
    'O mouse e os toques funcionam na tela escolhida, mesmo com monitores de tamanhos e escalas diferentes.',
    'No modo 🗔 Programa, a imagem vem da tela onde o programa está.',
    'O ponteiro do mouse do PC aparece na imagem do celular como uma seta branca maior.'
  ] },
  { v: '1.17.0', d: '14/12/2026', items: [
    'Novo: senha para o celular. Defina em ⚙ → Celular → Senha para o celular.',
    'Com senha, o celular só abre o painel e a tela do PC depois de digitar a senha, e fica lembrado por 30 dias.',
    'Depois de 5 senhas erradas, o acesso fica bloqueado por 1 minuto. Trocar ou tirar a senha desconecta todos os celulares.',
    'A senha não fica guardada como texto: o programa guarda só um código embaralhado dela.'
  ] },
  { v: '1.16.3', d: '14/12/2026', items: [
    'Corrigido de verdade: o mouse controlado pelo celular ficava preso no topo da tela. O PC recebia a posição de cima para baixo como zero.',
    'O mesmo erro também atrapalhava as teclas com a tecla Win (Área de transferência Win+V e Emojis Win+.), agora corrigidas.',
    'Os cliques feitos pelo celular ficam anotados no erros.log, para ajudar se algo ainda falhar.'
  ] },
  { v: '1.16.2', d: '14/12/2026', items: [
    'Corrigido: arrastar o dedo para baixo no celular deixava o mouse do PC preso no topo da tela.',
    'Agora o dedo funciona como um touchpad: arraste em qualquer lugar da tela do celular, até na faixa preta, e o mouse anda junto nas duas direções.',
    'Tocar na imagem clica naquele ponto; tocar na faixa preta clica onde o mouse já está.'
  ] },
  { v: '1.16.1', d: '14/12/2026', items: [
    'Celular: zoom com movimento de pinça (dois dedos), e com zoom dois dedos movem a imagem.',
    'Arrastar um dedo agora move o mouse do PC junto com o dedo. A setinha branca mostra onde está o mouse do PC.',
    'Um toque = clique, dois toques = duplo clique, segurar = botão direito.',
    'Para arrastar segurando o botão: toque e logo em seguida toque de novo e arraste, ou ligue o 🖱.',
    'Botões ▲ ▼ para rolar.'
  ] },
  { v: '1.16.0', d: '14/12/2026', items: [
    'Novo: ver e controlar a tela do PC pelo celular (acesso remoto na mesma rede Wi-Fi). No painel do celular, toque em 🖥.',
    'Tela inteira ou só o programa em uso. Toque = clique, dois toques = duplo clique, segurar = botão direito, arrastar = arrastar, dois dedos = rolar.',
    'Teclado no celular para digitar no programa, com Enter, ⌫, Esc, setas e Ctrl+Z/C/V/S/A.',
    'Vem desligado: ligue em ⚙ → Celular. Enquanto o celular vê a tela, aparece 📱 Tela no celular em vermelho no PC (clique para desligar).'
  ] },
  { v: '1.15.2', d: '14/12/2026', items: [
    'Corrigido: a janela principal podia fechar sozinha (por exemplo ao apagar uma cena). Agora ela só fecha pelo ✕ ou por Sair.',
    'Se a tela travar, ela se recarrega sozinha sem perder nada.',
    'Novo arquivo erros.log na pasta de configuração, para ajudar a descobrir problemas.'
  ] },
  { v: '1.15.1', d: '14/12/2026', items: [
    'Corrigido o ⧉ da aba: depois de fechar uma janela de cena pelo ✕, o ⧉ não abria de novo. Clicar duas vezes rápido no ⧉ também entrava em "renomear" e colocava o ⧉ no nome.',
    'Cada parte da aba faz uma coisa: o nome mostra a cena na janela principal, o ⧉ abre ou fecha a janela separada.',
    'A janela separada agora abre por cima de todas as outras janelas.'
  ] },
  { v: '1.15.0', d: '14/12/2026', items: [
    'Novo: Organizar janelas. As janelas dos programas abertos ficam uma ao lado da outra, ocupando a tela e deixando livre o espaço do painel.',
    'No modo automático, arraste uma janela para o lugar de outra: elas trocam de lugar e todas se reajustam. Janela nova, fechada ou minimizada também reorganiza.',
    'Ajuste manual: desligue o automático e mova as janelas como quiser. A tecla "Organizar agora" arruma uma vez e deixa livre.',
    'Duas teclas novas na cena Windows (Organizar janelas e Organizar agora) e a opção em ⚙ Configurações.'
  ] },
  { v: '1.14.1', d: '14/12/2026', items: [
    'Corrigido: ao minimizar, ficava um retângulo branco em cima do Menu Iniciar. Agora a janela vai para a barra de tarefas normalmente (também as janelas separadas).',
    'O atalho de mostrar/esconder (Ctrl+Alt+D) traz de volta a janela minimizada.'
  ] },
  { v: '1.14.0', d: '14/12/2026', items: [
    'Corrigido: agora dá para redimensionar a janela por qualquer borda ou canto logo de cara, sem precisar clicar antes no canto de cima.',
    'Clicar na aba da cena de um programa traz o programa para frente, e restaura ele se estiver minimizado.',
    'Se o programa da cena estiver fechado, aparece um aviso.'
  ] },
  { v: '1.13.0', d: '14/12/2026', items: [
    'As abas das cenas de programas agora ficam numa barra embaixo. A cena Windows e as suas cenas continuam em cima (dá para mudar em ⚙).',
    'Cenas em janelas separadas: cada cena pode abrir numa janela própria, com tamanho, posição, tamanho das teclas e 📌 Sempre no topo independentes.',
    'Use o ⧉ na aba da cena, ou marque as cenas em ⚙ Configurações → Cenas em janelas separadas.',
    'As janelas separadas abertas e a posição delas voltam do mesmo jeito quando o programa abrir de novo.'
  ] },
  { v: '1.12.0', d: '14/12/2026', items: [
    'Removidas as cenas automáticas do Windows Terminal (e do cmd/PowerShell), do Gerenciador de tarefas, da Ferramenta de Captura e das Configurações do Windows.',
    'Nova lista em ⚙ Configurações: "Programas sem cena automática". Já vem com Windows Terminal, cmd, PowerShell, conhost, Gerenciador de tarefas, Ferramenta de Captura, Configurações do Windows e o próprio StreamDeck LP, e você pode editar.',
    'Ao salvar a lista, a cena automática dos programas que você colocar nela é apagada.'
  ] },
  { v: '1.11.0', d: '14/12/2026', items: [
    'Corrigido: algumas teclas da cena Windows abriam o Menu Iniciar.',
    'As teclas da cena Windows agora usam comandos diretos do Windows, sem simular a tecla Win: Área de trabalho, Visão de tarefas, Executar, Explorador, Downloads, Documentos, Imagens, Lixeira, Configurações, Gerenciador de tarefas, Recorte de tela, Calculadora, Bloco de notas e Bloquear PC.',
    'Atalhos com a tecla Win (Área de transferência Win+V, Emojis Win+.) agora soltam a tecla Win corretamente.',
    'Novo tipo de tecla: Ação do Windows, para criar essas teclas você mesmo.',
    'As teclas da cena Windows que você já tinha foram corrigidas automaticamente, em todos os perfis.'
  ] },
  { v: '1.10.0', d: '14/12/2026', items: [
    'A cena de cada programa agora traz TODOS os atalhos dele, organizados por grupo e com uma cor por grupo.',
    'Páginas dentro da cena: quando as teclas não cabem, aparecem ◀ Página 1 de 3 ▶ (também pelas setas e pela roda do mouse).',
    'Nova tecla 🔍 Pesquisar atalhos em toda cena de programa.',
    'Teclas de atalho com ícone e nome (ícone da ferramenta: seleção, retângulo, agrupar, alinhar...), também na tela de pesquisa.',
    'As cenas de programa já criadas foram completadas, mantendo as teclas que você criou.'
  ] },
  { v: '1.9.0', d: '14/12/2026', items: [
    'Cena 1 agora é a do Windows: área de trabalho, Explorador, pastas do sistema, configurações, gerenciador de tarefas, recorte, emojis, bloquear e volume.',
    'Cena automática para cada programa aberto, com o nome dele e já preenchida com os atalhos mais usados; o painel troca para ela sozinho.',
    'Toda cena de programa tem a tecla ⊞ Windows para voltar.',
    'Atalhos com a tecla Windows (ex.: Win+D, Win+E, Win+Shift+S).',
    'Opção nas configurações para ligar/desligar as cenas automáticas.'
  ] },
  { v: '1.8.0', d: '14/12/2026', items: [
    'Atalhos do programa aberto (botão ⌨): todos os atalhos do CorelDRAW, Photoshop, Illustrator, Word, Excel, navegadores e Explorador, com barra de pesquisa.',
    'A tela de atalhos abre sozinha quando o programa em uso tem lista pronta; clique usa o atalho, botão direito vira tecla.',
    'Faixa com os programas abertos: clique para trazer o programa para a frente.',
    '"Meus atalhos": cadastre atalhos seus para qualquer programa.',
    'Nova tecla: Captura de tela (inteira ou de uma área), salvando na pasta escolhida e copiando a imagem.',
    'Nova tecla: Bloco de notas que fica salvo no painel.',
    'Perfis: conjuntos separados de cenas (ex.: Trabalho e Pessoal), trocados com um clique no 👤.',
    'Barra de cima em uma linha só, com as abas rolando quando não cabem.'
  ] },
  { v: '1.7.0', d: '14/12/2026', items: [
    'Número da versão na barra de cima: clique nele para ver este histórico.'
  ] },
  { v: '1.6.0', d: '14/12/2026', items: [
    'Botão 📖 Tutorial sempre visível na barra de cima.',
    'Botão + ao lado das abas para criar uma cena nova (já pede o nome).',
    'Botão direito na aba apaga a cena.',
    'Teclas sempre quadradas: o espaço que sobra é dividido entre elas.'
  ] },
  { v: '1.5.0', d: '14/12/2026', items: [
    'Tutoriais de todas as funções (botão ? / F1), com passo a passo.',
    'Link "Como usar este tipo" no editor da tecla e "Ajuda" em cada seção das configurações.',
    'Tutorial "Primeiros passos" aparece na primeira vez que o programa abre.'
  ] },
  { v: '1.4.0', d: '14/12/2026', items: [
    'Macro: uma tecla com vários passos em sequência (programa, pasta, atalho, texto, mídia, esperar...).',
    'Teclas de mídia e volume: tocar/pausar, próxima, anterior, parar, volume e mudo.',
    'Atalho global: qualquer tecla pode ser disparada pelo teclado de qualquer programa.',
    'Biblioteca com 2.500 ícones e marcas, com pesquisa em português.',
    'Usar o celular como painel pela rede Wi-Fi (QR code e código de acesso).',
    'Instalar atualização direto por um arquivo .zip, sem rodar o INSTALAR.bat.'
  ] },
  { v: '1.3.0', d: '14/12/2026', items: [
    'Lista de programas instalados com pesquisa ao criar uma tecla de programa.',
    'Fundo muda de cor no modo edição.'
  ] },
  { v: '1.2.0', d: '14/12/2026', items: [
    'Grade automática: a janela se enche com o máximo de teclas que cabem.',
    'Botões − e + para o tamanho das teclas (ou Ctrl + roda do mouse).',
    'Barra de cima ajustada para janela estreita.',
    '8 temas prontos e tema personalizado.',
    'Programas, pastas e sites abrem maximizados (opção nas configurações e por tecla).',
    'Troca de cena automática conforme o programa em uso.',
    'Teclas de atalho de teclado no programa (ex.: Ctrl+S) e de digitar texto.',
    'O painel não rouba o foco do programa ao clicar nas teclas.'
  ] },
  { v: '1.1.0', d: '14/12/2026', items: [
    'Opção de tecla sem nome, só com a imagem.',
    'Imagem ajustada ao botão (preenche a tecla toda).'
  ] },
  { v: '1.0.0', d: '14/12/2026', items: [
    'Primeira versão: painel sempre aberto e redimensionável, sempre no topo.',
    'Teclas de programa, pasta, arquivo, site, comando, abrir vários e ir para cena.',
    'Arrastar arquivos e programas para criar teclas.',
    'Configuração de linhas, colunas e cenas; temas de cor por tecla; backup.'
  ] }
];
