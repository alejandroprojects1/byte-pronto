# Byte-Pronto

Jogo de sala de aula para ensinar números binários.

O jogo sorteia um número. O grupo levanta placas de 0 e 1 e forma esse número em binário antes do tempo acabar. A câmera confere.

## Como usar

1. Abra `index.html` no Chrome do computador e permita a câmera.
2. Imprima as placas de `placas-e-regras.pdf`: páginas 2 e 3, frente e verso, 8 cópias.
3. Na imagem da câmera, o valor 128 fica à esquerda.

## Três jeitos de jogar

- **Placas:** o grupo levanta placas de papel e a câmera confere.
- **Mãos:** o jogo acende uma casa por vez e o estudante responde com a mão. Indicador para cima liga (1). Mão fechada ou em O desliga (0). Só funciona pelo link do jogo, com internet na primeira vez.
- **Toque:** sem câmera, tocando nas placas da tela.

A imagem da câmera é lida no próprio computador. O jogo não grava nem envia nada: a página bloqueia o contato com outros sites.

## Situação

A leitura das placas e das mãos foi testada só com imagens e vídeos simulados. Falta testar com câmera e estudantes de verdade.

## Para mudar o jogo

Edite os arquivos da pasta `fonte` e rode `node fonte/montar.js`. Para gerar o PDF, é preciso ter o Playwright instalado.

As fontes Bricolage Grotesque e Hanken Grotesk usam a licença SIL Open Font License.

A leitura das mãos usa o MediaPipe, do Google, com licença Apache 2.0. Os arquivos estão na pasta `maos`.
