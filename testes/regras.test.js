const t=require('node:test'),a=require('node:assert');const R=require('../jogo/regras.js');const {H}=R;const N=R.ESPECIES.length;
const cuidar=S=>{const p=S.pet;if(p.dormindo)R.agir(S,'acordar');if(p.doente)R.agir(S,'remedio');
 while(p.fase===0){R.agir(S,'aquecer');R.conferir(S)}
 for(let i=0;i<6;i++)R.agir(S,'comer','pao');for(let i=0;i<50;i++){R.agir(S,'esfregar');R.agir(S,'carinho')}return R.conferir(S)};
function criar(S,passo,dormir){const ini=S.agora;R.sortear(S,S.agora);cuidar(S);
 while(S.pet.fase<3){if(dormir)R.agir(S,'dormir');R.passarTempo(S,S.agora+passo);cuidar(S);a.ok(S.agora-ini<30*24*H,'travou')}
 const d=(S.agora-ini)/H;R.mandarParaFazenda(S);return d}
t('mesmo jogando sem parar leva 21h',()=>{const S=R.novoJogo(1e12);const d=criar(S,H/12,true);a.ok(d>=21&&d<30,d+'h')});
t('4 visitas por dia dão 1 a 2 dias',()=>{const d=criar(R.novoJogo(1e12),6*H,true);a.ok(d>=24&&d<=48,d+'h')});
t('roleta não repete até sair todas',()=>{const S=R.novoJogo(0),v=[];for(let i=0;i<2*N;i++){v.push(R.sortear(S,0));S.pet=null}
 a.equal(new Set(v.slice(0,N)).size,N);a.equal(new Set(v.slice(N)).size,N)});
t('sortear de novo com criatura em casa não troca',()=>{const S=R.novoJogo(0);a.equal(R.sortear(S,0),R.sortear(S,0));a.equal(S.sorteios,1)});
t('relógio atrasado não muda nada',()=>{const S=R.novoJogo(9e9);R.sortear(S,9e9);const x=JSON.stringify(S);R.passarTempo(S,1);a.equal(JSON.stringify(S),x)});
t('abandono adoece, não mata, e remédio cura',()=>{const S=R.novoJogo(0);R.sortear(S,0);cuidar(S);R.passarTempo(S,90*24*H);a.ok(S.pet.doente);
 a.equal(R.conferir(S),'');a.ok(R.agir(S,'remedio'));a.ok(!S.pet.doente);a.equal(S.pet.fase,1)});
t('dormir uma noite não adoece',()=>{const S=R.novoJogo(1e12);R.sortear(S,1e12);cuidar(S);R.agir(S,'dormir');R.passarTempo(S,1e12+9*H);a.ok(!S.pet.doente);a.equal(S.pet.dormindo,0);a.ok(S.pet.comida>40)});
t('código da fazenda vai e volta com acento e HTML',()=>{const S=R.novoJogo(0);S.fazendaNome='Sítio do Zé ✨';S.fazenda=R.ESPECIES.map((e,i)=>({sp:e.id,nome:i?'Ção<b>'+i:'',chegou:1.8e12}));
 const c=R.codificar(S);a.match(c,/^[A-Za-z0-9-]+$/);const d=R.decodificar('https://x/y#'+c);a.equal(d.fazendaNome,S.fazendaNome);a.equal(d.fazenda[3].nome,'Ção<b>3');a.equal(d.fazenda.length,N);a.equal(R.decodificar(c.replace('floresta-','fazenda-')).fazenda.length,N)});
t('código inválido dá null',()=>{for(const x of ['','oi','fazenda-','fazenda-zzzz','fazenda-a-a-a',null])a.equal(R.decodificar(x),null)});
t('entre aparelhos vale o mais avançado',()=>{const x={sorteios:2,fazenda:[1],atos:3},y={sorteios:1,fazenda:[],atos:99};a.equal(R.maisAvancado(x,y),x);a.equal(R.maisAvancado(y,x),x);a.equal(R.maisAvancado(null,y),y)});

t('código /level leva à estrela pedida e mantém o nome',()=>{const S=R.novoJogo(1e12);R.sortear(S,1e12);S.pet.nome='Bia';const u=x=>[R.usarCodigo(S,x),S.pet.fase,S.pet.estrelas].join();
 a.equal(u('Lia'),',0,0');a.equal(u('<i>Lia</i>'),',0,0');a.equal(u('/oi'),',0,0');a.equal(u('/level0'),',0,0');a.equal(u('/level2'),'estrela,1,2');a.equal(R.conferir(S),'');a.equal(u('Bia /LEVEL3'),'evoluiu,2,0');a.equal(u('/level3'),'estrela,2,3');a.equal(u('/level9'),'evoluiu,3,0');a.equal(u('/level3'),'adulta,3,0');a.equal(S.pet.nome,'Bia');a.ok(R.mandarParaFazenda(S))});
