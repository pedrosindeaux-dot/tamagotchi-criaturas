# tamagotchi-criaturas

**Floresta Mítica**: um bichinho virtual no estilo Tamagotchi, com criaturas da mitologia. Cuide de cada uma do ovo até a fase adulta e mande para uma floresta 3D, onde ela ganha o próprio habitat. Depois a roleta sorteia a próxima.

- 26 criaturas e 26 versões encantadas
- Floresta 3D que cresce a cada espécie, com trilhas, mata e clareira para festas
- Pedidos diários, sementes e enfeites
- Álbum com 31 encontros entre criaturas
- Cinco minijogos, conforme o tipo de criatura
- Conta com nome, email e senha, para continuar em qualquer aparelho
- Link para mostrar a floresta aos amigos

## Como abrir

Abra `jogo/index.html` no navegador. Não há instalação nem etapa de build. A parte 3D baixa o Three.js 0.147.0 da internet; sem ele, aparece uma versão 2D. Aberto assim, o progresso fica salvo só no navegador.

## Pastas

| Pasta | O que tem |
|---|---|
| `jogo/` | o jogo |
| `servidor/` | contas e progresso, em um Cloudflare Worker |
| `migrations/` | tabelas do banco (D1) |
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

Contas, com o servidor rodando no computador:

```sh
npx wrangler@4 d1 migrations apply floresta-mitica --local -c wrangler.contas.jsonc
npx wrangler@4 dev -c wrangler.contas.jsonc            # deixe aberto
node testes/servidor.js http://localhost:8787
node testes/conta.js "$PWD/pasta-teste" http://localhost:8787
```

## Publicar

`wrangler.jsonc` publica a pasta `jogo/` no Cloudflare Workers, com o nome `tamagotchi-criaturas`. Com o repositório ligado no painel do Cloudflare, cada mudança na `main` vai para o ar.

As contas ainda não estão ligadas: `wrangler.jsonc` publica só o jogo, e sem o servidor o botão de conta não aparece. Para ligar, crie o banco, rode a migração nele e troque `wrangler.jsonc` por `wrangler.contas.jsonc` com o `database_id`.

## Códigos para testar

Digite no campo do nome da criatura: `/level1` a `/level4`, `/encantada`, `/festa`, `/floresta` e `/jogo1` a `/jogo5`.

No site, eles só valem em contas com `testes = 1` no banco.
