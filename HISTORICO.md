# Evolução de Maré de Recompensas

[▶ Jogar no navegador](https://yanduart.github.io/mare-de-recompensas/) · [Guia do jogo](GUIA.md) · [Todos os commits](https://github.com/yanduart/mare-de-recompensas/commits/main/)

A primeira versão publicada reunia o jogo em um único arquivo HTML. Hoje é possível acompanhar o desenvolvimento por módulo e continuar jogando no mesmo endereço.

| Marco | O que mudou |
| --- | --- |
| [Primeira publicação](https://github.com/yanduart/mare-de-recompensas/commit/fb0d6ca6f1f6aae8c0eac500b7f4ceab9d1dc4fd) | Maré de Ouro chegou ao navegador com suporte a teclado e toque. |
| [Acesso pelo celular](https://github.com/yanduart/mare-de-recompensas/commit/a210c236fcba2927d78e77b22d48d147a4817112) | O README ganhou o QR Code do jogo. O submarino virou o ícone da tela inicial. |
| [Identidade visual](https://github.com/yanduart/mare-de-recompensas/commit/ea7ef659249c60ddaf2e6d54be78a9cdfb94c558) | A capa passou a abrir o jogo. A arte de apresentação ganhou uma pasta separada dos ícones. |
| [Código por módulo](https://github.com/yanduart/mare-de-recompensas/commit/9f6138476bf9dd51a3bef97fa2d7f0264607066b) | As duas fases, a interface, o iniciador local e os testes passaram a ter arquivos próprios no repositório. |
| [Rotação durante a partida](https://github.com/yanduart/mare-de-recompensas/commit/8f2c9bfa92995b9f08cca12a6814a144109dd2e5) | O jogo passou a exigir a horizontal no celular e no tablet. Ao girar, o relógio para, o analógico solta e a pausa manual é preservada. |
| [Publicação automática](https://github.com/yanduart/mare-de-recompensas/commit/90c3caf5945a7e42098c321892da192d827cf26f) | O GitHub Actions testa o jogo e monta o pacote do site. O GitHub Pages recebe a versão aprovada da branch principal. |

## Três detalhes para observar na partida

| Relógio | O que aparece | Onde está o código |
| --- | --- | --- |
| **1:33** | Um arco de pedra cruza o caminho do submarino. Os corais mais próximos passam mais rápido que as rochas. | [Camadas do oceano](fase-1/cenario/oceano.js) |
| **1:05** | O peixe-espada foge antes das águas-vivas. As criaturas em fuga já não causam dano. | [Regras dos inimigos](fase-1/regras.js) |
| **0:57** | Por um instante, um esqueleto aparece na escotilha do galeão. | [Animação do naufrágio](fase-1/cenario/naufragio.js) |

![O Leviatã aparece diante do galeão com o esqueleto na janela central](previas/imagens/computador/leviata.png)
