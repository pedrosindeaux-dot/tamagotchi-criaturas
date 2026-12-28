{
const ENDERECO='https://claude.ai/artifact/E4fxLQgENBkoCnGdcnbzAX', CHAVE='fazenda-mitica-v1';
const $=i=>document.getElementById(i), txt=(i,t)=>{if($(i).textContent!==t)$(i).textContent=t};
const calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
let S=null, visita=null, tela='cuidar', modo='', girando=false, jogo=null, nuvem={pronta:false}, recado='', recadoAte=0, F=null;

/* ---------- salvamento ---------- */
const lerLocal=()=>{try{const s=JSON.parse(localStorage.getItem(CHAVE));return s?.v===1?s:null}catch{return null}};
let gravando=false,sujo=false,relogio=0;
function salvar(ja){try{localStorage.setItem(CHAVE,JSON.stringify(S))}catch{}
  if(!nuvem.pronta)return;sujo=true;clearTimeout(relogio);relogio=setTimeout(enviar,ja?0:3000)}
async function enviar(){if(gravando||!sujo||!nuvem.pronta)return;gravando=true;sujo=false;
  try{await nuvem.doc.set({jogo:JSON.stringify(S)});nuvem.ok=true}catch{nuvem.ok=false}
  gravando=false;ondeSalva();if(sujo)relogio=setTimeout(enviar,3000)}
async function buscar(){           // só grava na conta depois de uma leitura que deu certo
  const r=await nuvem.doc.get();if(r.metadata?.fromCache&&!r.exists)throw 0;
  let l=null;if(r.exists)try{l=JSON.parse(r.data().jogo)}catch{}
  if(l?.v===1&&!girando&&!jogo){const m=maisAvancado(S,l);if(m===l&&S!==l){const muda=!S||S.atos!==l.atos||S.sorteios!==l.sorteios||S.fazenda.length!==l.fazenda.length;if(muda){S=l;F=null;try{localStorage.setItem(CHAVE,JSON.stringify(S))}catch{}}}}
  nuvem.pronta=true;nuvem.ok=true}
async function ligarNuvem(){try{const c=window.claude;if(!c?.use)return;const[db,u]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!u)return;const id=await u.id();if(!id)return;
  nuvem.doc=db.doc('data/users/'+id+'/save');await buscar();if(S){salvar(true);mostrar()}}catch{}ondeSalva()}
const ondeSalva=()=>txt('onde',nuvem.pronta&&nuvem.ok?'Progresso salvo na sua conta.':'Progresso salvo só neste aparelho.');

/* ---------- textos ---------- */
const nomePet=()=>S.pet.nome||esp(S.pet.sp).nome;
const dura=ms=>{const m=Math.max(1,Math.ceil(ms/6e4));return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'')};
function dizer(t,seg=3.5){recado=t;recadoAte=Date.now()+seg*1000;fala()}
function fala(){const p=S?.pet;if(!p)return;if(Date.now()<recadoAte)return txt('fala',recado);
  if(jogo)return txt('fala','Leve o cesto até a comida e desvie das pedras.');
  if(p.fase===0)return txt('fala','Toque no ovo várias vezes para aquecer.');
  if(p.fase===3)return txt('fala',nomePet()+' cresceu! Está na hora de conhecer a fazenda.');
  if(p.doente)return txt('fala',nomePet()+' ficou sem cuidado e adoeceu. Dê o remédio.');
  if(p.dormindo)return txt('fala',nomePet()+' está dormindo. Dormindo, sente menos fome.');
  if(modo==='banho')return txt('fala','Esfregue '+nomePet()+' com o dedo até brilhar.');
  const f=falta(S),q={comida:'está com fome',limpeza:'precisa de banho',alegria:'quer atenção',energia:'está com sono'},b=f.filter(k=>q[k]);
  if(b.length)return txt('fala',nomePet()+' '+q[b.sort((x,y)=>p[x]-p[y])[0]]+'.');
  txt('fala','Tudo em ordem. Volte em '+dura(ESPERA-(S.agora-p.ultima))+' para ganhar a próxima estrela.')}

