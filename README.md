<picture><source media="(prefers-color-scheme: dark)" srcset="fonte/icones/logo-branca.svg"><img src="fonte/icones/logo.svg" alt="Byte-Pronto" width="520"></picture>

# Byte-Pronto

Jogo de sala de aula para ensinar números binários.

O jogo sorteia um número. O grupo levanta placas de 0 e 1 e forma esse número em binário. A câmera confere. Acertou, já vem outro, até o tempo da vez acabar. Tudo anda sozinho: na tela só existe o botão **Parar**.

## Como usar

1. Abra `index.html` no Chrome do computador e permita a câmera.
2. Imprima as placas de `placas-e-regras.pdf`: páginas 2 e 3, frente e verso, 8 cópias.
3. Na imagem da câmera, o valor 128 fica à esquerda.

## Dois jeitos de jogar

- **Placas:** o grupo levanta placas de papel e a câmera confere.
- **Mãos:** o jogo acende uma casa por vez e o estudante responde com a mão. Indicador para cima liga (1). Mão fechada ou em O desliga (0). Só funciona pelo link do jogo, com internet na primeira vez.


A imagem da câmera é lida no próprio computador. O jogo não grava nem envia a imagem: a página bloqueia o contato com outros sites.

## Números ou letras

Em **Letras**, o jogo sorteia uma letra maiúscula da tabela ASCII (65 a 90). A turma forma o byte e depois descobre a letra. A tabela está na página 8 do PDF.

## Ranking

O jogo soma os pontos de cada partida em dois rankings: individual e por grupo. O individual vale no modo Mãos. Os nomes e os pontos ficam só no navegador usado. Limpar os dados do navegador apaga o ranking.

## Situação

A leitura das placas e das mãos foi testada só com imagens e vídeos simulados. Falta testar com câmera e estudantes de verdade.

## Para mudar o jogo

Edite os arquivos da pasta `fonte` e rode `node fonte/montar.js`. Para gerar o PDF, é preciso ter o Playwright instalado.

Os ícones 3D são desenhados por `fonte/icones/gerar.js`. O nome na logo foi desenhado com a fonte Syne (licença OFL).

As fontes Bricolage Grotesque e Hanken Grotesk usam a licença SIL Open Font License.

A leitura das mãos usa o MediaPipe, do Google, com licença Apache 2.0. Os arquivos estão na pasta `maos`.
