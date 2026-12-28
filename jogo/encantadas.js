// Versões raras de cada espécie: mesma forma, outra paleta. [nome, matiz, abertura, saturação mínima, x saturação, x claridade, conto]
const ENCANTADAS = {
  minotauro:['Minotauro de Obsidiana',268,.3,.22,.7,.72,'Nasceu no centro do labirinto, onde a luz nunca chegou. Brilha no escuro para compensar.'],
  ciclope:['Ciclope de Coral',10,.3,.5,1.1,1.05,'Pastoreia cavalos-marinhos. Nenhum fugiu, mas todos estão molhados.'],
  medusa:['Medusa de Rubi',348,.35,.45,1.15,1,'Em vez de pedra comum, transforma tudo em pedra preciosa. Faz fila na porta.'],
  troll:['Troll de Âmbar',36,.12,.6,1.1,1,'Tomou sol e, em vez de virar pedra, virou joia. Agora cobra o dobro.'],
  orc:['Orc Glacial',200,.25,.4,1,1.15,'A fogueira dele é azul e serve para gelar o suco.'],
  hidra:['Hidra de Lava',14,.4,.75,1.3,1,'Uma cabeça sopra a comida das outras. Nunca esfria a tempo.'],
  cerbero:['Cérbero Lunar',218,.2,.3,1,1.5,'Guarda o portão da lua. Uiva em três vozes, quase afinado.'],
  basilisco:['Basilisco de Ametista',282,.3,.45,1,1,'Pode olhar sem medo: o pior que acontece é um encanto.'],
  hipogrifo:['Hipogrifo da Aurora',325,.5,.45,1.1,1.08,'Aparece no primeiro minuto da manhã e cobra a reverência em dobro.'],
  lobisomem:['Lobisomem Escarlate',356,.2,.5,1,.98,'Só surge na lua vermelha. Penteia o pelo antes de assustar.'],
  esfinge:['Esfinge de Jade',156,.35,.4,1,.95,'Os enigmas dela não têm resposta. Ela também não sabia.'],
  centauro:['Centauro Estelar',236,.3,.45,1.1,.95,'Cada flecha que solta vira uma estrela cadente. Faça um pedido.'],
  sereia:['Sereia Abissal',278,.45,.4,1,.88,'Mora onde o mar é noite. Canta baixinho para não acordar as baleias.'],
  dragao:['Dragão de Gelo',198,.25,.55,.9,1.25,'Sopra neve em vez de fogo. Muito popular no verão.'],
  fenix:['Fênix Azul',212,.4,.7,1.05,1.05,'Renasce das cinzas mais fria e mais calma do que antes.'],
  unicornio:['Unicórnio da Meia-noite',248,.35,.42,1,.54,'O arco-íris dele só se vê no escuro.'],
  kraken:['Kraken Dourado',42,.3,.7,1.2,1.08,'Os navios que afunda voltam cheios de tesouro. Ninguém reclama.'],
  grifo:['Grifo de Prata',214,.2,.14,.25,1.12,'Trocou a guarda do ouro pela da prata. Diz que combina mais com as penas.'],
  yeti:['Yeti de Fogo',18,.3,.7,1.2,.8,'Derreteu o próprio iglu duas vezes. Hoje dorme ao ar livre.'],
  kitsune:['Kitsune Espectral',178,.3,.5,1,1.12,'Metade raposa, metade luar. As caudas somem quando ela ri.'],
  pegaso:['Pégaso do Crepúsculo',292,.5,.4,1.1,.86,'Só voa quando o dia acaba. Deixa um rastro cor-de-rosa no céu.'],
  leviata:['Leviatã Boreal',152,.5,.5,1,1.2,'Nada sob o gelo e acende as luzes do norte com a cauda.'],
  quimera:['Quimera Venenosa',92,.4,.35,.68,.9,'O leão, a cabra e a cobra enfim concordam: verde cai bem.'],
  harpia:['Harpia do Trovão',226,.3,.5,1.1,1,'Chega um segundo depois do relâmpago, sempre pedindo desculpa.'],
  hipocampo:['Hipocampo de Pérola',38,.3,.3,.5,1.6,'Dormiu dentro de uma ostra e acordou assim, brilhando.'],
  satiro:['Sátiro da Primavera',328,.4,.4,1,1.12,'Por onde dança, nasce flor. Já tropeçou em várias.'],
};

// Troca a cor sem mexer em contorno, olhos e brilhos. r, g, b de 0 a 1.
function encantar(id,r,g,b) {
  const max = Math.max(r,g,b), min = Math.min(r,g,b), l = (max+min)/2, d = max-min; if (max<.24||min>.955) return [r,g,b];
  const [,H,ab,smin,sm,lm] = ENCANTADAS[id], s0 = d ? d/(1-Math.abs(2*l-1)) : 0; let h = !d ? H : max===r ? 60*(((g-b)/d+6)%6) : max===g ? 60*((b-r)/d+2) : 60*((r-g)/d+4);
  const c = hex(esp(id).cor).map(v => v/255), M = Math.max(...c), m = Math.min(...c), D = M-m||1, h0 = 60*(M===c[0] ? ((c[1]-c[2])/D+6)%6 : M===c[1] ? (c[2]-c[0])/D+2 : (c[0]-c[1])/D+4);
  const dif = d ? ((h-h0+540)%360)-180 : 0; h = (H+dif*ab+720)%360; const s = Math.min(1,Math.max(s0*sm,smin*(l>.86 ? .6 : 1))), L = Math.max(.08,Math.min(.94,l*lm)), C = (1-Math.abs(2*L-1))*s, X = C*(1-Math.abs(h/60%2-1)), k = L-C/2, i = Math.floor(h/60);
  return [[C,X,0],[X,C,0],[0,C,X],[0,X,C],[X,0,C],[C,0,X]][i].map(v => v+k);
}
const tomEnc = {};
const corEncantada = (id,c) => tomEnc[id+c] ??= '#'+encantar(id,...hex(c).map(v => v/255)).map(v => Math.round(Math.max(0,Math.min(1,v))*255).toString(16).padStart(2,'0')).join('');
if (typeof module !== 'undefined') module.exports = ENCANTADAS;