/* ---------- ícones ---------- */
const icone={
  banho(P){P.parte('#4fb4e0',[['p',10,1,16,11,10,14,4,11],['e',10,12,6.2,5.6]]);P.bloco(7,11,2,3,'#fff')},
  carinho(P){P.parte('#e8485f',[['e',6.5,7.5,4.8,4.6],['e',13.5,7.5,4.8,4.6],['p',2,9.5,18,9.5,10,18]]);P.bloco(5,6,2,2,'#fff')},
  brincar(P){P.parte('#f2b632',[['e',10,10,7.5,7.5]]);P.parte('#d8432f',[['p',10,2,14,10,10,18,6,10]],1)},
  dormir(P){P.parte('#ffd98a',[['e',10,10,8,8]]);for(let y=0;y<20;y++)for(let x=0;x<20;x++)if((x-13.5)**2+(y-7.5)**2<42)P.g[y*20+x]=null},
  remedio(P){P.parte('#b9dfe8',[['p',8,3,12,3,12,8,17,17,3,17,8,8]]);P.parte('#e85fa0',[['p',6,12,14,12,16,16,4,16]],1);P.parte('#a8713f',[['l',8,3,12,3,1.6]])}};
const desenhoIcone=id=>{const c=document.createElement('canvas');c.width=c.height=20;let o;if(icone[id]){const P=new Px(20,20);icone[id](P);o=P.contorno().tela()}else o=comida(id==='comida'?'carne':id);c.getContext('2d').drawImage(o,0,0);c.setAttribute('aria-hidden','true');return c};
for(const b of document.querySelectorAll('[data-i]'))b.prepend(desenhoIcone(b.dataset.i));
COMIDAS.forEach(([id,n])=>{const b=document.createElement('button');b.id='c-'+id;b.append(desenhoIcone(id),n);b.onclick=()=>alimentar(id);$('bandeja').append(b)});

/* ---------- quarto ---------- */
const QW=150,QH=124,q=$('quarto').getContext('2d');let fundoQ={};
function quarto(per){if(fundoQ[per])return fundoQ[per];const c=document.createElement('canvas');c.width=QW;c.height=QH;const k=c.getContext('2d');
  k.fillStyle='#f3c98b';k.fillRect(0,0,QW,QH);k.fillStyle='#eab974';for(let x=0;x<QW;x+=20)k.fillRect(x,0,10,92);
  k.fillStyle='#a8623f';k.fillRect(0,88,QW,4);k.fillStyle='#c98250';k.fillRect(0,92,QW,40);k.fillStyle='#b5713f';for(let y=99;y<QH;y+=8)k.fillRect(0,y,QW,1);for(let i=0;i<14;i++)k.fillRect(i*31%QW,92+(i%4)*8,1,8);
  const j=document.createElement('canvas');j.width=44;j.height=38;ceu(j.getContext('2d'),44,40,per,38);k.fillStyle='#7a4630';k.fillRect(8,14,50,44);k.drawImage(j,11,17);const g=k;g.fillStyle=per==='noite'?'#24483f':'#74b85a';g.fillRect(11,46,44,9);if(per==='noite'){g.fillStyle='#fff2c0';g.fillRect(40,22,7,7)}g.fillStyle='#7a4630';g.fillRect(32,17,2,38);g.fillRect(11,34,44,2);g.fillStyle='#8f553a';g.fillRect(5,57,56,4);
  const P=new Px(QW,QH);P.parte('#8a5638',[['p',96,44,96,39,145,39,145,44]]);P.parte('#2c8a86',[['p',101,39,101,24,107,24,107,39]]);P.parte('#d8432f',[['p',108,39,108,21,113,21,113,39]]);P.parte('#f2b632',[['p',114,39,114,26,119,26,119,39]]);P.parte('#c9734a',[['p',128,39,126,31,140,31,138,39]]);for(const d of[-6,0,6])P.parte('#4a9a4c',[['l',133,31,133+d,20+Math.abs(d)*.6,2,.8]]);
  P.parte('#2c7f7d',[['e',75,111,56,11]]);P.parte('#f6e3b8',[['e',75,111,46,8]]);P.parte('#2c7f7d',[['e',75,111,40,6.4]]);k.drawImage(P.tela(),0,0);return fundoQ[per]=c}
// a vida do quarto mora em quarto.js
const efeito=Palco.efeito;
function pintarQuarto(t,dt){const per=periodo();q.imageSmoothingEnabled=false;Palco.pintar(q,S.pet,{per,fundo:quarto(per),modo,jogo:!!jogo,dt});if(jogo){rodarJogo();Palco.pintarGraos(q)}}