t('código /level cura quem está doente',()=>{const S=R.novoJogo(0);R.sortear(S,0);cuidar(S);R.passarTempo(S,90*24*H);a.equal(R.usarCodigo(S,'/level1'),'estrela');a.ok(!S.pet.doente)});

const casa=(n,enc)=>R.ESPECIES.slice(0,n).map(e=>({sp:e.id,...(enc&&{enc:1}),nome:e.nome,chegou:1.8e12}));
t('depois das N comuns a roleta só dá encantadas, sem repetir',()=>{const S=R.novoJogo(1e12);const v=[];for(let i=0;i<2*N;i++){v.push(R.sortear(S,1e12));S.pet.fase=3;R.mandarParaFazenda(S);a.equal(R.titulo(S.fazenda),i<N-1?'':i<2*N-1?'Guardião da Floresta':'Guardião dos Encantados')}
 a.ok(v.slice(0,N).every(k=>!k.endsWith('*')));a.ok(v.slice(N).every(k=>k.endsWith('*')));a.equal(new Set(v).size,2*N);a.ok(S.fazenda.slice(N).every(c=>c.enc));R.sortear(S,1e12);a.equal(S.saco.length,2*N-1)});
t('quem já estava na segunda volta passa para as encantadas',()=>{const S=R.novoJogo(0);S.fazenda=casa(N);S.saco=['dragao','orc'];a.ok(R.sortear(S,0).endsWith('*'));a.equal(S.saco.length,N-1)});
t('código /encantada alterna e continua contando certo',()=>{const S=R.novoJogo(0);R.sortear(S,0);S.pet.nome='Bia';a.equal(R.usarCodigo(S,'/encantada'),'encantada');a.equal(S.pet.enc,1);S.pet.fase=3;R.mandarParaFazenda(S);S.saco=[];const k=R.sortear(S,0);a.ok(!k.endsWith('*'));a.equal(S.saco.length,N-1)});
t('link guarda encantadas e, com mais de 60, uma de cada',()=>{const S=R.novoJogo(0);S.fazenda=[...casa(N),...casa(N,1),...casa(N),...casa(N)];const d=R.decodificar(R.codificar(S));a.equal(d.fazenda.length,60);a.equal(R.titulo(d.fazenda),'Guardião dos Encantados');a.equal(d.fazenda.find(c=>c.enc&&c.sp==='unicornio').nome,'Unicórnio')});

t('jogo antigo com goblin vira troll e não perde nada', () => {
  const R = require('../jogo/regras.js'), S = R.novoJogo(0);
  S.fazenda = [{sp:'goblin',nome:'Goblin',nasceu:1,chegou:2},{sp:'goblin',nome:'Zeca',nasceu:1,chegou:2},{sp:'goblin',enc:1,nome:'Goblin Dourado',nasceu:1,chegou:2},{sp:'orc',nome:'Orc',nasceu:1,chegou:2}];
  S.pet = {sp:'goblin',nome:'',fase:2,estrelas:3}; S.saco = ['goblin','goblin*','yeti'];
  R.atualizar(S);
  require('assert').deepEqual(S.fazenda.map(c => c.sp+':'+c.nome), ['troll:Troll','troll:Zeca','troll:Troll de Âmbar','orc:Orc']);
  require('assert').deepEqual([S.pet.sp,S.pet.fase,S.pet.estrelas], ['troll',2,3]);
  require('assert').equal(R.atualizar(null), null);
  require('assert').ok(!R.ESPECIES.some(e => e.id==='goblin') && R.ESPECIES.length===N);
});

t('espécies novas entram na roleta de quem já jogava',()=>{const novas=['pegaso','leviata','quimera','harpia','hipocampo','satiro'];
 const S=R.novoJogo(0);S.fazenda=casa(10);S.pet={sp:R.ESPECIES[10].id};S.saco=R.ESPECIES.slice(11,20).map(e=>e.id);R.atualizar(S);a.deepEqual([...S.saco].sort(),R.ESPECIES.slice(11).map(e=>e.id).sort());const n=S.saco.length;R.atualizar(S);a.equal(S.saco.length,n);
 const V=R.novoJogo(0);V.fazenda=casa(20);V.saco=['orc*','yeti*'];R.atualizar(V);a.equal(R.titulo(V.fazenda),'');a.ok(novas.includes(R.sortear(V,0)));a.equal(V.saco.length,5)});
