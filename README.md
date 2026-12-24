# Byte-Pronto

Jogo de sala de aula para ensinar números binários.

O jogo sorteia um número. O grupo levanta placas de 0 e 1 e forma esse número em binário antes do tempo acabar. A câmera confere.

## Como usar

1. Abra `index.html` no Chrome do computador e permita a câmera.
2. Imprima as placas de `placas-e-regras.pdf`: páginas 2 e 3, frente e verso, 8 cópias.
3. Na imagem da câmera, o valor 128 fica à esquerda.

Também dá para jogar sem câmera, tocando nas placas da tela.

A imagem da câmera é lida no próprio computador. O jogo não grava nem envia nada.

## Situação

A leitura das placas foi testada só com imagens e vídeos simulados. Falta testar com câmera e estudantes de verdade.

## Para mudar o jogo

Edite os arquivos da pasta `fonte` e rode `node fonte/montar.js`. Para gerar o PDF, é preciso ter o Playwright instalado.

As fontes Bricolage Grotesque e Hanken Grotesk usam a licença SIL Open Font License.