/* ---------- minijogo: cesto ---------- */
const cesto=(()=>{const P=new Px(30,18);P.parte('#c98a4a',[['p',2,5,27,5,23,16,6,16]]);for(let i=0;i<4;i++)P.bloco(6+i*5,8,3,1,'#8a5a34').bloco(8+i*4,12,3,1,'#8a5a34');P.parte('#e0a860',[['l',3,5,26,5,1.8]]);return P.contorno().tela()})();
const rocha=(()=>{const P=new Px(20,20);pedra(P,9,11,6,'#6f6a7a');return P.contorno().tela()})();
let tecla=0;
function comecarJogo(){jogo={x:75,alvo:75,fim:performance.now()+20000,prox:0,itens:[],pontos:0};recadoAte=0;mostrar();$('quarto').focus({preventScroll:true})}
function rodarJogo(){const g=performance.now(),j=jogo;if(tecla)j.alvo=Math.max(14,Math.min(136,j.alvo+tecla*6));j.x+=(j.alvo-j.x)*.45;
  if(g>j.prox&&g<j.fim-1500){const m=Math.random()<.27;j.itens.push({m,c:m?rocha:comida(COMIDAS[Math.floor(Math.random()*6)][0]),x:14+Math.random()*122,y:-16,v:2.4+Math.random()*1.4});j.prox=g+620}
  j.itens=j.itens.filter(i=>{i.y+=i.v;q.drawImage(i.c,Math.round(i.x-10),Math.round(i.y-10));if(i.y>100&&i.y<112&&Math.abs(i.x-j.x)<17){if(i.m){j.pontos=Math.max(0,j.pontos-1);dizer('Ai, uma pedra!',1)}else{j.pontos++;efeito('brilho',i.x,102,5)}return false}return i.y<QH+10});
  q.drawImage(cesto,Math.round(j.x-15),104);q.fillStyle='#2a1530';q.fillRect(4,4,QW-8,5);q.fillStyle='#ffd23f';q.fillRect(5,5,Math.max(0,(QW-10)*(j.fim-g)/20000),3);
  txt('placar',j.pontos+(j.pontos===1?' acerto':' acertos'));
  if(g>j.fim){const n=j.pontos;jogo=null;agir(S,'brincar',n);efeito('amor',75,60,8);Palco.fazer('dancar');depois(n>=8?'Que pontaria! '+nomePet()+' adorou.':nomePet()+' se divertiu com você.')}}

/* ---------- ações ---------- */
function depois(t){festejar(conferir(S),t)}
function festejar(r,t){if(r==='estrela'){efeito('brilho',75+Palco.x,50,24);Palco.estrela();novaEstrela=true;dizer('Estrela ganha! '+nomePet()+' está crescendo bem.',5)}
  else if(r==='evoluiu'){modo='';abrirBandeja(false);S.atos++;salvar(true);const p=S.pet;dizer(p.fase===1?'O ovo está se mexendo…':'O que está acontecendo com '+nomePet()+'?',5);
    return Palco.evoluir(p.fase-1,p.fase,()=>{if(S.pet!==p)return mostrar();dizer(p.fase===1?'Nasceu! Diga oi para '+nomePet()+'.':p.fase===2?nomePet()+' evoluiu e agora é jovem!':nomePet()+' chegou à fase adulta!',6);mostrar()})}
  else if(t)dizer(t);if(r)S.atos++;salvar(!!r);mostrar()}
