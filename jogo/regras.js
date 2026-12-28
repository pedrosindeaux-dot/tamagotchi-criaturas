// Regras do jogo: puro, sem tela. Tempo sempre em milissegundos.
const H = 3600e3;
const ESPECIES = [
  {id:'minotauro',nome:'Minotauro',cor:'#a5673f',cor2:'#e9c79a',fav:'pao',casa:'Labirinto de pedra',conto:'Guardião do labirinto de Creta. Sabe o caminho de cor, mas finge que se perde.'},
  {id:'ciclope',nome:'Ciclope',cor:'#6fa3c4',cor2:'#e8d9a8',fav:'carne',casa:'Colina das ovelhas',conto:'Gigante de um olho só. Pastor cuidadoso, conta as ovelhas uma vez e já acerta.'},
  {id:'medusa',nome:'Medusa',cor:'#5fa86a',cor2:'#d9b4e0',fav:'fruta',casa:'Ruínas do templo',conto:'Uma das górgonas. As estátuas do jardim eram visitas que olharam demais.'},
  {id:'troll',nome:'Troll',cor:'#948bab',cor2:'#6f8f3e',fav:'cogumelo',casa:'Ponte do riacho',conto:'Mora debaixo da ponte e cobra pedágio. Aceita moedas, botões e boas histórias.'},
  {id:'orc',nome:'Orc',cor:'#5d8a4a',cor2:'#8a4a35',fav:'carne',casa:'Acampamento de guerra',conto:'Guerreiro de presas grandes e fogueira sempre acesa.'},
  {id:'hidra',nome:'Hidra',cor:'#2f9a8c',cor2:'#e6d36a',fav:'peixe',casa:'Pântano de Lerna',conto:'Muitas cabeças, muitas opiniões. Só concordam na hora da comida.'},
  {id:'cerbero',nome:'Cérbero',cor:'#5a4560',cor2:'#e0662f',fav:'mel',casa:'Portão do submundo',conto:'O cão de três cabeças de Hades. Um bolo de mel resolve qualquer rosnado.'},
  {id:'basilisco',nome:'Basilisco',cor:'#a8b33a',cor2:'#d64541',fav:'cogumelo',casa:'Caverna de cristais',conto:'O rei das serpentes, com coroa e tudo. Evita espelhos.'},
  {id:'hipogrifo',nome:'Hipogrifo',cor:'#b98a5a',cor2:'#f0e6d2',fav:'peixe',casa:'Penhasco do ninho',conto:'Metade águia, metade cavalo. Só deixa montar quem o cumprimenta antes.'},
  {id:'lobisomem',nome:'Lobisomem',cor:'#6d7688',cor2:'#c9ced8',fav:'carne',casa:'Floresta sombria',conto:'De dia é tímido. Na lua cheia, desafina com orgulho.'},
  {id:'esfinge',nome:'Esfinge',cor:'#e0ab4c',cor2:'#2c6db0',fav:'peixe',casa:'Deserto das pirâmides',conto:'Propõe enigmas a quem passa. Ainda ri do mesmo desde Tebas.'},
  {id:'centauro',nome:'Centauro',cor:'#9a5b38',cor2:'#e8b48c',fav:'fruta',casa:'Campo dos arqueiros',conto:'Arqueiro e estudioso das estrelas. Corre enquanto pensa.'},
  {id:'sereia',nome:'Sereia',cor:'#29a3b5',cor2:'#e8604c',fav:'peixe',casa:'Lago encantado',conto:'Canta para os barcos, mas prefere plateia de sapos.'},
  {id:'dragao',nome:'Dragão',cor:'#cf3f3a',cor2:'#f3c55b',fav:'carne',casa:'Montanha de fogo',conto:'Dorme sobre o tesouro e acorda se faltar uma moeda.'},
  {id:'fenix',nome:'Fênix',cor:'#ee6a2c',cor2:'#ffd257',fav:'fruta',casa:'Árvore de brasas',conto:'Renasce das próprias cinzas. Por isso nunca leva bronca a sério.'},
  {id:'unicornio',nome:'Unicórnio',cor:'#f3eef2',cor2:'#ee7fa8',fav:'mel',casa:'Clareira do arco-íris',conto:'Dizem que o chifre purifica a água. O banho, porém, continua obrigatório.'},
  {id:'kraken',nome:'Kraken',cor:'#b8476e',cor2:'#f2a7a0',fav:'peixe',casa:'Enseada do naufrágio',conto:'Terror dos marinheiros do norte. Coleciona navios como quem junta conchinhas.'},
  {id:'grifo',nome:'Grifo',cor:'#d9a440',cor2:'#f6efe0',fav:'carne',casa:'Torre do ouro',conto:'Cabeça de águia, corpo de leão. Guarda ouro e desconfia de quem sorri demais.'},
  {id:'yeti',nome:'Yeti',cor:'#dfeaf2',cor2:'#6f9fd0',fav:'pao',casa:'Vale das neves',conto:'O abominável homem das neves. Abominável só no nome: adora abraço.'},
  {id:'kitsune',nome:'Kitsune',cor:'#f08a3c',cor2:'#fff3e2',fav:'mel',casa:'Santuário das cerejeiras',conto:'Raposa mágica do Japão. Quanto mais sábia, mais caudas, até chegar a nove.'},
  {id:'pegaso',nome:'Pégaso',cor:'#c6dcf5',cor2:'#3f6fb5',fav:'fruta',casa:'Nascente das nuvens',conto:'Cavalo alado nascido do mar. Onde bate o casco, brota uma fonte.'},
  {id:'leviata',nome:'Leviatã',cor:'#23679a',cor2:'#8fe0d0',fav:'peixe',casa:'Farol do abismo',conto:'A serpente gigante dos mares. Um bocejo dela muda a maré.'},
  {id:'quimera',nome:'Quimera',cor:'#d58f42',cor2:'#8a3f22',fav:'carne',casa:'Colina das chamas eternas',conto:'Leão na frente, cabra no meio, cobra atrás. Decidir o jantar leva horas.'},
  {id:'harpia',nome:'Harpia',cor:'#9a4f6e',cor2:'#e8c07a',fav:'pao',casa:'Ninho da tempestade',conto:'Metade mulher, metade ave, veloz como o vento. Leva o lanche de quem se distrai.'},
  {id:'hipocampo',nome:'Hipocampo',cor:'#37b3a4',cor2:'#f79a72',fav:'fruta',casa:'Recife de corais',conto:'Cavalo na frente, peixe atrás. Puxava a carruagem de Poseidon.'},
  {id:'satiro',nome:'Sátiro',cor:'#8a5a34',cor2:'#dca47c',fav:'mel',casa:'Vinhedo da festa',conto:'Pernas de bode e flauta na mão. Chega primeiro na festa e sai por último.'},
];       // só dá para acrescentar no fim, e o link de visita usa uma letra por espécie: 26 é o limite do formato atual
const COMIDAS = [['peixe','Peixe'],['carne','Carne'],['fruta','Fruta'],['cogumelo','Cogumelo'],['pao','Pão'],['mel','Mel']];
const FASES = ['Ovo','Filhote','Jovem','Adulta'];
const META = [0,3,4,0];          // estrelas para sair de cada fase
const ESPERA = 3*H;              // intervalo mínimo entre estrelas
const QUEDA = {comida:100/(10*H), limpeza:100/(14*H), alegria:100/(12*H), energia:100/(16*H)};
const lim = v => Math.max(0, Math.min(100, v));
const esp = id => ESPECIES.find(e => e.id === id);

