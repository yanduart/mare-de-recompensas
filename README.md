<p align="center">
  <a href="https://yanduart.github.io/mare-de-recompensas/">
    <img width="100%" src="apresentacao/capa.png" alt="Maré de Recompensas — jogar agora no navegador">
  </a>
</p>

<table>
  <tr>
    <td width="65%">
      <h3>⚓ Maré de Ouro</h3>
      <p>Guie o submarino por <strong>dois minutos</strong> e conquiste a cabeça do Leviatã. Junte cinco moedas para se proteger do próximo golpe.</p>
      <p><strong>PC</strong> &nbsp; <kbd>WASD</kbd> ou setas<br>
      <strong>Celular e tablet</strong> &nbsp; Jogue na horizontal com o analógico.</p>
      <a href="https://yanduart.github.io/mare-de-recompensas/"><strong>▶ Jogar no navegador</strong></a>
    </td>
    <td align="center" width="35%">
      <a href="https://yanduart.github.io/mare-de-recompensas/">
        <img src="apresentacao/qr-code.png" width="164" alt="QR Code para jogar no celular"><br>
        <strong>Jogar no celular</strong>
      </a>
    </td>
  </tr>
</table>

| Amanhecer na baía | O ataque do Leviatã | Maré de Diamante |
| :---: | :---: | :---: |
| ![Submarino e farol ao nascer do sol](previas/imagens/computador/amanhecer.png) | ![Leviatã prepara a caudada junto ao galeão](previas/imagens/computador/leviata.png) | ![Silhueta do caranguejo na gruta da fase 2](previas/imagens/computador/diamante.png) |

### Por trás do mergulho

Em **Maré de Recompensas**, o primeiro aviso de que algo grande se aproxima é a fuga dos peixes. Quando o relógio marca **1:00**, o recife dá lugar ao galeão e o Leviatã entra em cena. A segunda fase, **Maré de Diamante**, já tem uma gruta para visitar e ainda está em desenvolvimento.

- **[A descida](fase-1/abertura/abertura.js)** acompanha o preparo do cenário e da trilha. O navegador desenha a luz na água e produz o [som das bolhas](fase-1/audio/sons-abertura.js).
- **[A caudada](fase-1/regras.js)** fixa a mira antes do golpe. Para detectar colisões mesmo quando a imagem perde fluidez, o jogo calcula os movimentos em passos de até 1/60 de segundo.
- **[O analógico](interface/analogico.js)** responde à distância que o dedo percorre. Ao virar a tela para a vertical, a partida para e o controle volta ao centro.

`HTML` `CSS` `JavaScript` `Canvas 2D` `WebGL 2` `Web Audio API` `Python` `Node.js`

<details>
<summary><strong>Como rodar e testar o projeto</strong></summary>

Abra [index.html](index.html) na pasta do projeto para jogar offline. No Windows, o [guia](GUIA.md) explica como salvar o progresso em arquivo. No site, o progresso fica no navegador de cada jogador.

Com Python 3.13, Node.js 24 e Chrome ou Edge instalados, use estes comandos na raiz do projeto.

```sh
python -B testes/testar.py
python -B testes/publicar.py
```

O primeiro comando testa a partida, o salvamento e os controles por toque. O segundo monta o site em `distribuicao/site/`. O [GitHub Actions](https://github.com/yanduart/mare-de-recompensas/actions/workflows/publicar.yml) publica a versão da branch `main` quando os testes passam.

</details>

[Guia do jogo](GUIA.md) · [Evolução do projeto](HISTORICO.md) · [Testes e publicação](https://github.com/yanduart/mare-de-recompensas/actions/workflows/publicar.yml)

Criado por **[Yan Duarte](https://github.com/yanduart)** com o apoio da IA **Codex da OpenAI** na programação e nos testes.