function alimentar(id){if(S.pet.comida>=95)return dizer(nomePet()+' está de barriga cheia.');const r=agir(S,'comer',id);if(!r)return;Palco.comer(id,r==='favorita');if(r==='favorita')efeito('amor',75+Palco.x,50,9);depois(r==='favorita'?'É a comida favorita de '+nomePet()+'!':'Nhac! Estava bom.')}
function esfregar(x=75,y=75){if(agir(S,'esfregar')){Palco.esfregar(x,y);efeito('bolha',x,y,2);if(S.pet.limpeza>=100){modo='';Palco.limpo();depois(nomePet()+' ficou brilhando.')}else{conferirQuieto()}}}
function acariciar(x=75,y=50){Palco.acariciar();if(agir(S,'carinho')){efeito('amor',x,y-8,1);conferirQuieto()}else if(S.pet.alegria>=80&&Date.now()>recadoAte)dizer('Quanto carinho! Agora, para ficar ainda mais feliz, só brincando.')}
let quieto=0;function conferirQuieto(){if(!falta(S).length)return depois();clearTimeout(quieto);quieto=setTimeout(()=>{if(S){salvar();}},600);barras();fala()}
function aquecer(){if(agir(S,'aquecer')){Palco.aquecer();efeito('brilho',75,75,2);depois()}}
const abrirBandeja=v=>{$('bandeja').hidden=!v;$('b-comida').setAttribute('aria-expanded',v)};
$('b-comida').onclick=()=>{modo='';abrirBandeja($('bandeja').hidden);fala();botoes()};
$('b-banho').onclick=()=>{abrirBandeja(false);if(S.pet.limpeza>=100)return dizer(nomePet()+' já está brilhando.');if(modo!=='banho'){modo='banho';recadoAte=0;fala();botoes()}else for(let i=0;i<4&&modo;i++)esfregar(60+i*10,60+i*8)};
$('b-carinho').onclick=()=>{modo='';abrirBandeja(false);botoes();for(let i=0;i<4&&acordada(S.pet);i++)acariciar(65+Palco.x+i*7,52)};
$('b-brincar').onclick=()=>{modo='';abrirBandeja(false);if(S.pet.energia<15)return dizer(nomePet()+' está sem energia para brincar. Ponha para dormir.');comecarJogo()};
$('b-dormir').onclick=()=>{modo='';abrirBandeja(false);const d=S.pet.dormindo;if(!d&&S.pet.energia>=95)return dizer(nomePet()+' está sem sono agora.');agir(S,d?'acordar':'dormir');recadoAte=0;depois()};
$('b-remedio').onclick=()=>{if(agir(S,'remedio')){efeito('brilho',75,60,14);Palco.fazer('pular');depois(nomePet()+' melhorou! Agora precisa de comida e banho.')}};
$('b-aquecer').onclick=aquecer;
$('cuidar').addEventListener('click',e=>{if(Palco.ocupado){e.stopPropagation();e.preventDefault()}},true);       // evolução e despedida não aceitam toque
const ponto=e=>{const r=$('quarto').getBoundingClientRect();return[(e.clientX-r.left)*QW/r.width,(e.clientY-r.top)*QH/r.height]};let ult=null;
$('quarto').onpointerdown=e=>{if(!S?.pet||Palco.ocupado)return;$('quarto').setPointerCapture(e.pointerId);const p=ponto(e);ult=p;if(jogo){jogo.alvo=p[0];return}if(S.pet.fase===0)aquecer();else if(modo==='banho')esfregar(...p);else if(acordada(S.pet)&&Math.abs(p[0]-75-Palco.x)<42&&p[1]>25)acariciar(...p)};
$('quarto').onpointermove=e=>{if(!S?.pet||Palco.ocupado)return;const p=ponto(e);if(jogo){jogo.alvo=Math.max(14,Math.min(136,p[0]));return}if(!ult||Math.hypot(p[0]-ult[0],p[1]-ult[1])<7)return;ult=p;if(!acordada(S.pet)||Math.abs(p[0]-75-Palco.x)>46||p[1]<22)return;modo==='banho'?esfregar(...p):acariciar(...p)};
$('quarto').onpointerup=$('quarto').onpointercancel=()=>ult=null;
addEventListener('keydown',e=>{if(jogo&&/^Arrow(Left|Right)$/.test(e.key)){tecla=e.key==='ArrowLeft'?-1:1;e.preventDefault()}});addEventListener('keyup',()=>tecla=0);

/* ---------- roleta ---------- */
const rk=$('disco').getContext('2d');let setores=[],giro=0,luzes=0,premio=-1,papeis=[];
const montarSetores=()=>{const b=S.saco.length?S.saco:ESPECIES.map(e=>e.id);setores=[...b];while(setores.length<8)setores.push(...b)};
function pintarDisco(){const c=320,R=304,n=setores.length,a=2*Math.PI/n;rk.setTransform(1,0,0,1,0,0);rk.clearRect(0,0,640,640);rk.imageSmoothingEnabled=false;rk.translate(c,c);rk.rotate(giro);
  setores.forEach((id,i)=>{rk.beginPath();rk.moveTo(0,0);rk.arc(0,0,R,i*a-a/2-Math.PI/2,i*a+a/2-Math.PI/2);rk.closePath();rk.fillStyle=n%2&&i===n-1?'#f2a63f':i%2?'#fff1cf':'#2c7f7d';rk.fill();rk.strokeStyle='#2a1530';rk.lineWidth=4;rk.stroke();
    rk.save();rk.rotate(i*a);const z=n>14?1.35:1.8,s=criatura(id,1,'ok',0);rk.drawImage(s,-42*z,-R+(n>14?18:14)-26*z,84*z,82*z);rk.restore()});
  if(premio>=0&&Math.floor(luzes*9)%2){rk.beginPath();rk.moveTo(0,0);rk.arc(0,0,R,premio*a-a/2-Math.PI/2,premio*a+a/2-Math.PI/2);rk.fillStyle='rgba(255,240,150,.6)';rk.fill()}
  rk.beginPath();rk.arc(0,0,R,0,7);rk.lineWidth=20;rk.strokeStyle='#2a1530';rk.stroke();rk.beginPath();rk.arc(0,0,58,0,7);rk.fillStyle='#ffd23f';rk.fill();rk.lineWidth=8;rk.stroke();rk.rotate(-giro);rk.drawImage(estrela,-33,-33,66,66);
  for(let i=0;i<24;i++){const g=i*Math.PI/12,on=(i+Math.floor(luzes*(girando?9:3)))%3===0||premio>=0&&Math.floor(luzes*9)%2;rk.fillStyle=on?'#fff6b8':'#c98a28';rk.beginPath();rk.arc(Math.cos(g)*R,Math.sin(g)*R,6.5,0,7);rk.fill()}
  for(const c of papeis){rk.save();rk.translate(c.x,c.y);rk.rotate(c.r);rk.fillStyle=c.c;rk.fillRect(-7,-4,14,8);rk.restore()}}