const quem = o => o.enc ? {...esp(o.sp), nome:ENCANTADAS[o.sp][0], conto:ENCANTADAS[o.sp][6]} : esp(o.sp);      // nome e conto da versão certa

const novoJogo = agora => ({v:1, agora, atos:0, sorteios:0, fazendaNome:'', fazenda:[], pet:null, saco:[], sementes:0, enfeites:[], guardados:{}, album:{}, pedidos:null, recordes:{}, mapa:2});

// Jogos salvos antes da troca do goblin pelo troll: quem tinha um goblin fica com um troll, com o mesmo progresso.
function atualizar(S) {
  if (S?.v !== 1) return S;
  S.sementes ??= 0; S.enfeites ??= []; S.guardados ??= {}; S.album ??= {}; S.pedidos ??= null; S.recordes ??= {};      // salvos de antes da vida na floresta
  for (const c of [S.pet, ...S.fazenda]) if (c?.sp === 'goblin') { const padrao = c.nome === 'Goblin' || c.nome === 'Goblin Dourado'; c.sp = 'troll'; if (padrao) c.nome = quem(c).nome; }
  S.saco = S.saco.map(k => k.replace('goblin','troll'));
  // Espécies novas entram na roleta de quem já estava jogando.
  if (!completa(S.fazenda) && S.saco.some(k => k.endsWith('*'))) S.saco = [];
  if (S.saco.length && !completa(S.fazenda)) { const tem = new Set([...S.fazenda.map(c => c.sp), S.pet?.sp, ...S.saco]); S.saco.push(...ESPECIES.map(e => e.id).filter(id => !tem.has(id))); }
  return S;
}

