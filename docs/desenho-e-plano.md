# Fazenda Mítica: desenho e plano

**Intenção:** bichinho virtual com criaturas mitológicas conhecidas; a fazenda é a coleção que dá orgulho de mostrar.
**Não pode acontecer:** encher a fazenda num dia; escolher a criatura; criatura morrer.

## Aprovado
- Navegador, celular primeiro, pixel art. Fases: ovo, filhote, jovem, adulta.
- 26 criaturas: minotauro, ciclope, medusa, troll (no lugar do goblin; `atualizar` converte jogos salvos), orc, hidra, cérbero, basilisco, hipogrifo, lobisomem, esfinge, centauro + sereia, dragão, fênix, unicórnio, kraken, grifo, yeti, kitsune, pégaso, leviatã, quimera, harpia, hipocampo e sátiro.
- Comida, banho, carinho, sono e minijogo. Descuido entristece/adoece e trava a evolução.
- Fazenda em cenário único que cresce para os lados. Roleta sem repetição até saírem todas. Link só de visita.

## Ritmo (minha proposta, aceita)
Uma estrela por visita bem cuidada, com pelo menos 3 h entre elas. Filhote: 3 estrelas. Jovem: 4.
Mínimo absoluto 21 h por criatura; com 4 visitas por dia, cerca de 2 dias.

## Abordagens
1. Página única com desenho por código e fazenda dentro do link (escolhida): sem instalação nem servidor; a visita é uma foto do momento.
2. Servidor com contas: visita ao vivo, mas exige cadastro e hospedagem.
3. App de loja: avisos no celular, mas instalação e publicação demoradas.

## Partes
1. `regras.js`: tempo, cuidados, evolução, roleta, código da fazenda (testado em `testes/`).
2. `criaturas.js`: desenho das criaturas. 3. `cenarios.js`: habitats. 4. `app.js` + `index.html`: telas e salvamento.

## Atenção
Relógio atrasado, recarregar no meio da roleta, código de amigo inválido, nomes com HTML/acentos, dois aparelhos.

## Fazenda em 3D (pedido posterior)

A fazenda passou a ser em 3D, no estilo da "Fazenda 3D: Galinheiro": low-poly, uma cor por face, tudo modelado por código, câmera que gira e aproxima, botões flutuantes. O cuidado e a roleta seguem em pixel art.

- `jogo/modelos3d.js`: as 20 criaturas e os 20 habitats.
- `jogo/fazenda3d.js`: terreno único, que cresce a cada espécie nova, luz conforme a hora, câmera e movimento. Three.js 0.147.0 vem de CDN.
- Sem WebGL ou sem CDN, aparece o cenário 2D de `cenarios.js`.

## Campo aberto (substitui terreiro, cercas e lotes)

- Nada de sítio: um campo verde grande, com colinas, mato e bosques. Cada habitat é uma mancha irregular que se funde no gramado e ocupa o lugar livre mais perto do centro (`encaixar`). Quem já chegou não muda de lugar.
- As criaturas andam pelo campo todo (`JEITO`: velocidade, jeito de andar, atos, partícula). Desviam de obstáculos por uma grade de 1 m (`mapear`, `rota`); as que voam vão por cima; só as aquáticas entram na água, e a sereia sai dela numa bolha.
- Das 22h às 6h voltam e dormem no próprio habitat. De dia tiram sonecas, também em casa.
- `testes/campo.js` confere passeio, obstáculos e sono.

## Código de teste

No campo do nome, `/levelN` leva à estrela N da fase atual e mantém o nome (`usarCodigo` em `regras.js`). Filhote evolui com 3 estrelas, jovem com 4; o ovo choca antes.

## Floresta (novo nome da fazenda)

- Só muda o que a pessoa lê. Chave do salvamento, ids e `Fazenda3D` continuam iguais; links antigos `#fazenda-…` ainda abrem, os novos saem `#floresta-…`.
- `vida3d.js`: vento nas árvores (atributo `vento` no vértice), folhas caindo, borboletas, vaga-lumes, bandos, coelhos, ondas, peixes e o que cada habitat solta (`FONTE`).
- Criaturas: atos novos (cavar, rolar, pirueta, investir), encontros em par (`encontro`) e roda de dança (`turma`).
- `rascunhos/quarto-animado`: animação da tela de cuidar, começada e não usada. Falta testar.

