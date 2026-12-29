# <img src="icones/mare-512.png" width="42" alt=""> Maré de Recompensas

Para jogar agora, [abra o jogo no navegador](https://yanduart.github.io/mare-de-recompensas/). Para jogar com os arquivos deste repositório, abra `index.html` na pasta principal. A versão local funciona offline.

No Windows com Chrome ou Edge, execute `Atualizar.cmd --atalho` para criar **Maré de Recompensas.lnk**. Repita esse comando se mudar a pasta de lugar. Com Python 3 instalado, o atalho usa o iniciador local para salvar em arquivo e abrir o navegador com [reprodução automática de áudio](https://developer.chrome.com/blog/autoplay/).

## Onde fica o progresso

Pelo atalho com Python, o jogo grava o recorde, as vitórias contra o Leviatã, o volume e a opção de som em **`dados/progresso.json`**. A cópia **`dados/progresso.bak.json`** permite recuperar o arquivo principal se ele faltar. Limpar os dados do navegador preserva esses arquivos. Uma partida em andamento não é gravada.

Na primeira abertura sem arquivos, o jogo procura os resultados anteriores no perfil usado pelo atalho. Se estiverem em outro navegador ou perfil, abra a versão anterior, entre na engrenagem do menu e escolha **Progresso → Exportar arquivo**. Na nova versão, use **Progresso → Importar arquivo**. O jogo mantém os maiores valores de recorde e vitórias. Para transferir o jogo a outro PC, leve a pasta `dados` junto.

O iniciador `jogar.py` se comunica apenas com a janela local por uma porta temporária do próprio computador. O serviço encerra após fechar a janela. Se houver falha na gravação, o botão **Progresso** mostra um aviso. Exporte uma cópia antes de sair.

## Celular e tablet

[Abra o jogo no celular](https://yanduart.github.io/mare-de-recompensas/) ou gere o HTML portátil com `python -B testes/portatil.py` e leve `distribuicao/Mare-de-Recompensas.html` para um navegador que aceite arquivos locais. O jogo funciona **somente na horizontal** em celulares e tablets. Ao virar o aparelho para a vertical, o relógio e os inimigos param. A partida continua ao virar de volta. Uma pausa manual continua valendo.

Onde o navegador permite, o jogo solicita tela cheia e [orientação horizontal](https://developer.mozilla.org/en-US/docs/Web/API/ScreenOrientation/lock) ao tocar. Na partida, arraste o pequeno analógico no canto inferior esquerdo ou deslize o dedo pelo mar.

O site, a versão portátil, o [index.html](index.html) aberto diretamente e o atalho sem Python usam o armazenamento do navegador. Para proteger o progresso antes de limpar os dados, use **Progresso → Exportar arquivo** e guarde o JSON no aparelho. O navegador pode pedir um toque para liberar o som.

## Menu, fases e catálogo

No canto inferior esquerdo, clique em [**© Yan Duarte**](previas/galeria.html#creditos) para ver os créditos. No canto inferior direito, passe o mouse sobre o [**Correio**](previas/galeria.html#noticias) para ler as notícias. Clique ou toque na carta para mantê-la aberta. Para fechar qualquer balão, clique fora dele ou pressione **Esc**.

Clique na seta à direita de **Maré de Ouro** ou pressione **→** para visitar a gruta da próxima fase. Para voltar ao menu, use **←**, **Esc** ou o botão **Maré de Ouro** no canto superior esquerdo.

| Fase | Disponibilidade |
| --- | --- |
| 1 · Maré de Ouro | Jogue por dois minutos e sobreviva ao Leviatã. |
| [2 · Maré de Diamante](fase-2/index.html) | Bloqueada e em desenvolvimento. |

Abra **Catálogo** à esquerda, abaixo do recorde. A única recompensa por enquanto é a **Cabeça do Leviatã**. Ela aparece escurecida com um cadeado até a primeira vitória. Sobreviva até **0:00** com pelo menos uma vida para ganhar a recompensa. O contador passa de **0/1** para **1/1** e o catálogo mostra o total de vitórias.

As faíscas revelam a cabeça quando o Leviatã afunda. Você pode pular a animação com **Esc**, **Enter**, **Espaço** ou **Pular**. Com movimento reduzido, o resultado aparece direto. O jogo registra a vitória antes da animação e recupera a recompensa pelo total de vitórias salvas.

| [Antes da vitória](previas/imagens/computador/bloqueado.png) | [Depois da vitória](previas/imagens/computador/trofeu.png) |
| --- | --- |
| ![Cabeça bloqueada](previas/imagens/computador/bloqueado.png) | ![Cabeça conquistada](previas/imagens/computador/trofeu.png) |

Abra o [projeto Maré de Diamante](<fase-2/Maré de Diamante.code-workspace>) no VS Code para trabalhar só na Fase 2. A [tela de desenvolvimento](previas/imagens/computador/diamante.png) também abre diretamente em `fase-2/index.html`. No fundo da gruta aparece a silhueta de um caranguejo gigante. O cadeado continua fechado.

Para assistir sem jogar, abra a [prévia animada](previas/viagem.html). Escolha **Arco** para ver as arraias nadando atrás das colunas ou **Fuga** para acompanhar a chegada do Leviatã e a aparição na janela. O botão **Final** mostra a vitória em poucos segundos. A prévia é silenciosa. Use **Jogar** para começar uma partida normal.

## Abertura

![O submarino cruza a baía ao nascer do sol](previas/imagens/computador/amanhecer.png)

A tela fica preta por dois segundos enquanto o jogo prepara o recife e a música. O primeiro quadro do amanhecer aparece junto com os botões, sincronizado com a [atualização da tela](https://developer.mozilla.org/en-US/docs/Web/API/Window/requestAnimationFrame). A música **Enseada** começa na abertura e continua no menu.

O sol sobe durante 3,8 segundos. Clique em **Mergulhar** ou pressione **Enter** ou **Espaço** para antecipar a descida. O casco cruza a superfície e a câmera desce até o recife em 1,9 segundo. O submarino flutua sobre a barra durante o carregamento e sobe até o lado do título ao chegar a 100%. **Pular** ou **Esc** corta os efeitos. **M** liga e desliga o som durante o carregamento. Recarregue a página com **F5** para rever a cena.

Durante o mergulho, as nuvens, o farol e a espuma junto às ilhas continuam em movimento. A proa toca a água e dispara o som da onda junto com os respingos. As bolhas ficam audíveis quando a hélice submerge. A faixa de mar entre o casco e a costa se estreita. A luz dourada enfraquece aos poucos, a lanterna se acende e o sonar acompanha a flutuação sobre a barra.

[Veja a descida na galeria](previas/galeria.html#descida) ou gere a mixagem localmente com `python -B testes/gravar.py`. Na gravação, o impacto acontece aos 4 segundos. A música baixa para destacar as bolhas e recupera o volume perto do sonar. O tempo de carga varia conforme o computador. O jogo gera as imagens e os sons no navegador e funciona sem as gravações.

![Sonar e barra de carregamento](previas/imagens/computador/mergulho.png)

O jogo prepara o recife antes do amanhecer. Essa etapa vale os primeiros 10% da barra. A composição dos três temas avança a barra até 95%. A renderização do áudio completa o carregamento. Se o áudio falhar ou demorar mais de oito segundos, o menu fica disponível mesmo assim. A contagem da partida só começa ao jogar.

### Como a luz funciona

O navegador executa um programa em **GLSL ES 3.00** pelo WebGL 2. Para cada pixel, ele calcula a distância ao centro do sol. Abaixo do horizonte, combina duas ondas e espalha o reflexo em faixas. O código GLSL está dentro de `sol.glsl.js` para que o jogo possa ser aberto com dois cliques. O Canvas 2D desenha a cena quando o WebGL 2 está indisponível ou o navegador detecta uma limitação grave de desempenho. Com a opção de reduzir movimento do sistema, o amanhecer é estático e mais curto.

Experimente em `amanhecer.js` trocar `h*.174` por `h*.205` no cálculo do raio. Salve e aperte **F5** para ver um sol maior na tela horizontal.

![Menu de Maré de Recompensas](previas/imagens/computador/menu.png)

## Como jogar

Pilote o submarino por **2 minutos** e tente bater seu recorde. Você começa com três vidas. Cada moeda vale 10 pontos. Ao encher as cinco barras azuis, o submarino ganha um escudo que absorve um choque. O escudo não se acumula. Sem ele, esbarrar em uma água-viva, em um peixe-espada ou em uma onda custa uma vida.

**Fique de olho na direita.** O primeiro alerta aparece após 8 segundos de partida. Quando vir o losango com uma exclamação, saia da linha pontilhada. Depois de 0,9 segundo, o peixe-espada investe em linha reta a 2,1 vezes a velocidade das águas-vivas.

## Do recife ao naufrágio

![Arraias, algas e recifes ao longo do caminho](previas/imagens/computador/recife.png)

O submarino passa pelo recife em três planos. A rolagem segue o relógio da partida e independe da direção do submarino. Os corais próximos passam mais rápido que as rochas ao longe. No chão, procure as conchas, os barris, as âncoras, os vasos e a roda de leme. Quando o relógio marca **1:33**, um [arco de pedra](previas/galeria.html#ruinas) passa pelo centro da tela. Esses detalhes, as arraias e os cardumes são inofensivos.

Quando o relógio marca **1:12**, a água escurece e o recife começa a desacelerar. Primeiro surge a silhueta do galeão. Um feixe de luz percorre as velas e o casco, e as escotilhas se iluminam em sequência. Nos últimos cinco segundos antes da luta, o peixe-espada foge primeiro, seguido pelas águas-vivas. Os animais [em fuga](previas/galeria.html#fuga) ficam menores e deixam de causar dano. As moedas continuam disponíveis.

Em **1:00**, a câmera para junto ao galeão. As algas, a bandeira rasgada e os feixes de luz continuam se movendo. As janelas piscam em momentos diferentes. Por volta de **0:57**, um vulto mostra o rosto de esqueleto na janela do meio. Ele reaparece algumas vezes e não interfere na partida. Os cabos da bandeira acompanham a inclinação do mastro, com duas amarrações e uma ponteira de bronze. A pausa congela o cenário e a opção de reduzir movimento do sistema mantém o fundo da luta estático.

![O navio aparece antes da chegada do chefe](previas/imagens/computador/naufragio.png)

Em `oceano.js`, procure a função `percurso`. Para aumentar a velocidade do recife, experimente trocar `44*relogio` por `50*relogio`. Para uma aproximação de oito segundos, troque `Math.min(12,chefe)` por `Math.min(8,chefe)` e ajuste o teste da duração. A opção de reduzir movimento do sistema desliga a rolagem e troca a passagem do feixe de luz por uma mudança gradual de opacidade.

As camadas e os quadros das algas ficam em superfícies reutilizáveis com [OffscreenCanvas](https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas) ou Canvas 2D. A técnica segue as [orientações da MDN para desenho em Canvas](https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas). Tudo funciona offline.

## O chefe do segundo minuto

Quando o relógio marca **1:00**, o Leviatã ocupa o lado direito. A barra vermelha mostra o fôlego restante da baleia. Sobreviva até **0:00** para vencer.

- Ao ouvir o rugido, prepare-se para desviar. As outras criaturas já fugiram.
- A cauda se ergue e as faixas vermelhas marcam a trajetória das ondas. Suba ou desça para sair delas e espere a onda passar antes de voltar.
- A baleia lança até três ondas por golpe. Aproveite os intervalos para coletar moedas e recarregar o escudo.

![O Leviatã preparando uma caudada](previas/imagens/computador/baleia.png)

## Controles

| Ação | Controle |
| --- | --- |
| Começar | Botão Jogar, Enter ou Espaço |
| Pilotar | Analógico de toque, setas, WASD ou arraste com o dedo ou o mouse |
| Pausar e continuar | P, Esc ou botão de pausa |
| Configurações | Engrenagem no canto superior direito |
| Ajustar o volume | Arraste a barra ou use − e + para mudar 10 pontos por vez |
| Ligar ou desligar música e efeitos | M ou botão de som |
| Alternar tela cheia | F ou Tela cheia nas configurações |
| Sair do jogo | No menu principal, abra a engrenagem, escolha Sair do jogo e confirme |

Ao trocar de janela ou aba, a música, o relógio e os inimigos continuam. Você ainda pode perder vidas. O jogo solta as teclas e o arrasto para evitar movimentos involuntários. Quando a tela fica [oculta](https://developer.mozilla.org/en-US/docs/Web/API/Page_Visibility_API), a partida usa um temporizador e dispensa o desenho dos quadros.

Para pausar, pressione **P**, **Esc**, o botão de pausa ou abra as [configurações](previas/imagens/computador/configuracoes.png). **Continuar** retoma a partida. **Voltar ao menu** encerra a partida atual. O volume e o estado de mudo ficam salvos. Reativar o som restaura o último volume usado.

**Sair do jogo** fica na engrenagem do menu principal. Depois da confirmação, o jogo para, libera a tela cheia e tenta fechar a janela do atalho ou a aba aberta diretamente. Em uma aba com histórico, volta à página anterior. Se o navegador [impedir o fechamento](https://developer.mozilla.org/en-US/docs/Web/API/Window/close) e não houver como voltar, o site abre a [página do jogo no GitHub](https://github.com/yanduart/mare-de-recompensas). Na versão offline, você pode fechar a aba manualmente ou voltar ao menu.

## Música

Ao entrar na **Maré de Diamante**, a música dá lugar ao som da gruta. A água corre ao fundo e as gotas e pinças ecoam entre as paredes. A tecla **M** também controla o som ali. Ao voltar para a primeira fase, o eco se dissipa.

O menu toca **Enseada**, um tema original em Web Audio com sinos, teclado e baixo a 96 batidas por minuto. O ciclo de 40 segundos continua ao abrir **Como jogar**. O jogo pede a reprodução automática ao abrir. Se o navegador exigir interação, use **Mergulhar**, **Pular** ou o botão de orientação. O mesmo gesto libera o áudio. O volume e o modo mudo respeitam a última escolha do jogador.

A trilha, os efeitos e a gruta usam a [mesma saída de áudio](interface/audio.js). Ela reforça os sons mais baixos e suaviza os picos quando um golpe se mistura à música. A barra de volume controla o resultado final.

Ao selecionar **Jogar**, o volume de Enseada diminui e começa a trilha da partida. **Correnteza** toca no primeiro minuto a 128 batidas por minuto. No segundo, **Abismo** entra a 144 batidas por minuto. A música para na pausa e continua do mesmo ponto. O botão de som também controla o rugido e os efeitos da cauda.

## Primeiro experimento

Para experimentar um escudo mais fácil de carregar, troque `moedasPorEscudo: 5` por `moedasPorEscudo: 3` em `regras.js`. Salve e recarregue com F5. Para ver o chefe sem esperar, abra a [prévia do Leviatã](previas/viagem.html#leviata).

## Arquivos do projeto

| Caminho | Conteúdo |
| --- | --- |
| `index.html` | Entrada principal do jogo, menu de fases, controles e catálogo |
| `jogar.py`, `dados/` | Iniciador do Windows e progresso salvo na pasta do jogo |
| `interface/` | Orientação, tela cheia, saída de áudio, analógico e gerenciamento de progresso |
| `distribuicao/` | HTML portátil gerado a partir das duas fases |
| `fase-1/jogo.js`, `fase-1/regras.js` | Partida, controles, placar e regras de Maré de Ouro |
| `fase-1/relogio.js` | Atualização do jogo em primeiro e segundo plano |
| `fase-1/arte.js`, `fase-1/estilo.css` | Sprites, logotipo e interface |
| `fase-1/baleia.js`, `fase-1/final.js` | Leviatã, ataques, animação final e recompensa |
| `fase-1/abertura/` | Amanhecer, luz do sol e mergulho |
| `fase-1/cenario/` | Oceano, objetos do recife e galeão |
| `fase-1/audio/` | Trilhas e efeitos sonoros |
| `fase-2/` | Projeto independente da Maré de Diamante, com página, estilos e gruta próprios |
| `apresentacao/` | Capa, logotipo e QR Code do projeto |
| `icones/` | Ícones para navegador, celular e atalho |
| `previas/` | Galeria, demonstração animada e imagens. A pasta local `gravacoes/` recebe os vídeos e o áudio gerados. |
| `testes/` | Testes, simulação e captura das cenas |

## Atualização automática

Dê dois cliques em **Atualizar.cmd** para conferir o atalho, testar o jogo e atualizar a versão portátil e a [galeria](previas/galeria.html). Pelo terminal, use `python -B testes/previas.py` para executar os testes e gerar as versões ou `python -B testes/portatil.py` para gerar apenas o HTML. A atualização usa Python 3, Pillow, Node.js e Chrome ou Edge. Se precisar do Pillow, instale com `python -m pip install Pillow`. Basta um navegador para jogar.

A galeria exibe 24 cenas nos formatos **1280 × 720** e **844 × 390**. A lista fica em `previas/cenas.js`. As imagens em `previas/imagens/` são compartilhadas com este documento. A prévia animada abre o próprio jogo em modo de demonstração.

Para testar sem refazer a galeria, execute `python -B testes/testar.py`. Para conferir as regras, o percurso e o mergulho, use `node --test testes/regras.test.js testes/oceano.test.js testes/abertura.test.js`. Os testes usam perfis temporários do navegador e um relógio simulado. O teste da abertura simula atrasos de imagem e de áudio nos dois formatos de tela. Os testes também simulam o giro e o analógico em celulares e tablets, a importação de resultados antigos e a leitura do arquivo com um perfil limpo. As capturas em formato de celular são feitas no computador.

Para gravar outra prévia da abertura, execute `python -B testes/gravar.py`. Use `python -B testes/gravar.py --gruta` para ouvir um ciclo de 14 segundos do vulto. As gravações usam os efeitos do próprio jogo e terminam com uma redução suave do volume. A exportação em MP3 requer o pacote Python `soundfile` com suporte a MP3.

## Publicação

A cada envio, o [GitHub Actions](.github/workflows/publicar.yml) executa os testes e prepara o site. Na branch `main`, o GitHub Pages só recebe a versão que passou nessas verificações. O [link do jogo](https://yanduart.github.io/mare-de-recompensas/) continua o mesmo.

Para conferir o pacote antes de publicar, execute `python -B testes/publicar.py`. A pasta `distribuicao/site/` reúne a página com as duas fases, o manifesto, os ícones e as imagens de apresentação. O código-fonte fica no repositório. Os arquivos de progresso e o atalho do Windows ficam no seu computador.

## Ideias pesquisadas no GitHub

- [Sunset Shader](https://github.com/nimeshm05/sunset-shader) mostra o uso de GLSL e WebGL 2 para desenhar o céu e o oceano em tempo real.
- [SkyShader](https://github.com/clara-nolan/SkyShader) explora a iluminação do céu em diferentes horários.
- [Preloader de Phaser](https://gist.github.com/zackproser/b82a138ab15e1ae76bac) separa o progresso do carregamento da entrada no menu.
- [Deep Descent](https://github.com/evelo2/Deep-Descent) combina a coleta de tesouros com o tempo limitado de um mergulho.
- [Oceanic](https://github.com/ProximaD/oceanic) usa camadas, peixes e bolhas para dar profundidade à água.
- [HTML5 Platformer](https://github.com/ZeroDayArcade/HTML5_Platformer) mostra como montar um jogo com Canvas e JavaScript puro e abri-lo pelo arquivo HTML.

O código, os desenhos e os efeitos sonoros de Maré de Recompensas foram criados para este projeto.
