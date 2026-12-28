# tamagotchi-criaturas

**Floresta Mítica**: um bichinho virtual no estilo Tamagotchi, com criaturas da mitologia. Cuide de cada uma do ovo até a fase adulta e mande para uma floresta 3D, onde ela ganha o próprio habitat. Depois a roleta sorteia a próxima.

- 26 criaturas e 26 versões encantadas
- Floresta 3D que cresce a cada espécie, com trilhas, mata e clareira para festas
- Pedidos diários, sementes e enfeites
- Álbum com 31 encontros entre criaturas
- Cinco minijogos, conforme o tipo de criatura
- Link para mostrar a floresta aos amigos

## Como abrir

Abra `jogo/index.html` no navegador. Não há instalação nem etapa de build. A parte 3D baixa o Three.js 0.147.0 da internet; sem ele, aparece uma versão 2D. Aberto assim, o progresso fica salvo só no navegador.

## Pastas

| Pasta | O que tem |
|---|---|
| `jogo/` | o jogo |
| `testes/` | testes das regras e do jogo no navegador |
| `docs/` | decisões de desenho e como cada parte funciona |
| `rascunhos/` | animação da tela de cuidar, começada e não usada |

## Testes

As regras rodam só com o Node: `node --test testes/regras.test.js`

Os outros precisam do Playwright com Chromium e de uma cópia local do Three.js:

```sh
npm install --no-save playwright && npx playwright install chromium
mkdir -p pasta-teste/tres
npm pack three@0.147.0 --pack-destination pasta-teste
tar -xzf pasta-teste/three-0.147.0.tgz -C pasta-teste/tres

node testes/codigo.js
node testes/mapa.js "$PWD/pasta-teste"
node testes/campo.js "$PWD/pasta-teste" rapido
node testes/festa.js "$PWD/pasta-teste" 1        # partes 1, 2 e 3
node testes/tela.js "$PWD/pasta-teste"
node testes/vida.js "$PWD/pasta-teste" pedidos   # cenas, jardim, jogos, plano
```

## Publicar

`wrangler.jsonc` publica a pasta `jogo/` no Cloudflare Workers, com o nome `tamagotchi-criaturas`. Com o repositório ligado no painel do Cloudflare, cada mudança na `main` vai para o ar.

## Códigos para testar

Digite no campo do nome da criatura: `/level1` a `/level4`, `/encantada`, `/festa`, `/floresta` e `/jogo1` a `/jogo5`.