// Coleção. A chave é a espécie, com * nas encantadas (encantadas.js).
const chave = c => c.sp + (c.enc ? '*' : '');
const especies = (fazenda, enc) => new Set(fazenda.filter(c => !!c.enc === !!enc).map(c => c.sp));
const completa = (fazenda, enc) => especies(fazenda, enc).size === ESPECIES.length;
// O que a roleta sorteia quando o saco esvazia: comuns que faltam, depois encantadas que faltam, depois todas.
function proximas(fazenda) {
  for (const enc of [false, true]) { const tem = especies(fazenda, enc), l = ESPECIES.filter(e => !tem.has(e.id)); if (l.length) return l.map(e => e.id + (enc ? '*' : '')); }
  return ESPECIES.flatMap(e => [e.id, e.id + '*']);
}
const titulo = fazenda => !completa(fazenda) ? '' : completa(fazenda, true) ? 'Guardião dos Encantados' : 'Guardião da Floresta';

// O resultado sai antes da animação: recarregar a página não muda a sorte.
function sortear(S, agora, rnd = Math.random) {
  if (S.pet) return chave(S.pet);
  if (completa(S.fazenda) && !completa(S.fazenda, true)) S.saco = S.saco.filter(k => k.endsWith('*'));     // todas as comuns em casa: só faltam as encantadas
  if (!S.saco.length) S.saco = proximas(S.fazenda);
  const k = S.saco.splice(Math.floor(rnd()*S.saco.length), 1)[0], sp = k.replace('*','');
  S.sorteios++;
  S.pet = {sp, ...(k !== sp && {enc:1}), nome:'', fase:0, estrelas:0, ultima:agora, calor:0, comida:45, limpeza:55, alegria:45, energia:80,
           dormindo:0, doente:false, abandono:0, nasceu:agora};
  return k;
}

function passarTempo(S, agora) {
  let dt = agora - S.agora;
  if (dt <= 0) return;                       // relógio atrasado não faz nada
  S.agora = agora;
  const p = S.pet;
  if (!p || p.fase === 0 || p.fase === 3) return;
  if (p.dormindo) {
    const d = Math.min(dt, Math.max(0, p.dormindo + 8*H - (agora - dt)));
    p.energia = lim(p.energia + d*100/(3*H));
    for (const k of ['comida','limpeza','alegria']) p[k] = lim(p[k] - QUEDA[k]*d/4);
    dt -= d;
    if (agora >= p.dormindo + 8*H) p.dormindo = 0;
  }
  if (dt <= 0) return;
  const vazio = Math.max(0, dt - Math.min(p.comida/QUEDA.comida, p.limpeza/QUEDA.limpeza));
  for (const k in QUEDA) p[k] = lim(p[k] - QUEDA[k]*dt);
  p.abandono = vazio ? p.abandono + vazio : 0;
  if (p.abandono > 10*H) p.doente = true;
}

