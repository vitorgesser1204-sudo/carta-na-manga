# Carta na Manga — Jogo da Memória

Primeira versão jogável do projeto integrado, feita com **HTML5, CSS3 e JavaScript puro**.

## Como executar

1. Extraia a pasta `carta-na-manga` para o computador.
2. Abra a pasta no Visual Studio Code.
3. Abra `index.html` no navegador. Também pode usar a extensão **Live Server** do VS Code e clicar em **Go Live**.
4. Não é necessário instalar bibliotecas, frameworks ou dependências.

> Use o arquivo `index.html` (com a extensão completa `.html`). Se no seu projeto antigo existe um `index.htm`, renomeie-o para `index.html` ou substitua-o pelo arquivo desta versão.

## O que já funciona

- Menu principal com Jogar, Opções e Tutorial.
- Quatro dificuldades: Livre, Fácil (15 erros), Normal (10 erros) e Difícil (5 erros).
- Três tabuleiros com quantidade par de cartas: 4×4, 5×4 e 6×4.
- Embaralhamento, virar cartas, reconhecer pares e contar tentativas/erros.
- Barra de poder e cinco poderes: O SUS-pira, O Vidente, Vira, virou, Mais uma vez e O Olho do Mal.
- Chance de 12,4% de maldição por tentativa concluída e três maldições.
- Telas de vitória e derrota, com opções de jogar novamente ou voltar ao menu.
- Ajuste do volume dos efeitos e tamanho dos textos, salvos no navegador.
- Efeitos sonoros curtos sintetizados pelo próprio navegador, sem arquivos externos.

## Estrutura

```text
carta-na-manga/
├── index.html
├── style.css
├── script.js
├── README.md
└── img/
    └── LEIA-ME.txt
```

## Personalizar as cartas

Nesta primeira versão, o verso usa a sua arte roxa e dourada (`img/carta-verso.png`) e uma das faces já usa a carta do mascote dourado (`img/teddy-frente.png`). As demais faces usam emojis provisórios. A lista está no começo de `script.js`, no array `DECK`; podemos substituir os emojis por imagens próprias/autorais colocadas na pasta `img/`.

## Observações para a entrega

- A atividade pede HTML5, CSS3 e JavaScript puro; esta versão não usa frameworks.
- Os sons são efeitos simples criados com Web Audio API. Músicas comerciais e personagens de franquias de terceiros não foram incluídos. Para publicar, use artes e áudios próprios ou com licença compatível.
- Antes de enviar, teste os três formatos, as quatro dificuldades, os poderes e as maldições no navegador.
- A atividade também pede a publicação do código no GitHub Classroom, um quadro Scrum e uma resposta escrita sobre servidores de jogos. Este projeto cobre a parte do jogo; essas outras entregas ainda precisam ser preparadas.
