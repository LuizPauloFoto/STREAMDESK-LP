/* StreamDeck LP - atalhos padrão dos programas mais usados.
   Formato do atalho: Control+Shift+S, Alt+F9, F10, etc. */
'use strict';

window.SHORTCUTS = [
  {
    id: 'corel', name: 'CorelDRAW', match: ['coreldrw', 'corel'],
    groups: [
      { name: 'Ferramentas', items: [
        ['Seleção (alternar)', 'Space'], ['Forma (nós)', 'F10'], ['Zoom', 'Z'], ['Mão (mover a vista)', 'H'],
        ['Mão livre', 'F5'], ['Mídia artística', 'I'], ['Retângulo', 'F6'], ['Elipse', 'F7'], ['Polígono', 'Y'],
        ['Espiral', 'A'], ['Papel gráfico', 'D'], ['Texto', 'F8'], ['Preenchimento interativo', 'G'],
        ['Preenchimento de malha', 'M'], ['Borracha', 'X'], ['Desenho inteligente', 'Shift+S']
      ] },
      { name: 'Arquivo', items: [
        ['Novo documento', 'Control+N'], ['Abrir', 'Control+O'], ['Salvar', 'Control+S'], ['Salvar como', 'Control+Shift+S'],
        ['Importar', 'Control+I'], ['Exportar', 'Control+E'], ['Imprimir', 'Control+P'], ['Fechar documento', 'Control+F4']
      ] },
      { name: 'Editar', items: [
        ['Desfazer', 'Control+Z'], ['Refazer', 'Control+Shift+Z'], ['Recortar', 'Control+X'], ['Copiar', 'Control+C'],
        ['Colar', 'Control+V'], ['Duplicar', 'Control+D'], ['Excluir', 'Delete'], ['Selecionar tudo (com a Seleção)', 'Control+A'],
        ['Repetir última ação', 'Control+R'], ['Propriedades do objeto', 'Alt+Enter'], ['Opções / Preferências', 'Control+J']
      ] },
      { name: 'Organizar', items: [
        ['Agrupar', 'Control+G'], ['Desagrupar', 'Control+U'], ['Combinar', 'Control+L'], ['Separar (quebrar)', 'Control+K'],
        ['Converter em curvas', 'Control+Q'], ['Contorno em objeto', 'Control+Shift+Q'],
        ['Para a frente da camada', 'Shift+PageUp'], ['Para trás da camada', 'Shift+PageDown'],
        ['Um para a frente', 'Control+PageUp'], ['Um para trás', 'Control+PageDown'],
        ['Transformar: posição', 'Alt+F7'], ['Transformar: girar', 'Alt+F8'], ['Transformar: escala e espelho', 'Alt+F9'], ['Transformar: tamanho', 'Alt+F10'],
        ['Alinhar e distribuir', 'Control+Shift+A']
      ] },
      { name: 'Alinhar (com 2+ objetos selecionados)', items: [
        ['Alinhar à esquerda', 'L'], ['Alinhar à direita', 'R'], ['Alinhar no topo', 'T'], ['Alinhar embaixo', 'B'],
        ['Centralizar na horizontal', 'E'], ['Centralizar na vertical', 'C'], ['Centralizar na página', 'P']
      ] },
      { name: 'Texto', items: [
        ['Formatar caracteres', 'Control+T'], ['Editar texto', 'Control+Shift+T'], ['Converter texto artístico/parágrafo', 'Control+F8'],
        ['Inserir caractere (glifos)', 'Control+F11']
      ] },
      { name: 'Efeitos e contorno', items: [
        ['Caneta de contorno', 'F12'], ['Cor do contorno', 'Shift+F12'], ['Editar preenchimento', 'F11'], ['Cor do preenchimento', 'Shift+F11'],
        ['Envelope', 'Control+F7'], ['Contorno (efeito)', 'Control+F9'], ['Lente', 'Alt+F3']
      ] },
      { name: 'Visualizar', items: [
        ['Zoom em todos os objetos', 'F4'], ['Zoom na página', 'Shift+F4'], ['Zoom no selecionado', 'Shift+F2'], ['Afastar zoom', 'F3'],
        ['Visualizar em tela cheia', 'F9'], ['Ajuda', 'F1']
      ] }
    ]
  },
  {
    id: 'photoshop', name: 'Photoshop', match: ['photoshop'],
    groups: [
      { name: 'Ferramentas', items: [
        ['Mover', 'V'], ['Letreiro (seleção)', 'M'], ['Laço', 'L'], ['Seleção rápida / Varinha', 'W'], ['Corte', 'C'], ['Conta-gotas', 'I'],
        ['Pincel de recuperação', 'J'], ['Pincel', 'B'], ['Carimbo', 'S'], ['Borracha', 'E'], ['Degradê / Balde', 'G'],
        ['Texto', 'T'], ['Caneta', 'P'], ['Formas', 'U'], ['Mão', 'H'], ['Zoom', 'Z'],
        ['Cores padrão (preto/branco)', 'D'], ['Trocar cores', 'X'], ['Máscara rápida', 'Q'],
        ['Diminuir pincel', '['], ['Aumentar pincel', ']']
      ] },
      { name: 'Arquivo', items: [
        ['Novo', 'Control+N'], ['Abrir', 'Control+O'], ['Salvar', 'Control+S'], ['Salvar como', 'Control+Shift+S'],
        ['Exportar como', 'Control+Alt+Shift+W'], ['Salvar para web (legado)', 'Control+Alt+Shift+S'], ['Imprimir', 'Control+P'], ['Fechar', 'Control+W']
      ] },
      { name: 'Editar', items: [
        ['Desfazer', 'Control+Z'], ['Refazer', 'Control+Shift+Z'], ['Transformação livre', 'Control+T'], ['Preencher', 'Shift+F5'],
        ['Copiar mesclado', 'Control+Shift+C'], ['Colar no lugar', 'Control+Shift+V']
      ] },
      { name: 'Seleção', items: [
        ['Selecionar tudo', 'Control+A'], ['Desmarcar', 'Control+D'], ['Selecionar novamente', 'Control+Shift+D'], ['Inverter seleção', 'Control+Shift+I']
      ] },
      { name: 'Camadas', items: [
        ['Nova camada', 'Control+Shift+N'], ['Camada via cópia', 'Control+J'], ['Mesclar para baixo', 'Control+E'], ['Mesclar visíveis', 'Control+Shift+E'],
        ['Carimbar visíveis (nova camada)', 'Control+Alt+Shift+E'], ['Agrupar camadas', 'Control+G'], ['Desagrupar camadas', 'Control+Shift+G'],
        ['Máscara de corte', 'Control+Alt+G'], ['Painel Camadas', 'F7']
      ] },
      { name: 'Imagem e ajustes', items: [
        ['Níveis', 'Control+L'], ['Curvas', 'Control+M'], ['Matiz/Saturação', 'Control+U'], ['Equilíbrio de cores', 'Control+B'],
        ['Dessaturar', 'Control+Shift+U'], ['Inverter cores', 'Control+I'], ['Tamanho da imagem', 'Control+Alt+I'], ['Tamanho da tela', 'Control+Alt+C'],
        ['Dissolver (Liquify)', 'Control+Shift+X']
      ] },
      { name: 'Visualizar', items: [
        ['Ajustar na tela', 'Control+0'], ['100%', 'Control+1'], ['Aproximar', 'Control+Plus'], ['Afastar', 'Control+Minus'],
        ['Réguas', 'Control+R'], ['Grade', "Control+'"], ['Guias', 'Control+;']
      ] }
    ]
  },
  {
    id: 'illustrator', name: 'Illustrator', match: ['illustrator'],
    groups: [
      { name: 'Ferramentas', items: [
        ['Seleção', 'V'], ['Seleção direta', 'A'], ['Caneta', 'P'], ['Texto', 'T'], ['Retângulo', 'M'], ['Elipse', 'L'],
        ['Pincel', 'B'], ['Pincel de bolhas', 'Shift+B'], ['Lápis', 'N'], ['Girar', 'R'], ['Refletir', 'O'], ['Escala', 'S'],
        ['Transformação livre', 'E'], ['Conta-gotas', 'I'], ['Degradê', 'G'], ['Criador de formas', 'Shift+M'], ['Mesclagem', 'W'],
        ['Tesoura', 'C'], ['Borracha', 'Shift+E'], ['Prancheta', 'Shift+O'], ['Mão', 'H'], ['Zoom', 'Z']
      ] },
      { name: 'Arquivo', items: [
        ['Novo', 'Control+N'], ['Abrir', 'Control+O'], ['Salvar', 'Control+S'], ['Salvar como', 'Control+Shift+S'], ['Salvar uma cópia', 'Control+Alt+S'],
        ['Exportar para telas', 'Control+Alt+E'], ['Imprimir', 'Control+P']
      ] },
      { name: 'Editar', items: [
        ['Desfazer', 'Control+Z'], ['Refazer', 'Control+Shift+Z'], ['Colar na frente', 'Control+F'], ['Colar atrás', 'Control+B'],
        ['Colar no lugar', 'Control+Shift+V'], ['Transformar novamente', 'Control+D']
      ] },
      { name: 'Objeto', items: [
        ['Agrupar', 'Control+G'], ['Desagrupar', 'Control+Shift+G'], ['Bloquear', 'Control+2'], ['Desbloquear tudo', 'Control+Alt+2'],
        ['Ocultar', 'Control+3'], ['Mostrar tudo', 'Control+Alt+3'], ['Máscara de corte', 'Control+7'], ['Liberar máscara', 'Control+Alt+7'],
        ['Caminho composto', 'Control+8'], ['Unir pontos', 'Control+J'], ['Criar contornos (texto em curvas)', 'Control+Shift+O'],
        ['Trazer para frente', 'Control+Shift+]'], ['Avançar', 'Control+]'], ['Recuar', 'Control+['], ['Enviar para trás', 'Control+Shift+[']
      ] },
      { name: 'Visualizar', items: [
        ['Modo contorno', 'Control+Y'], ['Réguas', 'Control+R'], ['Ajustar prancheta', 'Control+0'], ['Ajustar todas', 'Control+Alt+0'],
        ['Aproximar', 'Control+Plus'], ['Afastar', 'Control+Minus']
      ] }
    ]
  },
  {
    id: 'word', name: 'Word', match: ['winword'],
    groups: [
      { name: 'Formatação', items: [
        ['Negrito', 'Control+B'], ['Itálico', 'Control+I'], ['Sublinhado', 'Control+U'], ['Centralizar', 'Control+E'],
        ['Alinhar à esquerda', 'Control+L'], ['Alinhar à direita', 'Control+R'], ['Justificar', 'Control+J'],
        ['Aumentar fonte', 'Control+Shift+Period'], ['Diminuir fonte', 'Control+Shift+Comma'], ['Limpar formatação', 'Control+Space'],
        ['Copiar formatação', 'Control+Shift+C'], ['Colar formatação', 'Control+Shift+V'],
        ['Espaço simples', 'Control+1'], ['Espaço 1,5', 'Control+5'], ['Espaço duplo', 'Control+2']
      ] },
      { name: 'Documento', items: [
        ['Novo', 'Control+N'], ['Abrir', 'Control+O'], ['Salvar', 'Control+S'], ['Salvar como', 'F12'], ['Imprimir', 'Control+P'],
        ['Localizar', 'Control+F'], ['Substituir', 'Control+H'], ['Inserir link', 'Control+K'], ['Quebra de página', 'Control+Enter'],
        ['Ortografia', 'F7'], ['Desfazer', 'Control+Z'], ['Refazer', 'Control+Y'], ['Início do documento', 'Control+Home'], ['Fim do documento', 'Control+End']
      ] }
    ]
  },
  {
    id: 'excel', name: 'Excel', match: ['excel'],
    groups: [
      { name: 'Células', items: [
        ['Editar célula', 'F2'], ['Formatar células', 'Control+1'], ['Soma automática', 'Alt+='], ['Data de hoje', 'Control+;'],
        ['Hora atual', 'Control+Shift+;'], ['Nova linha na célula', 'Alt+Enter'], ['Preencher para baixo', 'Control+D'],
        ['Preencher à direita', 'Control+R'], ['Preenchimento relâmpago', 'Control+E'], ['Referência absoluta ($)', 'F4'],
        ['Formato moeda', 'Control+Shift+4'], ['Formato porcentagem', 'Control+Shift+5']
      ] },
      { name: 'Planilha', items: [
        ['Filtro', 'Control+Shift+L'], ['Criar tabela', 'Control+T'], ['Inserir linhas/colunas', 'Control+Plus'], ['Excluir linhas/colunas', 'Control+Minus'],
        ['Selecionar coluna', 'Control+Space'], ['Selecionar linha', 'Shift+Space'], ['Próxima planilha', 'Control+PageDown'],
        ['Planilha anterior', 'Control+PageUp'], ['Nova planilha', 'Shift+F11'], ['Criar gráfico', 'F11'],
        ['Salvar', 'Control+S'], ['Salvar como', 'F12'], ['Imprimir', 'Control+P'], ['Localizar', 'Control+F'], ['Substituir', 'Control+H']
      ] }
    ]
  },
  {
    id: 'browser', name: 'Navegador', match: ['chrome', 'msedge', 'firefox', 'opera', 'brave'],
    groups: [
      { name: 'Abas e janelas', items: [
        ['Nova aba', 'Control+T'], ['Fechar aba', 'Control+W'], ['Reabrir aba fechada', 'Control+Shift+T'], ['Próxima aba', 'Control+Tab'],
        ['Aba anterior', 'Control+Shift+Tab'], ['Nova janela', 'Control+N'], ['Janela anônima', 'Control+Shift+N']
      ] },
      { name: 'Navegação', items: [
        ['Barra de endereço', 'Control+L'], ['Recarregar', 'F5'], ['Voltar', 'Alt+Left'], ['Avançar', 'Alt+Right'],
        ['Localizar na página', 'Control+F'], ['Favoritar página', 'Control+D'], ['Histórico', 'Control+H'], ['Downloads', 'Control+J'],
        ['Imprimir', 'Control+P'], ['Aproximar', 'Control+Plus'], ['Afastar', 'Control+Minus'], ['Zoom normal', 'Control+0'],
        ['Tela cheia', 'F11'], ['Limpar dados de navegação', 'Control+Shift+Delete']
      ] }
    ]
  },
  {
    id: 'explorer', name: 'Explorador de Arquivos', match: ['explorer'],
    groups: [
      { name: 'Pastas e arquivos', items: [
        ['Nova pasta', 'Control+Shift+N'], ['Renomear', 'F2'], ['Subir uma pasta', 'Alt+Up'], ['Voltar', 'Alt+Left'],
        ['Propriedades', 'Alt+Enter'], ['Barra de endereço', 'Control+L'], ['Pesquisar', 'Control+E'], ['Nova janela', 'Control+N'],
        ['Painel de visualização', 'Alt+P'], ['Selecionar tudo', 'Control+A'], ['Excluir', 'Delete'], ['Excluir sem lixeira', 'Shift+Delete'],
        ['Copiar', 'Control+C'], ['Colar', 'Control+V'], ['Desfazer', 'Control+Z'], ['Atualizar', 'F5']
      ] },
      { name: 'Modo de exibição', items: [
        ['Ícones extra grandes', 'Control+Shift+1'], ['Ícones grandes', 'Control+Shift+2'], ['Ícones médios', 'Control+Shift+3'],
        ['Lista', 'Control+Shift+5'], ['Detalhes', 'Control+Shift+6']
      ] }
    ]
  }
];

// Atalhos que funcionam em quase todo programa
window.SHORTCUTS_GENERIC = { name: 'Comuns (quase todo programa)', items: [
  ['Copiar', 'Control+C'], ['Colar', 'Control+V'], ['Recortar', 'Control+X'], ['Desfazer', 'Control+Z'], ['Refazer', 'Control+Y'],
  ['Salvar', 'Control+S'], ['Imprimir', 'Control+P'], ['Localizar', 'Control+F'], ['Selecionar tudo', 'Control+A'],
  ['Novo', 'Control+N'], ['Abrir', 'Control+O'], ['Fechar janela/programa', 'Alt+F4']
] };