// O que falta para a próxima estrela: lista de chaves, ou [] se já pode ganhar.
function falta(S) {
  const p = S.pet;
  if (p.doente) return ['doente'];
  if (p.dormindo) return ['dormindo'];
  const f = ['comida','limpeza','alegria'].filter(k => p[k] < 70);
  if (p.energia < 25) f.push('energia');
  if (S.agora - p.ultima < ESPERA) f.push('tempo');
  return f;
}

// Devolve '', 'estrela' ou 'evoluiu'.
function conferir(S) {
  const p = S.pet;
  if (!p || p.fase === 3) return '';
  if (p.fase === 0) {
    if (p.calor < 100) return '';
    p.fase = 1; p.ultima = S.agora; return 'evoluiu';
  }
  if (falta(S).length) return '';
  p.estrelas++; p.ultima = S.agora;
  if (p.estrelas < META[p.fase]) return 'estrela';
  p.fase++; p.estrelas = 0;
  return 'evoluiu';
}

// Códigos de teste digitados no nome: /level3 leva à 3ª estrela da fase atual, /encantada muda a versão. O nome não muda.
// Devolve null se o texto não é código, '' se o código não existe, senão o mesmo que conferir().
function usarCodigo(S, texto) {
  if (!/^\s*\/|\/level/i.test(String(texto))) return null;
  if (/^\s*\/encantada\s*$/i.test(texto) && S.pet) { S.pet.enc = S.pet.enc ? 0 : 1; return 'encantada'; }
  const m = String(texto).match(/\/level\s*(\d{1,3})\s*$/i), p = S.pet;
  if (!m || !+m[1] || !p) return '';
  if (p.fase === 3) return 'adulta';
  if (p.doente) agir(S, 'remedio');
  p.dormindo = 0; p.ultima = S.agora;
  if (p.fase === 0) { p.calor = 100; p.fase = 1; p.estrelas = 0; }
  p.estrelas = Math.min(+m[1], META[p.fase]);
  if (p.estrelas < META[p.fase]) return 'estrela';
  p.fase++; p.estrelas = 0; return 'evoluiu';
}

const acordada = p => p && p.fase > 0 && p.fase < 3 && !p.dormindo && !p.doente;
const AGIR = {
  aquecer: p => p.fase === 0 && (p.calor = lim(p.calor + 7), true),
  comer: (p, c) => {
    if (!acordada(p) || p.comida >= 95) return false;
    const fav = esp(p.sp).fav === c;
    p.comida = lim(p.comida + (fav ? 35 : 22)); if (fav) p.alegria = lim(p.alegria + 8);
    return fav ? 'favorita' : true;
  },
  esfregar: p => acordada(p) && p.limpeza < 100 && (p.limpeza = lim(p.limpeza + 2.5), true),
  carinho: p => acordada(p) && p.alegria < 80 && (p.alegria = Math.min(80, p.alegria + 2), true),
  brincar: (p, pontos) => acordada(p) && (p.alegria = lim(p.alegria + 10 + Math.min(30, pontos*3)), p.energia = lim(p.energia - 10), true),
  dormir: (p, _, agora) => acordada(p) && (p.dormindo = agora, true),
  acordar: p => !!p.dormindo && (p.dormindo = 0, true),
  remedio: (p, _, agora) => p.doente && (p.doente = false, p.abandono = 0, p.ultima = agora,
    p.comida = Math.max(20, p.comida), p.limpeza = Math.max(20, p.limpeza), true),
};
function agir(S, acao, extra) {
  const r = S.pet && AGIR[acao](S.pet, extra, S.agora);
  if (r) S.atos++;
  return r;
}

function mandarParaFazenda(S) {
  const p = S.pet;
  if (!p || p.fase !== 3) return null;
  const c = {sp:p.sp, ...(p.enc && {enc:1}), nome:p.nome || quem(p).nome, nasceu:p.nasceu, chegou:S.agora};
  S.fazenda.push(c); S.pet = null; S.atos++;
  return c;
}