function comemorar(i,fim){premio=i;const t0=performance.now(),cor=['#ee6a6a','#f7d95a','#7fcf7a','#5fb4e0','#f08ac0','#fff'];papeis=Array.from({length:70},()=>{const g=Math.random()*7,v=200+Math.random()*420;return{x:0,y:0,vx:Math.cos(g)*v,vy:Math.sin(g)*v-200,r:g,c:cor[Math.floor(Math.random()*6)]}});let u=t0;
  const passo=t=>{const d=Math.max(0,Math.min(.05,(t-u)/1000));u=t;luzes=t/1000;for(const c of papeis){c.vy+=620*d;c.x+=c.vx*d;c.y+=c.vy*d;c.r+=d*7}pintarDisco();if(t-t0<1500)requestAnimationFrame(passo);else{premio=-1;papeis=[];fim()}};requestAnimationFrame(passo)}
let tique=0,dente=0;const ponteiro=(v,n)=>{const s=Math.floor(giro/(2*Math.PI/n)+.5);if(s!==dente){dente=s;tique=1}tique*=.8;$('disco').parentNode.style.setProperty('--tique',(-tique*22)+'deg')}
const estrela=(()=>{const P=new Px(22,22),a=[];for(let i=0;i<10;i++){const r=i%2?4.2:9.6,t=-Math.PI/2+i*Math.PI/5;a.push(11+Math.cos(t)*r,11.5+Math.sin(t)*r)}P.parte('#e8543d',[['p',...a]]);return P.contorno().tela()})();
$('girar').onclick=()=>{if(girando||S.pet)return;girando=true;$('girar').disabled=true;montarSetores();S.agora=Math.max(S.agora,Date.now());const sp=sortear(S,S.agora);salvar(true);
  const op=setores.map((s,i)=>s===sp?i:-1).filter(i=>i>=0),alvo=op[Math.floor(Math.random()*op.length)],n=setores.length,a=2*Math.PI/n,ini=giro%(2*Math.PI);
  const fim=2*Math.PI*(calmo?1:7)-alvo*a+(Math.random()-.5)*a*.6,T=calmo?300:5200,t0=performance.now();txt('dica','Girando…');
  const passo=t=>{const k=Math.min(1,(t-t0)/T);giro=ini+(fim-ini)*(1-(1-k)**3.4);luzes=t/1000;pintarDisco();if(!calmo)ponteiro(0,n);if(k<1)return requestAnimationFrame(passo);const fecha=()=>{girando=false;$('girar').disabled=false;revelar()};txt('dica',esp(sp).nome+'!');calmo?setTimeout(fecha,500):comemorar(alvo,fecha)};requestAnimationFrame(passo)};
function por(id,cv,esc){const c=$(id);c.width=84;c.height=82;c.getContext('2d').drawImage(cv,0,0)}
function revelar(){const e=esp(S.pet.sp);mostrar();por('r-arte',criatura(e.id,0),1);txt('r-nome','Saiu: '+e.nome+'!');txt('r-conto',e.conto);$('r-campo').value=S.pet.nome;$('r-campo').placeholder=e.nome;$('d-nome').showModal()}
$('f-nome').onsubmit=ev=>{ev.preventDefault();const r=usarCodigo(S,$('r-campo').value);if(r!==null){$('d-nome').close();if(r==='estrela'||r==='evoluiu')return festejar(r);return dizer(r==='adulta'?nomePet()+' já é adulta. Leve para a fazenda.':'Esse código não existe. Use /level1, /level2, /level3 ou /level4.',6)}
  const n=limpaNome($('r-campo').value);if(S.pet&&n!==S.pet.nome){S.pet.nome=n;S.atos++;salvar(true)}$('d-nome').close();mostrar()};