## Fim da coleção

- Roleta: 26 comuns, depois 26 encantadas, depois as 52 (`proximas`). `chave` = espécie, com `*` nas encantadas; no link, letra maiúscula.
- `encantadas.js`: nome, paleta e conto de cada uma. A mesma função de cor (`encantar`) vale para pixel art e 3D.
- Ao fechar as 26 (e as 52): festa (`Fazenda3D.festa`, 60 s, fogos, até de madrugada) e título, calculado da própria lista (`titulo`).
- Códigos de teste no nome: `/encantada` alterna a versão; `/festa` mostra uma prévia com as 52, sem mexer no progresso.
- Tela de cuidar: a criatura cresce em uma clareira da mata (`quarto` em `app.js`), não mais em um quarto.
- Espécie nova: entra no fim de `ESPECIES` e `atualizar` a coloca na roleta de quem já joga. O link usa uma letra por espécie; passar de 26 exige mudar o formato.

## Vida na floresta

- `historias.js`: textos e dados de `DUPLAS` (31 encontros), `PEDIDOS`, `COISAS` e `ENFEITES`. Espécie nova precisa de um pedido e de pelo menos duas duplas (há teste).
- `regras.js`: `pedidosDoDia` (1 a 3 por dia, conforme os moradores), `cumprirPedido` (5 sementes; todos do dia dão um enfeite), `descobrir` (3 sementes), `comprar`, `colocar`, `guardar`. Salva em `sementes, enfeites, guardados, album, pedidos, recordes`. O link leva os enfeites.
- `passeio3d.js`: objetos escondidos, criatura perdida, show, cenas e colocação de enfeites. `fazenda3d.js` empresta o que ele usa em `Passeio3D.ligar`. Cenas só de dia, menos a que nasce de um pedido.
- Sem 3D, "Ajudar" resolve na hora e o Jardim some.
- `minijogos.js`: voo, pesca, pedras, corrida e canto, por espécie (`DE`). A cada três brincadeiras, uma é o cesto antigo.
- Nada disso acelera o crescimento: cada criatura continua levando de 1 a 2 dias.
- Códigos de teste: `/floresta` (52 criaturas e 200 sementes, sem salvar) e `/jogo1` a `/jogo5`.
- `node testes/vida.js <pasta> pedidos|cenas|jardim|jogos|plano`.

## Mapa espaçado

- `encaixar` deixa 11 m de mata entre habitats (`MATA`) e uma clareira central de raio 15 (`PRACA`) para festas e rodas. `abrirTrilhas` liga tudo com terra batida; nada de árvore em cima da trilha.
- A mata é desenhada em blocos de 44 m, para só pagar pelo que aparece. `Vida3D.mata` some em pontinhos quando fica entre a câmera e o alvo.
- Saves de antes têm `mapa` vazio: `mudarMapa` leva cada enfeite junto com o habitat vizinho, uma vez só.
- `node testes/mapa.js <pasta>` confere distância, caminho até todas as casas e a mudança dos enfeites.

## Contas

- Só no site. Aberto do disco ou na página do Claude, `NO_SITE` é falso e o botão de conta não aparece.
- `servidor/index.js` atende `/api/*`; as tabelas estão em `migrations/`. Sem domínio não há envio de email: quem esquece a senha usa o código de recuperação, que vale uma vez.
- O plano gratuito dá 10 ms de processamento por pedido. Por isso o PBKDF2 (600 mil voltas) roda no aparelho e o servidor guarda só o resumo do resultado, com sal. A senha nunca é enviada.
- O progresso tem `versao`: um aparelho só grava por cima da versão que conhece. Se perdeu a vez, busca e fica com o mais avançado (`maisAvancado`).
- No aparelho, o jogo sem conta (`fazenda-mitica-v1`) e a cópia da conta (`...-conta`) ficam separados. Entrar não mistura os dois; criar conta leva o jogo sem conta.
- `#progresso-...` leva o jogo inteiro da página do Claude para o site, com confirmação antes de trocar.