/* ---------- vida na floresta: pedidos, sementes, enfeites e álbum ---------- */
const diaDe = agora => { const d = new Date(agora); return d.getFullYear() + '-' + (d.getMonth()+1) + '-' + d.getDate(); };
const PREMIO = {pedido:5, cena:3}, MAX_ENFEITES = 40;
const duplasDe = (fazenda, sp) => { const tem = especies(fazenda), en = especies(fazenda, true), mora = x => tem.has(x) || en.has(x); return DUPLAS.filter(d => (!sp || d.a === sp || d.b === sp) && mora(d.a) && mora(d.b)); };

function criarPedido(S, i, rnd) {
  const c = S.fazenda[i], [tipo, item, pede, grato] = PEDIDOS[c.sp], d = duplasDe(S.fazenda, c.sp), r = rnd();
  if (r < .6) return {i, tipo, ...(item && {item}), pede, grato};
  if (d.length && r < .82) { const x = d[Math.floor(rnd()*d.length)]; return {i, tipo:'visita', com:x.a === c.sp ? x.b : x.a, dupla:x.id, grato:'Que encontro! Obrigado pela companhia.'}; }
  return r < .91 ? {i, tipo:'plateia', item:'nota', pede:'Ensaiei um número novo. Você assiste?', grato:'Seus aplausos valem ouro.'}
                 : {i, tipo:'perdida', pede:'saiu para passear e não achou o caminho de volta.', grato:'Que bom que você me achou!'};
}
// Até três pedidos por dia, de criaturas diferentes. Devolve true se a lista mudou.
function pedidosDoDia(S, agora, rnd = Math.random) {
  const dia = diaDe(agora), n = S.fazenda.length; let mudou = false;
  if (S.pedidos?.dia !== dia) { S.pedidos = {dia, l:[], premio:0}; mudou = true; }
  const P = S.pedidos, cont = {}, livres = S.fazenda.map((c, i) => (cont[c.sp] = (cont[c.sp] || 0) + 1) <= 5 && !P.l.some(p => p.i === i) ? i : -1).filter(i => i >= 0);      // só cinco de cada espécie aparecem no campo
  const alvo = P.premio ? 0 : Math.min(3, (n > 0) + (n > 1) + (n > 4));
  while (P.l.length < alvo && livres.length) { P.l.push(criarPedido(S, livres.splice(Math.floor(rnd()*livres.length), 1)[0], rnd)); mudou = true; }
  return mudou;
}
// Resolver um pedido dá sementes. Resolver todos os do dia dá também um enfeite.
function cumprirPedido(S, k, rnd = Math.random) {
  const P = S.pedidos, p = P?.l[k];
  if (!p || p.feito) return null;
  p.feito = 1; S.sementes += PREMIO.pedido; S.atos++;
  const r = {sementes:PREMIO.pedido, grato:p.grato};
  if (p.dupla) r.cena = descobrir(S, p.dupla);
  if (!P.premio && P.l.every(o => o.feito)) { P.premio = 1; r.presente = ENFEITES[Math.floor(rnd()*8)].id; S.guardados[r.presente] = (S.guardados[r.presente] || 0) + 1; }
  return r;
}
function descobrir(S, id) { if (S.album[id] || !DUPLAS.some(d => d.id === id)) return false; S.album[id] = S.agora || 1; S.sementes += PREMIO.cena; S.atos++; return true; }
function comprar(S, id) { const e = ENFEITES.find(e => e.id === id); if (!e || S.sementes < e.preco) return false; S.sementes -= e.preco; S.guardados[id] = (S.guardados[id] || 0) + 1; S.atos++; return true; }
function colocar(S, id, x, z, r) { if (!S.guardados[id] || S.enfeites.length >= MAX_ENFEITES) return false; if (!--S.guardados[id]) delete S.guardados[id]; S.enfeites.push({t:id, x, z, r}); S.atos++; return true; }
function guardar(S, k) { const [e] = S.enfeites.splice(k, 1); if (!e) return false; S.guardados[e.t] = (S.guardados[e.t] || 0) + 1; S.atos++; return true; }