$('r-campo').oninput=()=>{const c=$('r-campo');if(!c.value.includes('/'))c.value=[...c.value].slice(0,14).join('')};      // com / pode ser um código, que é mais longo
$('nome').onclick=()=>revelarNome();function revelarNome(){const e=esp(S.pet.sp);por('r-arte',criatura(e.id,S.pet.fase));txt('r-nome',e.nome);txt('r-conto',e.conto);$('r-campo').value=S.pet.nome;$('r-campo').placeholder=e.nome;$('d-nome').showModal()}

/* ---------- fazenda ---------- */
const fz=$('campo'),fk=fz.getContext('2d'),rolo=$('rolo');let esc=1,mor=[];
const dono=()=>visita||S;
function arrumarFazenda(){const h=rolo.clientHeight,w=rolo.clientWidth;if(!h||!w)return;esc=h/ALT;F=montarFazenda(dono().fazenda,periodo(),Math.ceil(w/esc));fz.width=F.w;fz.height=ALT;fz.style.width=F.w*esc+'px';fz.style.height=h+'px';F.de=dono()}
new ResizeObserver(()=>{F=null}).observe(rolo);
// 3D quando o aparelho aguenta; o cenário 2D fica de reserva
let tres='',cena='',deQuem=null,novato=null,toque=null;const palco3=$('cena');
function ligar3D(){if(tres)return;tres='abrindo';Fazenda3D.iniciar(palco3).then(()=>{tres='pronto';$('abrindo').hidden=true;palco3.hidden=false;$('camera').hidden=false},e=>{console.warn(e);tres='falhou';$('abrindo').hidden=true;palco3.hidden=true;rolo.hidden=false})}
function cena3D(dt){const d=dono(),per=periodo(),k=d.fazenda.map(c=>c.sp).join();
  if(cena!==k||deQuem!==d){const outro=deQuem!==d;Fazenda3D.montar(d,per,novato?.nova?novato.sp:null);cena=k;deQuem=d;Fazenda3D.passo(.001);if(outro&&!novato)Fazenda3D.visao(true)}
  else if(Fazenda3D.atual.per!==per)Fazenda3D.luz(per);
  if(novato){Fazenda3D.seguir(d.fazenda.length-1);novato=null}Fazenda3D.passo(dt)}
palco3.onpointerdown=e=>{toque=e.isPrimary?{x:e.clientX,y:e.clientY}:null};
palco3.onpointerup=e=>{if(toque&&Math.hypot(e.clientX-toque.x,e.clientY-toque.y)<9){const c=Fazenda3D.tocar(e.clientX,e.clientY);if(c)cartao(c)}toque=null};
$('ver-tudo').onclick=()=>Fazenda3D.visao();$('perto').onclick=()=>Fazenda3D.zoom(.7);$('longe').onclick=()=>Fazenda3D.zoom(1.4);
function pintarCampo(t){if(!F||F.de!==dono()||F.per!==periodo())arrumarFazenda();if(!F)return;fk.imageSmoothingEnabled=false;mor=moradores(F,dono().fazenda,calmo?1:t);pintarFazenda(fk,F,mor)}
let arr=null;
rolo.onpointerdown=e=>{arr={x:e.clientX,s:rolo.scrollLeft,m:0,rato:e.pointerType==='mouse'}};
addEventListener('pointermove',e=>{if(!arr)return;arr.m=Math.max(arr.m,Math.abs(e.clientX-arr.x));if(arr.rato)rolo.scrollLeft=arr.s-(e.clientX-arr.x)});
addEventListener('pointerup',()=>setTimeout(()=>arr=null,0));addEventListener('pointercancel',()=>arr=null);
fz.onclick=e=>{if(arr?.m>8)return;const r=fz.getBoundingClientRect(),x=(e.clientX-r.left)/esc,y=(e.clientY-r.top)/esc;const m=[...mor].reverse().find(m=>Math.abs(m.x-x)<30&&y<m.y&&y>m.y-72);if(m)cartao(m.c)};
function irPara(sp,suave=true){if(!F||F.de!==dono())arrumarFazenda();const c=F?.casas.find(c=>c.id===sp);if(c)rolo.scrollTo({left:(c.x+120)*esc-rolo.clientWidth/2,behavior:suave&&!calmo?'smooth':'auto'})}
const data=t=>new Date(t).toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'});
function cartao(c){const e=esp(c.sp);por('m-arte',criatura(e.id,3,'feliz'));txt('m-nome',c.nome);txt('m-tipo',e.nome+' · '+e.casa);txt('m-conto',e.conto);txt('m-data','Mora aqui desde '+data(c.chegou)+'.');{const f=tres==='pronto'&&Fazenda3D.fazendo(c);$('m-agora').hidden=!f;txt('m-agora',f?'Agora: '+f.toLowerCase()+'.':'')}$('d-morador').showModal()}
function listaMoradores(){const l=dono().fazenda;$('moradores').replaceChildren(...l.map((c,i)=>{const b=document.createElement('button'),s=document.createElement('canvas');s.width=84;s.height=82;s.getContext('2d').drawImage(criatura(c.sp,3),0,0);s.setAttribute('aria-hidden','true');b.append(s,c.nome);b.onclick=()=>{if(tres==='pronto'){Fazenda3D.seguir(i);txt('aviso',c.nome+': '+Fazenda3D.fazendo(c).toLowerCase()+'. Toque na criatura para ver a ficha.')}else{irPara(c.sp);cartao(c)}};return b}))}
$('levar').onclick=()=>{txt('fala','Até logo, quarto! '+nomePet()+' está de mudança.');recadoAte=0;Palco.sair(levar)};
function levar(){if(!S.pet)return;const nova=!S.fazenda.some(c=>c.sp===S.pet?.sp),c=mandarParaFazenda(S);if(!c)return;salvar(true);F=null;novato={sp:c.sp,nova};ir('fazenda');if(tres==='falhou')requestAnimationFrame(()=>irPara(c.sp));
  txt('aviso',nova?c.nome+' chegou, e a fazenda ganhou um habitat novo: '+esp(c.sp).casa+'.':c.nome+' chegou e vai dividir o habitat com a família.')}