t('o link distingue todas as espécies e encantadas',()=>{const S=R.novoJogo(0);S.fazenda=[...casa(N),...casa(N,1)];const d=R.decodificar(R.codificar(S));a.deepEqual(d.fazenda.map(c=>c.sp+!!c.enc),S.fazenda.map(c=>c.sp+!!c.enc))});

const cheia=()=>{const S=R.novoJogo(1e12);S.fazenda=casa(N);return S};
t('toda criatura tem pedido próprio e pelo menos duas duplas',()=>{for(const e of R.ESPECIES){a.ok(PEDIDOS[e.id],e.id);if(PEDIDOS[e.id][1])a.ok(COISAS[PEDIDOS[e.id][1]],e.id);a.ok(DUPLAS.filter(d=>d.a===e.id||d.b===e.id).length>=2,e.id)}
 a.equal(new Set(DUPLAS.map(d=>d.id)).size,DUPLAS.length);for(const d of DUPLAS)a.ok(R.ESPECIES.some(e=>e.id===d.a)&&R.ESPECIES.some(e=>e.id===d.b),d.id)});
t('pedidos: um conjunto por dia, sem trocar ao recarregar, com prêmio ao fechar',()=>{const S=cheia();a.ok(R.pedidosDoDia(S,1e12));const l=JSON.stringify(S.pedidos);a.ok(!R.pedidosDoDia(S,1e12+6e4));a.equal(JSON.stringify(S.pedidos),l);a.equal(S.pedidos.l.length,3);a.equal(new Set(S.pedidos.l.map(p=>p.i)).size,3);
 S.pedidos.l.forEach(p=>delete p.dupla);a.ok(!R.cumprirPedido(S,0).presente);a.equal(R.cumprirPedido(S,0),null);R.cumprirPedido(S,1);const r=R.cumprirPedido(S,2);a.ok(S.guardados[r.presente]===1);a.equal(S.sementes,15);a.ok(!R.pedidosDoDia(S,1e12+6e4));a.ok(R.pedidosDoDia(S,1e12+30*H));a.equal(S.pedidos.l.length,3)});
t('pedidos: floresta vazia não pede, e quem chega já pode pedir',()=>{const S=R.novoJogo(1e12);R.pedidosDoDia(S,1e12);a.equal(S.pedidos.l.length,0);S.fazenda=casa(1);a.ok(R.pedidosDoDia(S,1e12));a.equal(S.pedidos.l.length,1)});
t('visita só com quem mora na floresta',()=>{for(let k=0;k<300;k++){const S=R.novoJogo(1e12);S.fazenda=casa(8);R.pedidosDoDia(S,1e12);for(const p of S.pedidos.l)if(p.tipo==='visita')a.ok(S.fazenda.some(c=>c.sp===p.com)&&DUPLAS.some(d=>d.id===p.dupla))}});
t('enfeites: comprar, colocar, guardar, levar no link',()=>{const S=cheia();a.ok(!R.comprar(S,'fonte'));S.sementes=24;a.ok(R.comprar(S,'fonte'));a.ok(R.comprar(S,'flores'));a.equal(S.sementes,0);a.ok(R.colocar(S,'fonte',-12.4,30,3));a.ok(!R.colocar(S,'fonte',0,0,0));a.ok(R.colocar(S,'flores',0,5,7));
 const c=R.codificar(S);a.match(c,/^[A-Za-z0-9-]+$/);const d=R.decodificar(c);a.equal(d.fazenda.length,N);a.deepEqual(d.enfeites.map(e=>[e.t,Math.round(e.x),Math.round(e.z),e.r]),[['fonte',-12,30,3],['flores',0,5,7]]);a.ok(R.guardar(S,0));a.equal(S.guardados.fonte,1);a.equal(S.enfeites.length,1)});
t('álbum: cada cena conta uma vez',()=>{const S=cheia();a.ok(R.descobrir(S,'medusa-pegaso'));a.ok(!R.descobrir(S,'medusa-pegaso'));a.ok(!R.descobrir(S,'nada'));a.equal(S.sementes,3)});
t('salvo antigo ganha os campos novos',()=>{const S={v:1,agora:0,atos:0,sorteios:0,fazendaNome:'',fazenda:casa(2),pet:null,saco:[]};R.atualizar(S);a.equal(S.sementes,0);a.deepEqual(S.album,{});R.pedidosDoDia(S,1e12);a.equal(S.pedidos.l.length,2)});