// Entre dois salvamentos, vale o que tem mais história.
const maisAvancado = (a, b) => !a ? b : !b ? a :
  (b.sorteios - a.sorteios || b.fazenda.length - a.fazenda.length || b.atos - a.atos) > 0 ? b : a;

// Fazenda <-> código só com letras, números e hífen (é o que um link aceita).
const limpaNome = (s, n = 14) => Array.from(String(s ?? '').replace(/[\n\t]/g, ' ').trim()).slice(0, n).join('');
function codificar(S) {
  const vistas = new Set(), rep = [];                  // cabem 60: uma de cada primeiro, depois as repetidas mais novas
  S.fazenda.forEach((c, i) => vistas.has(chave(c)) ? rep.push(i) : vistas.add(chave(c)));
  const fora = new Set(rep.slice(0, Math.max(0, S.fazenda.length - 60)));
  const txt = [limpaNome(S.fazendaNome, 20), ...S.fazenda.filter((c, i) => !fora.has(i)).map(c =>      // maiúscula = encantada; nome vazio = o da espécie
    String.fromCharCode((c.enc ? 65 : 97) + ESPECIES.findIndex(e => e.id === c.sp)) + Math.floor(c.chegou/864e5).toString(36).padStart(4,'0') + (c.nome === quem(c).nome ? '' : limpaNome(c.nome))),
    ...(S.enfeites?.length ? ['!' + S.enfeites.map(e => String.fromCharCode(97 + ENFEITES.findIndex(o => o.id === e.t)) + [e.x, e.z].map(v => Math.max(0, Math.min(1295, Math.round(v*3) + 648)).toString(36).padStart(2,'0')).join('') + (e.r & 7)).join('')] : [])].join('\n');      // linha com ! = enfeites
  const b = btoa(String.fromCharCode(...new TextEncoder().encode(txt)));
  return 'floresta-' + b.replace(/=/g,'').replace(/\+/g,'-a').replace(/\//g,'-b');
}
function decodificar(cod) {
  try {
    const m = String(cod).match(/(?:floresta|fazenda)-([A-Za-z0-9-]+)/);
    if (!m) return null;
    const b = m[1].replace(/-a/g,'+').replace(/-b/g,'/');
    const t = new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(atob(b), c => c.charCodeAt(0)));
    const [nome, ...linhas] = t.split('\n'), l = linhas.filter(x => x[0] !== '!');
    const enfeites = (linhas.find(x => x[0] === '!')?.slice(1).match(/.{6}/g) || []).slice(0, MAX_ENFEITES).map(x => ({t:ENFEITES[x.charCodeAt(0) - 97]?.id, x:(parseInt(x.slice(1,3), 36) - 648)/3, z:(parseInt(x.slice(3,5), 36) - 648)/3, r:+x[5]})).filter(e => e.t && Number.isFinite(e.x + e.z + e.r));
    const fazenda = l.slice(0,60).map(x => {
      const n = x.charCodeAt(0), enc = n < 97, e = ESPECIES[n - (enc ? 65 : 97)], d = parseInt(x.slice(1,5), 36);
      if (!e || !(d >= 0)) throw 0;
      const c = {sp:e.id, ...(enc && {enc:1})};
      return {...c, nome:limpaNome(x.slice(5)) || quem(c).nome, chegou:d*864e5 + 432e5};
    });
    return fazenda.length ? {fazendaNome:limpaNome(nome,20), fazenda, enfeites} : null;
  } catch { return null; }
}
if (typeof module !== 'undefined') { globalThis.ENCANTADAS = require('./encantadas.js'); Object.assign(globalThis, require('./historias.js')); }
if (typeof module !== 'undefined') module.exports = {pedidosDoDia,cumprirPedido,descobrir,comprar,colocar,guardar,duplasDe,PREMIO,atualizar,completa,titulo,H,ESPECIES,novoJogo,sortear,passarTempo,falta,conferir,usarCodigo,agir,mandarParaFazenda,maisAvancado,codificar,decodificar};
