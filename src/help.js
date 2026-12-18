/* StreamDeck LP - tutoriais de cada função */
'use strict';

window.HELP = [
  { id: 'inicio', icon: '👋', title: 'Primeiros passos', html: `
    <p>O StreamDeck LP é um painel de teclas que abrem programas, pastas, sites e fazem ações por você, como um Stream Deck.</p>
    <ol>
      <li>Clique em uma tecla com <b>+</b> para criar sua primeira tecla.</li>
      <li>Escolha o <b>Tipo</b> (por exemplo, Programa), escolha o programa na lista e clique em <b>Salvar</b>.</li>
      <li>Pronto: um clique na tecla abre o programa.</li>
    </ol>
    <h4>A barra de cima</h4>
    <ul>
      <li><b>Abas</b> (Cena 1, Cena 2...): são as páginas de teclas.</li>
      <li><b>✎</b> Modo edição: para editar e mover teclas.</li>
      <li><b>📌</b> Sempre no topo: o painel fica por cima das outras janelas.</li>
      <li><b>⚙</b> Configurações.</li>
      <li><b>− +</b> Diminuem ou aumentam o tamanho das teclas.</li>
      <li><b>👤</b> Perfil: troca entre conjuntos de cenas (Trabalho, Pessoal...).</li>
      <li><b>⌨</b> Atalhos do programa aberto, com pesquisa.</li>
      <li>A <b>cena 1 (Windows)</b> tem os atalhos do sistema, e cada programa aberto ganha a sua cena sozinho.</li>
      <li><b>📖 Tutorial</b>: abre esta ajuda a qualquer momento (ou aperte <kbd>F1</kbd>).</li>
      <li><b>+</b> ao lado das abas: cria uma cena nova.</li>
    </ul>
    <p class="tip">💡 Dica: o <b>✕</b> não fecha o programa, só esconde ele perto do relógio do Windows. Para abrir de novo, clique no ícone dele ali ou aperte <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>D</kbd>.</p>` },

  { id: 'criar', icon: '➕', title: 'Criar e editar uma tecla', html: `
    <ol>
      <li>Clique numa tecla vazia (<b>+</b>).</li>
      <li>Em <b>Tipo</b>, escolha o que a tecla vai fazer.</li>
      <li>Preencha os campos que aparecem (cada tipo tem os seus).</li>
      <li>Escolha nome, cor e ícone. O quadrado da esquerda mostra como vai ficar.</li>
      <li>Clique em <b>Testar</b> para ver se funciona e depois em <b>Salvar</b>.</li>
    </ol>
    <h4>Para editar uma tecla que já existe</h4>
    <ul>
      <li>Clique com o <b>botão direito</b> nela e escolha <b>Editar</b>, ou</li>
      <li>ligue o <b>✎ Modo edição</b> e clique na tecla.</li>
    </ul>
    <p>No botão direito também tem <b>Copiar</b>, <b>Colar</b> (em outra tecla) e <b>Limpar</b>.</p>
    <p class="tip">💡 <kbd>Ctrl</kbd>+<kbd>Enter</kbd> salva a tecla direto, sem clicar em Salvar.</p>` },

  { id: 'arrastar', icon: '🖱', title: 'Arrastar arquivos para as teclas', html: `
    <p>O jeito mais rápido de criar teclas:</p>
    <ol>
      <li>Abra a Área de Trabalho ou o Explorador de Arquivos.</li>
      <li>Arraste um <b>programa</b>, <b>atalho</b>, <b>pasta</b> ou <b>arquivo</b> e solte em cima de uma tecla.</li>
      <li>A tecla é criada sozinha, com nome e ícone.</li>
    </ol>
    <ul>
      <li>Pode arrastar <b>vários de uma vez</b>: eles ocupam as próximas teclas vazias.</li>
      <li>Um <b>link</b> arrastado do navegador vira uma tecla de site.</li>
    </ul>` },

  { id: 'program', icon: '🖥', title: 'Tecla: Programa', html: `
    <p>Abre um programa instalado (CorelDRAW, Photoshop, Chrome...).</p>
    <ol>
      <li>Tipo: <b>Programa (.exe)</b>.</li>
      <li>Na lista <b>Programas instalados</b>, digite parte do nome no campo de pesquisa (ex.: <i>corel</i>).</li>
      <li>Clique no programa (ou dê dois cliques para já salvar).</li>
    </ol>
    <p>Não está na lista? Clique em <b>Procurar…</b> e escolha o arquivo <b>.exe</b> do programa. O <b>⟳</b> atualiza a lista se você instalou algo novo.</p>
    <h4>Argumentos (opcional)</h4>
    <p>Serve para abrir o programa já com um arquivo. Ex.: no CorelDRAW, coloque o caminho de um .cdr entre aspas: <code>"D:\\Modelos\\cartao.cdr"</code>.</p>` },

  { id: 'folder', icon: '📁', title: 'Tecla: Pasta, Arquivo ou Site', html: `
    <h4>Pasta</h4>
    <p>Tipo <b>Pasta</b> → clique em <b>Procurar…</b> e escolha a pasta (ex.: <i>D:\\Clientes</i>).</p>
    <h4>Arquivo</h4>
    <p>Tipo <b>Arquivo</b> → <b>Procurar…</b> e escolha o arquivo. Ele abre no programa padrão (um .cdr abre no Corel, um .pdf no leitor de PDF).</p>
    <h4>Site</h4>
    <p>Tipo <b>Site / Link</b> → digite o endereço, ex.: <i>www.google.com</i>. O ícone do site aparece sozinho.</p>
    <h4>Abrir maximizado</h4>
    <p>Por padrão, tudo abre maximizado. Para mudar em uma tecla só, use <b>Abrir a janela</b> no editor. Para mudar em todas: ⚙ → <b>Abrir programas, pastas e sites maximizados</b>.</p>` },

  { id: 'multi', icon: '🗂', title: 'Tecla: Abrir vários', html: `
    <p>Abre várias coisas com um clique só.</p>
    <ol>
      <li>Tipo: <b>Abrir vários (um por linha)</b>.</li>
      <li>Escreva um item por linha: pasta, arquivo, programa ou site.</li>
    </ol>
    <pre>D:\\Clientes\\Maria
D:\\Clientes\\Maria\\arte.cdr
www.whatsapp.com</pre>
    <p>Precisa de mais controle (esperar, apertar atalhos)? Use a <b>Macro</b>.</p>` },

  { id: 'command', icon: '⌘', title: 'Tecla: Comando', html: `
    <p>Executa um comando do Windows (do "Prompt de Comando").</p>
    <p>Exemplos:</p>
    <ul>
      <li><code>shutdown /s /t 60</code>: desliga o PC em 60 segundos.</li>
      <li><code>shutdown /a</code>: cancela o desligamento.</li>
      <li><code>rundll32.exe user32.dll,LockWorkStation</code>: bloqueia o computador.</li>
      <li><code>explorer shell:RecycleBinFolder</code>: abre a Lixeira.</li>
    </ul>
    <p>Marque <b>Mostrar janela do console</b> se quiser ver o resultado.</p>` },

  { id: 'hotkey', icon: '⌨', title: 'Tecla: Atalho de teclado no programa', html: `
    <p>Aperta um atalho de teclado <b>no programa que você está usando</b>. Ex.: Ctrl+S para salvar, Ctrl+E para exportar no Corel, F5, etc.</p>
    <ol>
      <li>Tipo: <b>Atalho de teclado no programa</b>.</li>
      <li>Clique no campo do atalho e <b>aperte as teclas</b> no teclado (ex.: segure Ctrl e aperte S).</li>
      <li>Salve.</li>
    </ol>
    <h4>Como usar</h4>
    <p>Clique no programa (ex.: Corel) e depois na tecla do painel. O atalho vai para o Corel.</p>
    <p class="tip">⚠ Para funcionar, deixe ligado ⚙ → <b>Não roubar o foco ao clicar nas teclas</b> (já vem ligado).</p>` },

  { id: 'text', icon: '✍', title: 'Tecla: Digitar texto', html: `
    <p>Escreve um texto pronto no programa em uso: um e-mail, uma resposta padrão de WhatsApp, um endereço, uma assinatura...</p>
    <ol>
      <li>Tipo: <b>Digitar texto no programa</b>.</li>
      <li>Escreva o texto no campo (pode ter várias linhas: cada quebra de linha aperta Enter).</li>
      <li>Para usar, clique onde quer escrever (ex.: na conversa do WhatsApp) e depois na tecla.</li>
    </ol>` },

  { id: 'winaction', icon: '⊞', title: 'Tecla: Ação do Windows', html: `
    <p>Faz uma ação do Windows direto, sem simular a tecla Win (que às vezes abria o Menu Iniciar).</p>
    <ol>
      <li>Em <b>Tipo</b>, escolha <b>Ação do Windows</b>.</li>
      <li>Em <b>Ação do Windows</b>, escolha: área de trabalho, Explorador, Downloads, Documentos, Imagens, Lixeira, Configurações, Gerenciador de tarefas, Visão de tarefas, Executar, Recorte de tela, Área de transferência, Emojis, Calculadora, Bloco de notas ou Bloquear o PC.</li>
      <li>Clique em <b>Salvar</b>.</li>
    </ol>
    <p class="tip">💡 A cena 1 (Windows) já vem com todas essas teclas prontas.</p>` },

  { id: 'media', icon: '⏯', title: 'Tecla: Mídia e volume', html: `
    <p>Controla a música ou vídeo que está tocando (Spotify, YouTube, player do Windows) e o volume do computador.</p>
    <ol>
      <li>Tipo: <b>Mídia e volume</b>.</li>
      <li>Em <b>Ação de mídia</b>, escolha: Tocar/Pausar, Próxima, Anterior, Parar, Aumentar volume, Abaixar volume ou Mudo.</li>
      <li>Salve. O ícone e o nome já vêm prontos.</li>
    </ol>
    <p class="tip">💡 Coloque um <b>atalho global</b> nessas teclas (ex.: Ctrl+Alt+P para pausar) para usar de qualquer lugar. Veja "Atalho global".</p>` },

  { id: 'macro', icon: '⚡', title: 'Tecla: Macro (várias ações)', html: `
    <p>Uma tecla que faz <b>vários passos em sequência</b>.</p>
    <ol>
      <li>Tipo: <b>Macro</b>.</li>
      <li>Use os botões <b>+ Programa</b>, <b>+ Pasta</b>, <b>+ Atalho</b>, <b>+ Esperar</b>... para adicionar os passos.</li>
      <li>Preencha cada passo. Use <b>↑ ↓</b> para mudar a ordem e <b>✕</b> para remover.</li>
    </ol>
    <h4>Exemplo: começar o trabalho no Corel</h4>
    <ol>
      <li><b>Programa</b>: CorelDRAW</li>
      <li><b>Esperar</b>: 8 (segundos, o tempo do Corel abrir)</li>
      <li><b>Atalho</b>: Ctrl+O (abre o "Abrir arquivo")</li>
      <li><b>Pasta</b>: D:\\Clientes</li>
    </ol>
    <p class="tip">💡 Sempre coloque um <b>Esperar</b> depois de abrir um programa e antes de mandar atalhos para ele, senão o atalho chega antes do programa abrir.</p>` },

  { id: 'atalhosprog', icon: '⌨', title: 'Atalhos do programa aberto', html: `
    <p>Mostra <b>todos os atalhos do programa que você está usando</b>, com uma barra de pesquisa para achar qualquer ferramenta ou função.</p>
    <ol>
      <li>Clique no programa (ex.: CorelDRAW) e depois no botão <b>⌨</b> da barra de cima do painel.</li>
      <li>Digite na pesquisa o que procura: <i>curvas</i>, <i>agrupar</i>, <i>exportar</i>, <i>alinhar</i>...</li>
      <li><b>Clique</b> no atalho: ele é apertado no programa. (Enter na pesquisa usa o primeiro resultado.)</li>
      <li><b>Botão direito</b> no atalho: vira uma tecla na cena atual.</li>
    </ol>
    <h4>Programas abertos</h4>
    <p>No topo aparecem os programas abertos. Clique num deles para trazer ele para a frente e ver os atalhos dele.</p>
    <h4>Abre sozinho</h4>
    <p>Quando você entra num programa que tem lista pronta (CorelDRAW, Photoshop, Illustrator, Word, Excel, navegadores e Explorador de Arquivos) e que não tem uma cena sua vinculada, a tela de atalhos aparece sozinha. Para desligar: ⚙ → <b>Mostrar sozinho os atalhos do programa em uso</b>.</p>
    <h4>Meus atalhos</h4>
    <p>Falta algum, ou você mudou um atalho no programa? Clique em <b>+ Meu atalho</b>, dê um nome, clique no campo e aperte o atalho. Ele aparece em "Meus atalhos" e entra na pesquisa. O <b>✕</b> no canto remove.</p>
    <p class="tip">💡 As listas são os atalhos <b>padrão</b> de cada programa. Se você personalizou atalhos no programa, cadastre os seus em "Meus atalhos".</p>` },

  { id: 'captura', icon: '📸', title: 'Tecla: Captura de tela', html: `
    <ol>
      <li>Tipo: <b>Captura de tela</b>.</li>
      <li>Em <b>Pasta onde salvar</b>, clique em <b>Procurar…</b> e escolha a pasta. Se deixar vazio, salva em <i>Imagens\StreamDeck LP</i>.</li>
      <li>Em <b>Capturar</b>, escolha <b>A tela inteira</b> ou <b>Uma área</b>.</li>
      <li>Marque o que quer: copiar a imagem (para colar com Ctrl+V no WhatsApp, e-mail...), salvar o arquivo, abrir depois, esconder o painel.</li>
    </ol>
    <h4>Capturar uma área</h4>
    <p>Ao clicar na tecla, a tela escurece: <b>arraste</b> o mouse para marcar a área. Esc ou botão direito cancela.</p>
    <p>Os arquivos ficam com a data e hora no nome, ex.: <i>Captura 2026-12-14 14-35-02.png</i>.</p>
    <p class="tip">💡 Coloque um <b>atalho global</b> na tecla (ex.: Ctrl+Alt+S) para capturar sem precisar do painel.</p>` },

  { id: 'notas', icon: '📝', title: 'Tecla: Bloco de notas', html: `
    <p>Uma tecla que abre um bloco de notas dentro do painel. O texto fica <b>salvo sozinho</b>.</p>
    <ol>
      <li>Tipo: <b>Bloco de notas</b>. Dê um nome (ex.: <i>Pedidos do dia</i>, <i>Telefones</i>).</li>
      <li>Salve e clique na tecla: as notas abrem por cima das teclas.</li>
      <li>Escreva à vontade. <b>A− A+</b> mudam o tamanho da letra, <b>⧉ Copiar</b> copia tudo.</li>
      <li><b>✕</b> ou <kbd>Esc</kbd> volta para as teclas.</li>
    </ol>
    <p>Pode criar várias teclas de notas: cada uma guarda o seu texto. As notas entram no backup (Exportar configuração).</p>` },

  { id: 'perfis', icon: '👤', title: 'Perfis (Trabalho, Pessoal...)', html: `
    <p>Um perfil é um <b>conjunto completo de cenas e teclas</b>. Ex.: um perfil <i>Trabalho</i> com as cenas do Corel e dos clientes, e um <i>Pessoal</i> com música, redes sociais e jogos.</p>
    <ol>
      <li>Clique no botão <b>👤</b> com o nome do perfil, ao lado do logo.</li>
      <li><b>➕ Novo perfil</b>: cria um perfil vazio. <b>⧉ Duplicar</b>: cria uma cópia do atual para você ajustar.</li>
      <li>Para trocar, clique no nome do perfil na lista.</li>
      <li><b>✎ Renomear</b> e <b>🗑 Apagar</b> agem no perfil que está aberto.</li>
    </ol>
    <p class="tip">💡 Temas, tamanho das teclas e configurações da janela valem para todos os perfis. Os atalhos globais funcionam só para as teclas do perfil aberto.</p>` },

  { id: 'scenekey', icon: '⇄', title: 'Tecla: Ir para cena', html: `
    <p>Uma tecla que troca o painel para outra cena (página). Útil para fazer um "menu": uma tecla <i>Redes sociais</i> que leva para a cena com WhatsApp, Instagram etc., e lá uma tecla <i>Voltar</i>.</p>
    <ol>
      <li>Tipo: <b>Ir para cena</b>.</li>
      <li>Em <b>Cena de destino</b>, escolha a cena.</li>
    </ol>` },

  { id: 'aparencia', icon: '🎨', title: 'Ícone, cor e nome da tecla', html: `
    <ul>
      <li><b>Cor de fundo</b> e <b>Cor do texto</b>: clique no quadrado de cor ou numa das cores prontas.</li>
      <li><b>Ícone automático</b>: pega o ícone do programa, pasta ou site.</li>
      <li><b>Biblioteca…</b>: 2.500 ícones e marcas (WhatsApp, Instagram, YouTube...). Pesquise em português (<i>pasta, música, impressora</i>) e escolha a cor do ícone no quadrado ao lado da pesquisa.</li>
      <li><b>Imagem escolhida</b> → <b>Imagem…</b>: usa uma foto ou logo seu.</li>
      <li><b>Emoji / texto</b>: escreva um emoji (aperte <kbd>Windows</kbd>+<kbd>.</kbd> para abrir os emojis).</li>
      <li><b>Sem nome</b>: mostra só a imagem.</li>
      <li><b>Imagem ajustada ao botão</b>: a imagem preenche a tecla inteira.</li>
    </ul>` },

  { id: 'global', icon: '🌐', title: 'Atalho global', html: `
    <p>Qualquer tecla pode ser disparada pelo teclado, mesmo com o painel escondido e outro programa na frente.</p>
    <ol>
      <li>Edite a tecla.</li>
      <li>Clique no campo <b>Atalho global</b> e aperte a combinação (ex.: <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>1</kbd>).</li>
      <li>Salve.</li>
    </ol>
    <p>Use sempre com <kbd>Ctrl</kbd>, <kbd>Alt</kbd> ou <kbd>Shift</kbd> (ou uma tecla F1–F24) para não atrapalhar a digitação. Se o atalho já for usado por outro programa, aparece um aviso.</p>
    <p class="tip">💡 O atalho para mostrar/esconder o painel fica em ⚙ (padrão <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>D</kbd>).</p>` },

  { id: 'cenas', icon: '📑', title: 'Cenas (páginas de teclas)', html: `
    <ul>
      <li><b>Trocar de cena</b>: clique na aba, use a <b>roda do mouse</b> em cima das teclas, <kbd>Ctrl</kbd>+<kbd>1</kbd>…<kbd>9</kbd> ou <kbd>PageUp</kbd>/<kbd>PageDown</kbd>.</li>
      <li><b>Renomear</b>: dois cliques na aba, digite e aperte Enter.</li>
      <li><b>Nova cena</b>: clique no <b>+</b> ao lado das abas e digite o nome. (Ou ⚙ → <b>Cenas</b>.)</li>
      <li><b>Apagar cena</b>: botão direito na aba.</li>
      <li><b>Mover tecla para outra cena</b>: arraste a tecla até a aba da cena.</li>
    </ul>` },

  { id: 'cenaprog', icon: '🪄', title: 'Cena Windows e cena de cada programa', html: `
    <h4>Cena 1: Windows</h4>
    <p>A primeira cena é a do <b>Windows</b>, com teclas prontas: Área de trabalho, Explorador, Downloads, Documentos, Imagens, Lixeira, Configurações, Gerenciador de tarefas, Recorte de tela, Área de transferência, Emojis, Calculadora, Bloquear PC e volume.</p>
    <p>Ela aparece quando você está na Área de trabalho ou numa pasta, e também quando um programa não tem cena.</p>
    <h4>Uma cena para cada programa, sozinha</h4>
    <ol>
      <li>Abra qualquer programa e use ele por um segundo.</li>
      <li>O painel cria uma cena com o nome do programa e já muda para ela.</li>
      <li>Se o programa tem lista de atalhos pronta (CorelDRAW, Photoshop, Illustrator, Word, Excel, navegadores), a cena já vem com os atalhos mais usados. Se não tem, vem com os comuns (copiar, colar, salvar...).</li>
      <li>A cena traz <b>todos os atalhos</b> do programa, grupo por grupo (cada grupo tem uma cor). Se não couberem na janela, aparecem as <b>páginas</b> embaixo: use <b>◀ ▶</b>, as setas do teclado ou a roda do mouse.</li>
      <li>A 1ª tecla é <b>⊞ Windows</b> (volta para a cena do Windows) e a 2ª é <b>🔍 Pesquisar atalhos</b>, que abre a pesquisa para achar qualquer função pelo nome.</li>
    </ol>
    <p>A cena fica <b>salva</b>: edite, troque teclas, mude cores à vontade. Da próxima vez que abrir o programa, ela volta do jeito que você deixou.</p>
    <p>Não quer a cena de algum programa? Botão direito na aba → apagar. Para desligar tudo: ⚙ → <b>Criar sozinho uma cena para cada programa aberto</b>.</p>` },

  { id: 'organizar', icon: '▦', title: 'Organizar janelas lado a lado', html: `
    <p>Deixa as janelas dos programas abertos uma ao lado da outra, ocupando a tela toda. O espaço do painel do StreamDeck LP fica livre.</p>
    <h4>Automático</h4>
    <ol>
      <li>Aperte a tecla <b>▦ Organizar janelas</b> na cena Windows (ou ligue em <b>⚙ Configurações → Organizar janelas</b>).</li>
      <li>As janelas se arrumam lado a lado. Com 4 ou mais, ficam em duas linhas.</li>
      <li>Para mudar a ordem, <b>arraste uma janela</b> e solte em cima do lugar de outra: as duas trocam de lugar e as outras se reajustam.</li>
      <li>Abriu, fechou ou minimizou um programa? As janelas se reorganizam sozinhas.</li>
    </ol>
    <h4>Manual</h4>
    <ul>
      <li>Aperte <b>▦ Organizar janelas</b> de novo para desligar o automático. Aí você move e redimensiona as janelas como quiser.</li>
      <li>A tecla <b>◫ Organizar agora</b> arruma tudo uma vez e depois deixa livre para o ajuste manual.</li>
    </ul>
    <p class="tip">💡 Janela maximizada fica fora da organização até você tirar do maximizado. Com mais de um monitor, cada monitor é organizado separado.</p>` },

  { id: 'janelas', icon: '⧉', title: 'Cenas em janelas separadas', html: `
    <h4>Várias cenas juntas no painel</h4>
    <ol>
      <li>Clique em <b>▥</b> lá em cima. O painel mostra várias cenas lado a lado, cada uma com a <b>sua barra de rolagem</b>.</li>
      <li>Clique numa <b>aba</b> para pôr a cena ao lado, ou em <b>+ Cena</b>. Em cada coluna: a lista troca a cena, <b>◀</b> muda a ordem, <b>⤢</b> abre só ela (para editar) e <b>✕</b> tira.</li>
      <li>As teclas de cada coluna se ajustam sozinhas ao espaço, de acordo com a quantidade. <b>−</b> e <b>+</b> passam para o tamanho manual (religue em ⚙ → Teclas → "Ajustar as teclas à tela").</li>
      <li>Clique em <b>▥</b> de novo para voltar a ver uma cena por vez.</li>
    </ol>
    <p class="tip">No celular também tem o <b>▥</b>: toque nas abas para pôr ou tirar cenas. O <b>⤢</b> liga e desliga o ajuste das teclas à tela; − e + mudam o tamanho à mão.</p>

    <p>Você pode deixar várias cenas abertas ao mesmo tempo, cada uma na sua janela. Por exemplo: a cena Windows num canto e a cena do CorelDRAW em outro.</p>
    <ol>
      <li>Abra <b>⚙ Configurações</b> e marque <b>Permitir mostrar cenas em janelas separadas</b>.</li>
      <li>Logo abaixo, marque as cenas que devem abrir numa janela própria e clique em <b>Salvar</b>.</li>
      <li>Ou, com a opção ligada, clique no <b>⧉</b> que aparece na aba da cena. Clique no ⧉ de novo para fechar a janela.</li>
    </ol>
    <h4>Em cada janela separada</h4>
    <ul>
      <li>Arraste pela barra de cima para mover e pelas bordas para mudar o tamanho.</li>
      <li><b>− +</b> mudam o tamanho das teclas só daquela janela.</li>
      <li><b>📌</b> deixa só aquela janela sempre no topo.</li>
      <li><b>✎</b> edita as teclas da cena ali mesmo.</li>
      <li><b>✕</b> fecha a janela (a cena continua na janela principal).</li>
    </ul>
    <p class="tip">💡 As janelas que estavam abertas, e o lugar de cada uma, voltam sozinhas quando o StreamDeck LP abrir de novo. A aba de uma cena aberta em janela fica com um risco verde embaixo.</p>` },

  { id: 'auto', icon: '🔄', title: 'Cena automática por programa', html: `
    <p>O painel muda sozinho para a cena certa conforme o programa que você está usando. Ex.: abriu o Corel, aparecem as teclas do Corel.</p>
    <ol>
      <li>Abra o programa (ex.: CorelDRAW) e <b>clique nele</b>.</li>
      <li>Volte ao painel e abra ⚙.</li>
      <li>Em <b>Cenas: nome e programa vinculado</b>, clique em <b>+ ativo</b> na cena que quer usar para o Corel.</li>
      <li>Deixe marcado <b>Trocar de cena sozinho conforme o programa em uso</b> e salve.</li>
    </ol>
    <p>Em <b>Quando o programa não tem cena</b>, escolha se o painel fica onde está ou volta para uma cena principal (por padrão, a cena Windows).</p>
    <p>Pode vincular mais de um programa na mesma cena, separando por vírgula: <code>CorelDRW, Photoshop</code>.</p>
    <h4>Programas sem cena automática</h4>
    <p>Em <b>⚙ Configurações</b>, no campo <b>Programas sem cena automática</b>, ficam os programas que nunca ganham cena sozinhos (Windows Terminal, cmd, PowerShell, Gerenciador de tarefas, Ferramenta de Captura...). Coloque o nome do .exe separado por vírgula. Ao salvar, a cena automática desses programas é apagada.</p>
    <h4>Clicar na aba do programa</h4>
    <p>Ao clicar na aba da cena de um programa, o StreamDeck LP traz esse programa para frente. Se ele estiver minimizado, a janela dele volta ao tamanho normal.</p>
    <h4>Barra de baixo</h4>
    <p>As abas das cenas criadas para os programas ficam numa barra <b>embaixo</b> da janela. Em cima ficam a cena Windows e as cenas que você criou. Para colocar tudo em cima, desmarque <b>Mostrar as abas das cenas de programas numa barra embaixo</b> em ⚙.</p>` },

  { id: 'grade', icon: '🔲', title: 'Tamanho das teclas e da janela', html: `
    <ul>
      <li>Redimensione a janela pelas bordas: as teclas se ajustam e <b>cabem quantas der</b>, sem espaço sobrando.</li>
      <li><b>−</b> e <b>+</b> na barra (ou <kbd>Ctrl</kbd>+roda do mouse): teclas menores (cabem mais) ou maiores.</li>
      <li>Quer um número fixo? ⚙ → <b>Grade: Fixa</b> e escolha linhas e colunas.</li>
      <li>Se a janela ficar pequena e alguma tecla não couber, aparece "+N fora da tela" no canto. Ela não foi apagada: volta quando a janela crescer.</li>
    </ul>` },

  { id: 'editar', icon: '✎', title: 'Modo edição: mover e organizar', html: `
    <ol>
      <li>Clique no <b>✎</b> (ou aperte <kbd>F2</kbd>). O fundo muda de cor e as teclas tremem.</li>
      <li><b>Clique</b> numa tecla para editar.</li>
      <li><b>Arraste</b> uma tecla para outra para trocar de lugar.</li>
      <li>Arraste até uma <b>aba</b> para mover para outra cena.</li>
      <li>Clique no ✎ de novo ou aperte <kbd>Esc</kbd> para sair.</li>
    </ol>` },

  { id: 'temas', icon: '🌈', title: 'Temas e aparência', html: `
    <ol>
      <li>Abra ⚙ → <b>Aparência e tema</b>.</li>
      <li>Clique num tema pronto (Escuro, Claro, Oceano, Neon roxo...). A mudança aparece na hora.</li>
      <li>Para criar o seu, mude qualquer uma das cores abaixo dos temas: vira o tema <b>Personalizado</b>.</li>
      <li>Clique em <b>Salvar</b>. (Cancelar volta ao tema anterior.)</li>
    </ol>
    <p>Em <b>Aparência</b>: mostrar ou esconder os nomes, tamanho do texto e espaço entre teclas. Em <b>Janela</b>: transparência.</p>` },

  { id: 'celular', icon: '📱', title: 'Usar pelo celular', html: `
    <p>O celular vira um painel de teclas ao lado do teclado.</p>
    <ol>
      <li>O celular e o computador precisam estar na <b>mesma rede Wi-Fi</b>, ou ligados pelo <b>cabo USB</b> (veja "Pelo cabo USB" abaixo).</li>
      <li>Abra ⚙ → <b>Celular</b> e marque <b>Usar o celular como painel</b>.</li>
      <li>Se o Windows perguntar sobre o acesso à rede, clique em <b>Permitir</b>.</li>
      <li>Abra a <b>câmera do celular</b> e aponte para o QR code. Toque no link que aparecer.</li>
      <li>No navegador do celular, use <b>"Adicionar à tela inicial"</b> para virar um ícone de app.</li>
    </ol>
    <p>No celular, <b>−</b> e <b>+</b> mudam o tamanho das teclas. As teclas de atalho e texto vão para o programa que está aberto no computador.</p>
    <p class="tip">🔒 O link tem um código de acesso. Se quiser bloquear quem já tinha o link, clique em <b>Gerar novo código</b>.</p>
    <h4>Pelo cabo USB</h4>
    <p>Sem Wi-Fi, ou para ficar mais rápido e estável, dá para ligar o celular no PC pelo cabo. Há dois jeitos:</p>
    <p><b>Jeito 1: ancoragem USB (Android e iPhone)</b></p>
    <ol>
      <li>Ligue o celular no PC com o cabo USB.</li>
      <li>Android: Configurações → Rede e internet (ou Conexões) → <b>Ponto de acesso e ancoragem</b> → ligue <b>Ancoragem USB</b>.<br>iPhone: Ajustes → <b>Acesso Pessoal</b> → ligue <b>Permitir Outros</b> (o iTunes ou o app Dispositivos Apple precisa estar instalado no PC).</li>
      <li>Em ⚙ → Celular aparece um endereço marcado <b>🔌 Cabo USB</b>. Clique nele para mostrar o QR code e escaneie com o celular.</li>
    </ol>
    <p class="tip">⚠️ Com a ancoragem ligada, o Windows pode usar a internet do celular (dados móveis). Se o PC também está no Wi-Fi ou no cabo de rede, normalmente ele continua usando a rede de casa.</p>
    <p><b>Jeito 2: ADB (só Android, não usa a internet do celular)</b></p>
    <ol>
      <li>No celular, ative as <b>Opções do desenvolvedor</b>: Configurações → Sobre o telefone → toque 7 vezes em <b>Número da versão</b> (em alguns, "Informações do software").</li>
      <li>Em Configurações → <b>Opções do desenvolvedor</b>, ligue <b>Depuração USB</b>.</li>
      <li>Em ⚙ → Celular, confira se <b>Jeito 2, ADB</b> está marcado (vem ligado). Se aparecer "ADB não foi encontrado", clique em <b>Baixar o ADB</b> (programa oficial do Google, só uma vez).</li>
      <li>Ligue o cabo. No celular aparece <b>"Permitir depuração USB?"</b>: marque "Sempre permitir deste computador" e toque em <b>Permitir</b>.</li>
      <li>Quando aparecer <b>✅ Conectado pelo cabo</b>, escaneie o QR code (o endereço começa com 127.0.0.1). Funciona enquanto o cabo estiver ligado e o StreamDeck LP aberto.</li>
    </ol>
    <p class="tip">Se não conectar: troque o cabo (alguns cabos só carregam), e no aviso do Android sobre o USB escolha "Transferência de arquivos".</p>
    <p>Todas as teclas tocadas no celular executam <b>no PC</b>, igual ao painel do computador.</p>
    <h4>App para Android</h4>
    <p>Em vez do navegador, dá para usar o <b>app StreamDeck LP</b> no Android: abre em tela cheia, guarda os PCs e conecta sozinho.</p>
    <ol>
      <li>Abra o painel no navegador do celular (pelo QR code) e toque em <b>📲 Baixar o app StreamDeck LP para Android</b>. Ou copie o arquivo <b>StreamDeckLP.apk</b> para o celular.</li>
      <li>Abra o arquivo baixado. Se o Android pedir, permita <b>instalar apps desta fonte</b> e toque em <b>Instalar</b>. (Se aparecer o aviso do Play Protect, toque em "Mais detalhes" → "Instalar mesmo assim": o app não vem da Play Store.)</li>
      <li><b>Pelo cabo USB</b>: com o ADB ou a ancoragem USB ligados (veja abaixo), o app acha o PC e conecta sozinho, sem digitar nada.</li>
      <li><b>Pelo Wi-Fi</b>: toque em <b>Procurar o PC no Wi-Fi</b> ou digite o <b>Endereço</b> e o <b>Código</b> que aparecem em ⚙ → Celular → <b>App Android</b>. O app guarda o PC e, nas próximas vezes, conecta sozinho.</li>
      <li>No painel, o botão <b>voltar</b> do Android fecha a tela aberta (notas, atalhos, tela do PC) e depois volta para a lista de PCs.</li>
    </ol>
    <h4>Tudo pelo celular</h4>
    <ul>
      <li>As teclas aparecem no celular com os <b>mesmos ícones</b> do PC (cena Windows, cenas de programa, captura, mídia...).</li>
      <li><b>🔗</b> faz o celular <b>acompanhar a cena do PC</b>: abriu o CorelDRAW no PC, o celular troca para a cena dele. Toque de novo para escolher a cena você mesmo.</li>
      <li><b>⌨</b> abre os <b>atalhos do programa em uso no PC</b>, com pesquisa. Toque num atalho para usar.</li>
      <li>Tecla de <b>Bloco de notas</b>: abre as notas no PC.</li>
      <li>Tecla <b>Pesquisar atalhos</b>: abre a pesquisa de atalhos no PC. No celular, use o botão <b>⌨</b> lá em cima.</li>
      <li><b>👤</b> troca o <b>perfil</b> (aparece quando você tem mais de um).</li>
      <li>As cenas de programas ficam depois de um risquinho nas abas.</li>
    </ul>
    <h4>Senha</h4>
    <ol>
      <li>Em <b>⚙ Configurações → Celular</b>, digite uma senha em <b>Senha para o celular</b> e clique em <b>Salvar senha</b>.</li>
      <li>No celular, ao abrir o painel, aparece <b>🔒 Digite a senha do computador</b>. Depois de entrar, o celular fica lembrado por 30 dias.</li>
      <li>Trocar ou tirar a senha desconecta todos os celulares. Depois de 5 senhas erradas, o acesso fica bloqueado por 1 minuto.</li>
    </ol>
    <h4>Ver e controlar a tela do PC pelo celular</h4>
    <ol>
      <li>Em <b>⚙ Configurações → Celular</b>, marque <b>Permitir ver e controlar a tela do PC pelo celular</b>. Vem desligado.</li>
      <li>No celular, abra o painel pelo QR code e toque em <b>🖥</b> lá em cima.</li>
      <li>Escolha a tela: com mais de um monitor aparecem <b>🖥 1</b>, <b>🖥 2</b>... (um botão para cada tela do PC). Ou escolha <b>🗔 Programa</b> para ver só o programa que estava em uso.</li>
      <li>A <b>setinha branca</b> mostra onde está o mouse do PC.</li>
    </ol>
    <ul>
      <li><b>Arrastar um dedo</b> em qualquer lugar da tela do celular = o mouse do PC anda junto, como num touchpad (a setinha branca mostra onde ele está).</li>
      <li>Tocar <b>em cima da imagem</b> clica naquele ponto. Tocar <b>na faixa preta</b> clica onde o mouse já está.</li>
      <li><b>Um toque</b> = clique (seleciona). <b>Dois toques</b> = duplo clique (abre). <b>Segurar parado</b> = botão direito (menu de opções).</li>
      <li><b>Arrastar segurando o botão</b> (mover um objeto, selecionar uma área): toque uma vez e logo em seguida toque de novo e arraste. Ou ligue o <b>🖱</b> lá em cima, e aí todo arrastar segura o botão.</li>
      <li><b>Pinça com dois dedos</b> = zoom na imagem. Com zoom, dois dedos movem a imagem. O botão <b>1×</b> volta ao normal.</li>
      <li><b>Dois dedos para cima/baixo</b> (sem zoom) ou <b>▲ ▼</b> = rolar.</li>
      <li><b>⌨</b> abre o teclado: digite e toque em Enviar. Tem também Enter, ⌫, Esc, setas e Ctrl+Z/C/V/S/A.</li>
    </ul>
    <p class="tip">🔒 Só funciona com o código do QR code e na mesma rede Wi-Fi. Enquanto o celular estiver vendo a tela, aparece <b>📱 Tela no celular</b> em vermelho na barra do PC. Clique nele para desligar na hora.</p>` },

  { id: 'atualizar', icon: '⬆', title: 'Atualizar o programa', html: `
    <p><b>Jeito fácil (pela internet):</b></p>
    <ol>
      <li>Quando sair versão nova, o programa avisa sozinho em poucos minutos: aparece um aviso do Windows perto do relógio e um botão verde <b>⬆ Atualizar</b> na barra de cima. Clique no aviso ou no botão e depois em <b>Sim</b>.</li>
      <li>Ou abra ⚙ → <b>Atualização</b> → <b>Procurar atualização agora</b>.</li>
      <li>Ele baixa, instala e pergunta se pode reiniciar.</li>
    </ol>
    <p><b>Sem internet:</b> baixe o arquivo <b>.zip</b> da nova versão e use ⚙ → <b>Atualização</b> → <b>Instalar atualização de um arquivo .zip…</b>.</p>
    <p>Suas teclas e configurações continuam salvas. A versão portátil (.exe único) não se atualiza sozinha: use a versão instalada ou a versão em pasta.</p>` },

  { id: 'backup', icon: '💾', title: 'Backup e outro computador', html: `
    <ul>
      <li>⚙ → <b>Exportar configuração…</b>: salva todas as teclas, cenas e temas num arquivo .json.</li>
      <li>No outro computador (ou depois de formatar): ⚙ → <b>Importar configuração…</b> e escolha o arquivo.</li>
      <li><b>Iniciar junto com o Windows</b>: ⚙ → Programa.</li>
    </ul>
    <h4>Cópias automáticas</h4>
    <p>O programa guarda sozinho uma cópia da configuração ao abrir, a cada hora, antes de atualizar, e sempre que muitas teclas somem de uma vez. Ficam as 30 mais novas.</p>
    <ol>
      <li>⚙ → <b>Backup</b> → em <b>Cópias automáticas</b>, escolha a data (aparece quantas teclas tinha).</li>
      <li>Clique em <b>Restaurar esta cópia</b>. A configuração de agora também fica guardada, então dá para voltar.</li>
    </ol>
    <p class="tip">Se o arquivo de configuração estragar, o programa volta sozinho a última cópia e avisa.</p>
    <p class="tip">💡 Os caminhos de programas e pastas precisam existir no outro computador.</p>` },

  { id: 'teclado', icon: '⌨', title: 'Atalhos do painel', html: `
    <table>
      <tr><td><kbd>F1</kbd></td><td>Abrir esta ajuda</td></tr>
      <tr><td><kbd>F2</kbd></td><td>Ligar/desligar o modo edição</td></tr>
      <tr><td><kbd>Ctrl</kbd>+<kbd>1</kbd>…<kbd>9</kbd></td><td>Ir para a cena</td></tr>
      <tr><td><kbd>PageUp</kbd> / <kbd>PageDown</kbd></td><td>Cena anterior / próxima</td></tr>
      <tr><td>Roda do mouse</td><td>Trocar de cena</td></tr>
      <tr><td><kbd>Ctrl</kbd>+roda ou <kbd>Ctrl</kbd>+<kbd>+</kbd>/<kbd>-</kbd></td><td>Tamanho das teclas</td></tr>
      <tr><td><kbd>Ctrl</kbd>+<kbd>Enter</kbd></td><td>Salvar a tecla (no editor)</td></tr>
      <tr><td><kbd>Esc</kbd></td><td>Fechar janelas / sair do modo edição</td></tr>
      <tr><td><kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>D</kbd></td><td>Mostrar/esconder o painel (de qualquer lugar)</td></tr>
    </table>
    <p class="tip">💡 Os atalhos do painel funcionam com o painel selecionado. Com "Não roubar o foco" ligado, clique primeiro na barra de cima do painel.</p>` },

  { id: 'problemas', icon: '🛠', title: 'Problemas comuns', html: `
    <h4>A tecla de atalho/texto não funciona</h4>
    <p>Clique primeiro no programa e depois na tecla. Confira em ⚙ se <b>Não roubar o foco</b> está ligado.</p>
    <h4>O programa não abre</h4>
    <p>Use <b>Testar</b> no editor. Se aparecer "não encontrado", o programa mudou de lugar: escolha de novo na lista ou em Procurar….</p>
    <h4>O painel sumiu</h4>
    <p>Ele está escondido perto do relógio do Windows (clique no ícone colorido) ou aperte <kbd>Ctrl</kbd>+<kbd>Alt</kbd>+<kbd>D</kbd>.</p>
    <h4>O celular não conecta</h4>
    <p>Confira se estão no mesmo Wi-Fi e se o Windows permitiu o acesso. Se precisar, libere o StreamDeck LP em "Firewall do Windows → Permitir um app".</p>
    <h4>A cena não troca sozinha</h4>
    <p>Confira o nome do programa vinculado em ⚙ (use o <b>+ ativo</b>) e se a opção de trocar sozinho está marcada.</p>` }
];

// Qual tutorial abrir para cada tipo de tecla
window.HELP_FOR_TYPE = {
  program: 'program', folder: 'folder', file: 'folder', site: 'folder', command: 'command', multi: 'multi',
  hotkey: 'hotkey', text: 'text', media: 'media', winaction: 'winaction', macro: 'macro', scene: 'scenekey', screenshot: 'captura', notes: 'notas'
};