$('nova').onclick=()=>ir('cuidar');
$('mostrar').onclick=()=>{$('s-nome').value=S.fazendaNome;atualizaLink();txt('s-ok','');$('d-mostrar').showModal()};
const atualizaLink=()=>{$('s-link').value=ENDERECO+'#'+codificar(S)};
$('s-nome').oninput=()=>{S.fazendaNome=limpaNome($('s-nome').value,20);atualizaLink();txt('s-ok','')};$('d-mostrar').onclose=()=>{S.atos++;salvar();mostrar()};
$('s-copiar').onclick=async()=>{try{await navigator.clipboard.writeText($('s-link').value);txt('s-ok','Link copiado. Agora é só colar na conversa com seus amigos.')}catch{$('s-link').focus();$('s-link').select();txt('s-ok','Não deu para copiar sozinho. O link está selecionado: copie por aqui.')}};
$('visitar').onclick=()=>{$('v-codigo').value='';txt('v-erro','');$('d-visitar').showModal()};
$('f-visita').onsubmit=e=>{e.preventDefault();const v=decodificar($('v-codigo').value);if(!v)return txt('v-erro','Esse link não abre nenhuma fazenda. Confira se foi copiado inteiro.');$('d-visitar').close();visitarFazenda(v)};
function visitarFazenda(v){if(girando||jogo)return;visita=v;F=null;ir('fazenda');rolo.scrollLeft=0}
$('voltar').onclick=()=>{visita=null;F=null;if(location.hash)try{history.replaceState(null,'',location.pathname+location.search)}catch{location.hash=''}ir(S.fazenda.length?'fazenda':'cuidar')};
function lerHash(){if(!location.hash.startsWith('#fazenda-'))return;const v=decodificar(location.hash);if(v)visitarFazenda(v);else{ir('fazenda');txt('aviso','O link dessa fazenda veio incompleto. Peça para copiarem de novo.')}}
addEventListener('hashchange',lerHash);

