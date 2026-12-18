/* StreamDeck LP - ícones e símbolos das teclas (usado no PC, no servidor do celular e no celular) */
var MEDIA_EMO = { playpause: '⏯', next: '⏭', prev: '⏮', stop: '⏹', volup: '🔊', voldown: '🔉', mute: '🔇' };
var WIN_EMO = { desktop: '🖥', explorer: '📁', downloads: '⬇', documents: '📄', pictures: '🖼', recycle: '🗑', settings: '⚙', taskmgr: '📊', taskview: '🗔', run: '▶', snip: '✂', clipboard: '📋', emoji: '😀', calc: '🧮', notepad: '🗒', lock: '🔒', tile: '▦', tileonce: '◫', newfolder: '🗂', copy: '⎘', paste: '📥', cut: '✀', undo: '↶', redo: '↷', selectall: '▣', del: '⌫', rename: '✎' };
var TYPE_EMO = { scene: '⇄', hotkey: '⌨', text: '✍', macro: '⚡', screenshot: '📸', notes: '📝', searchsc: '🔍', multi: '📚', command: '▶' };
var SC_ICON_RULES = [
  [/pesquisar atalhos/, 'search'], [/\balca\b|\balcas\b/, 'chinela-alça'], [/solado/, 'chinela-solado'], [/chinela|sandalia/, 'chinela'], [/^windows$/, 'app-window'],
  [/selecao direta/, 'mouse-pointer-2'], [/^selecao|^mover$/, 'mouse-pointer-2'], [/forma \(nos\)|converter em curvas|unir pontos|caminho composto/, 'spline'],
  [/^zoom$|aproximar/, 'zoom-in'], [/afastar/, 'zoom-out'], [/mao livre|lapis/, 'pencil'], [/^mao/, 'hand'],
  [/midia artistica|^pincel$|pincel de bolhas/, 'brush'], [/pincel de recuperacao/, 'bandage'], [/carimbo/, 'stamp'],
  [/retangulo|letreiro/, 'square'], [/elipse/, 'circle'], [/poligono/, 'pentagon'], [/espiral/, 'loader'], [/papel grafico|^grade$/, 'grid-3x3'],
  [/formatar caracteres/, 'case-sensitive'], [/editar texto/, 'text-cursor-input'], [/converter texto/, 'type'], [/inserir caractere/, 'omega'],
  [/^texto$/, 'type'], [/preenchimento de malha/, 'grid-2x2'], [/preenchimento interativo|degrade|balde|editar preenchimento|^preencher$/, 'paint-bucket'],
  [/borracha/, 'eraser'], [/desenho inteligente|seleção rapida|selecao rapida|varinha/, 'wand-sparkles'], [/laco/, 'lasso'], [/^corte$|tesoura/, 'scissors'],
  [/conta-gotas/, 'pipette'], [/^caneta$|caneta de contorno/, 'pen-tool'], [/formas|criador de formas/, 'shapes'], [/mesclagem/, 'blend'],
  [/novo documento|^novo$|nova janela/, 'file-plus'], [/^abrir$/, 'folder-open'], [/salvar como|salvar uma copia/, 'save-all'], [/^salvar/, 'save'],
  [/importar/, 'file-input'], [/exportar|salvar para web/, 'file-output'], [/imprimir/, 'printer'], [/fechar/, 'x'],
  [/desfazer/, 'undo-2'], [/refazer/, 'redo-2'], [/recortar/, 'scissors'], [/copiar formatacao/, 'paintbrush'], [/colar formatacao/, 'paintbrush-vertical'],
  [/copiar/, 'copy'], [/colar/, 'clipboard-paste'], [/duplicar/, 'copy-plus'], [/excluir|lixeira/, 'trash-2'],
  [/selecionar tudo/, 'square-dashed-mouse-pointer'], [/desmarcar/, 'square-dashed'], [/inverter selecao/, 'arrow-left-right'], [/selecionar novamente/, 'repeat'],
  [/repetir|transformar novamente/, 'repeat'], [/propriedades/, 'info'], [/opcoes|preferencias|configurac/, 'settings'],
  [/desagrupar/, 'ungroup'], [/agrupar/, 'group'], [/combinar/, 'combine'], [/separar/, 'split'], [/contorno em objeto|criar contornos/, 'square-dashed'],
  [/para a frente da camada|trazer para frente/, 'bring-to-front'], [/para tras da camada|enviar para tras/, 'send-to-back'],
  [/um para a frente|avancar$/, 'arrow-up-from-line'], [/um para tras|recuar/, 'arrow-down-to-line'],
  [/posicao/, 'move'], [/girar/, 'rotate-cw'], [/escala|refletir/, 'flip-horizontal-2'], [/tamanho da imagem|tamanho da tela|: tamanho/, 'scaling'],
  [/alinhar e distribuir/, 'align-center-horizontal'], [/alinhar a esquerda/, 'align-horizontal-justify-start'], [/alinhar a direita/, 'align-horizontal-justify-end'],
  [/alinhar no topo/, 'align-vertical-justify-start'], [/alinhar embaixo/, 'align-vertical-justify-end'], [/centralizar na horizontal/, 'align-center-horizontal'],
  [/centralizar na vertical/, 'align-center-vertical'], [/centralizar na pagina/, 'crosshair'],
  [/cor do contorno|cor do preenchimento|cores padrao|trocar cores/, 'palette'], [/envelope/, 'mail'], [/contorno \(efeito\)/, 'circle-dot'], [/lente/, 'search'],
  [/zoom em todos|ajustar/, 'scan'], [/zoom na pagina|100%|zoom normal/, 'file'], [/zoom no selecionado/, 'scan-search'], [/tela cheia|visualizar em tela/, 'maximize'],
  [/ajuda/, 'circle-help'], [/mascara/, 'eye-off'], [/nova camada|camada via copia/, 'layers'], [/mesclar|carimbar/, 'merge'], [/painel camadas/, 'layers-2'],
  [/niveis|curvas/, 'contrast'], [/matiz|equilibrio|dessaturar|inverter cores/, 'droplets'], [/dissolver/, 'droplets'], [/reguas/, 'ruler'], [/guias/, 'grid'],
  [/bloquear/, 'lock'], [/desbloquear/, 'unlock'], [/ocultar/, 'eye-off'], [/mostrar tudo/, 'eye'], [/modo contorno/, 'scan-line'], [/prancheta/, 'app-window'],
  [/transformacao livre/, 'scaling'], [/negrito/, 'bold'], [/italico/, 'italic'], [/sublinhado/, 'underline'], [/^centralizar$/, 'align-center'],
  [/alinhar a esquerda/, 'align-left'], [/justificar/, 'align-justify'], [/aumentar fonte/, 'a-arrow-up'], [/diminuir fonte/, 'a-arrow-down'],
  [/limpar formatacao/, 'remove-formatting'], [/espaco/, 'wrap-text'], [/localizar|pesquisar/, 'search'], [/substituir/, 'replace'], [/inserir link/, 'link'],
  [/quebra de pagina/, 'file-text'], [/ortografia/, 'spell-check'], [/inicio do documento/, 'arrow-up-to-line'], [/fim do documento/, 'arrow-down-to-line'],
  [/editar celula/, 'pencil-line'], [/formatar celulas/, 'table'], [/soma/, 'sigma'], [/data/, 'calendar'], [/hora/, 'clock'], [/nova linha na celula/, 'wrap-text'],
  [/preencher|preenchimento relampago/, 'paint-bucket'], [/referencia absoluta|moeda/, 'dollar-sign'], [/porcentagem/, 'percent'], [/filtro/, 'filter'],
  [/criar tabela/, 'table'], [/inserir linhas/, 'plus'], [/excluir linhas/, 'minus'], [/selecionar coluna/, 'columns-3'], [/selecionar linha/, 'rows-3'],
  [/proxima planilha|proxima aba/, 'arrow-right'], [/planilha anterior|aba anterior/, 'arrow-left'], [/nova planilha/, 'sheet'], [/grafico/, 'chart-column'],
  [/nova aba/, 'plus'], [/reabrir aba/, 'history'], [/janela anonima/, 'eye-off'], [/barra de endereco/, 'globe'], [/recarregar|atualizar/, 'refresh-cw'],
  [/^voltar$/, 'arrow-left'], [/^avancar$/, 'arrow-right'], [/favoritar/, 'star'], [/historico/, 'history'], [/downloads/, 'download'],
  [/limpar dados/, 'brush-cleaning'], [/nova pasta/, 'folder-plus'], [/renomear/, 'pencil-line'], [/subir uma pasta/, 'arrow-up'],
  [/painel de visualizacao/, 'panel-right'], [/icones/, 'layout-grid'], [/^lista$/, 'list'], [/detalhes/, 'layout-list'],
  [/excluir sem lixeira/, 'trash-2'], [/fechar janela/, 'x']
];
var normTxt = function (t) { return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); };
function scIconNameShared(label) {
  var n = normTxt(label);
  for (var i = 0; i < SC_ICON_RULES.length; i++) if (SC_ICON_RULES[i][0].test(n)) return SC_ICON_RULES[i][1];
  return null;
}
if (typeof module !== 'undefined' && module.exports) module.exports = { MEDIA_EMO: MEDIA_EMO, WIN_EMO: WIN_EMO, TYPE_EMO: TYPE_EMO, SC_ICON_RULES: SC_ICON_RULES, scIconName: scIconNameShared };