/* ---------- telas ---------- */
function ir(t){if(girando||jogo)return;tela=t;modo='';abrirBandeja(false);txt('aviso','');mostrar()}
$('t-cuidar').onclick=()=>{if(visita)$('voltar').click();ir('cuidar')};$('t-fazenda').onclick=()=>ir('fazenda');
for(const b of document.querySelectorAll('dialog .fechar'))b.onclick=()=>b.closest('dialog').close();
function barras(){const p=S.pet;if(!p)return;for(const k of['comida','limpeza','alegria','energia']){const v=Math.round(p[k]),m=$('m-'+k);m.style.setProperty('--v',v+'%');m.dataset.baixo=v<(k==='energia'?25:70);m.setAttribute('aria-valuenow',v)}$('m-calor').style.setProperty('--v',p.calor+'%');$('m-calor').setAttribute('aria-valuenow',p.calor)}
function botoes(){const p=S.pet;if(!p)return;const a=acordada(p)&&!jogo;for(const i of['comida','banho','carinho','brincar'])$('b-'+i).disabled=!a;$('b-dormir').disabled=!!jogo||p.doente;$('b-dormir').lastChild.textContent=p.dormindo?'Acordar':'Dormir';$('b-banho').setAttribute('aria-pressed',modo==='banho')}
function mostrar(){if(!S)return;const p=S.pet,roda=girando||!p;document.body.dataset.tela=tela;
  $('cuidar').hidden=tela!=='cuidar'||roda;$('roleta').hidden=tela!=='cuidar'||!roda;$('fazenda').hidden=tela!=='fazenda';
  $('t-cuidar').setAttribute('aria-current',tela==='cuidar'?'page':'false');$('t-fazenda').setAttribute('aria-current',tela==='fazenda'?'page':'false');
  if(tela==='cuidar'&&roda&&!girando){montarSetores();pintarDisco();txt('dica',S.fazenda.length?'Quem será a próxima criatura?':'A sorte escolhe a sua primeira criatura.')}
  if(tela==='cuidar'&&!roda){txt('nome-txt',nomePet());txt('fase',(p.nome&&p.nome!==esp(p.sp).nome?esp(p.sp).nome+' · ':'')+FASES[p.fase]);
    const n=META[p.fase];$('estrelas').hidden=!n;$('estrelas').setAttribute('aria-label',p.estrelas+' de '+n+' estrelas para evoluir');$('estrelas').replaceChildren(...Array.from({length:n},(_,i)=>{const c=document.createElement('canvas');c.width=c.height=22;c.getContext('2d').drawImage(estrela,0,0);if(i>=p.estrelas)c.className='vazia';else if(novaEstrela&&i===p.estrelas-1)c.className='ganha';return c}));novaEstrela=false;
    $('placar').hidden=!jogo;$('medidores').hidden=p.fase===0||p.fase===3;$('acoes').hidden=p.fase===0||p.fase===3||p.doente;$('chocar').hidden=p.fase!==0;$('levar').hidden=p.fase!==3;$('b-remedio').hidden=!p.doente;barras();botoes();fala()}
  if(tela==='fazenda'){ligar3D();const d=dono(),l=d.fazenda.length,k=new Set(d.fazenda.map(c=>c.sp)).size;txt('f-titulo',d.fazendaNome||(visita?'Fazenda visitada':'Minha fazenda'));
    txt('f-conta',l?l+(l===1?' criatura, ':' criaturas, ')+k+' de '+ESPECIES.length+' espécies':'Ainda sem moradores');$('vazia').hidden=!!l;$('de-visita').hidden=!visita;$('minha').hidden=!!visita;$('nova').hidden=!!S.pet||!l;$('mostrar').disabled=!l;listaMoradores();ondeSalva()}}

let ultimo=0,seg=0,novaEstrela=false;
function quadro(ms){requestAnimationFrame(quadro);if(!S||document.hidden||ms-ultimo<(tela==='fazenda'?tres==='pronto'?14:62:30))return;const dt=(ms-ultimo)/1000;ultimo=ms;const t=ms/1000;
  if(ms-seg>1000){seg=ms;const p=S.pet,a=p?.dormindo,d=p?.doente;passarTempo(S,Date.now());if(p&&(p.dormindo!==a||p.doente!==d))mostrar();
    if(p&&tela==='cuidar'&&!girando&&!jogo){if(p.fase&&p.fase<3&&!falta(S).length)depois();else{barras();fala()}}}
  if(tela==='fazenda'){if(tres==='pronto')cena3D(dt);else if(tres==='falhou')pintarCampo(t)}else if(S.pet&&!girando)pintarQuarto(t,dt);else if(!calmo&&!S.pet&&!girando){luzes=t;giro+=dt*.06;pintarDisco()}}
addEventListener('visibilitychange',async()=>{if(!S)return;if(document.hidden){salvar(true)}else if(nuvem.doc){try{await buscar();passarTempo(S,Date.now());mostrar()}catch{}}});

async function comecar(d){S=maisAvancado(lerLocal(),d?.S?.v===1?d.S:null);const n=ligarNuvem();
  if(!S){await Promise.race([n,new Promise(r=>setTimeout(r,window.claude?.use?7000:0))]);S??=novoJogo(Date.now())}
  $('carregando').hidden=true;passarTempo(S,Date.now());mostrar();lerHash();requestAnimationFrame(quadro)}
const quente=window.claude?.hot;quente?.snapshot?.(()=>({S}));
quente?.ready?quente.ready(comecar):comecar(quente?.data??{});
}
