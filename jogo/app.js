{
// o link para amigos aponta para o próprio site; na página do Claude, para o endereço dela
const SITE='https://tamagotchi-criaturas.pedrosindeaux.workers.dev/', ENDERECO=NO_SITE?location.origin+location.pathname:'https://claude.ai/artifact/E4fxLQgENBkoCnGdcnbzAX', CHAVE='fazenda-mitica-v1';
const $=i=>document.getElementById(i), txt=(i,t)=>{if($(i).textContent!==t)$(i).textContent=t};
const calmo=matchMedia('(prefers-reduced-motion: reduce)').matches;
let S=null, visita=null, tela='cuidar', modo='', girando=false, jogo=null, nuvem={pronta:false}, efeitos=[], recado='', recadoAte=0, F=null;

/* ---------- salvamento ---------- */
// sem conta o jogo fica em CHAVE; com conta, a cópia deste aparelho fica em DELA, para um não misturar com o outro
const DELA=CHAVE+'-conta', ler=(k,f)=>{try{return f(JSON.parse(localStorage.getItem(k)))}catch{return null}}, por1=s=>s?.v===1?atualizar(s):null;
const lerLocal=()=>ler(CHAVE,por1), lerDela=()=>ler(DELA,c=>{const s=por1(c.jogo);return s&&{id:c.id,S:s}});
let gravando=null,sujo=false,relogio=0,dela=null;       // dela: id da conta que está jogando aqui
const guardarAqui=()=>{try{dela?localStorage.setItem(DELA,JSON.stringify({id:dela,jogo:S})):localStorage.setItem(CHAVE,JSON.stringify(S))}catch{}};
const esquecer=k=>{try{localStorage.removeItem(k)}catch{}};
function salvar(ja){guardarAqui();if(!nuvem.pronta){if(dela)sujo=true;return}sujo=true;marcar(ja?0:3000)}
// quem já está marcado para antes não é adiado por um salvamento comum
let vez=0;function marcar(ms){const t=Date.now()+ms;if(relogio&&vez<=t&&vez>Date.now()-1000)return;clearTimeout(relogio);vez=t;relogio=setTimeout(()=>{relogio=0;enviar()},ms)}
const desmarcar=()=>{clearTimeout(relogio);relogio=0};
const enviar=()=>gravando??=mandar().finally(()=>gravando=null);
async function mandar(){if(!sujo||!nuvem.pronta)return;sujo=false;let espera=3000;
  try{await nuvem.doc.set({jogo:JSON.stringify(S)});nuvem.ok=true}
  catch(e){nuvem.ok=false;if(NO_SITE){sujo=true;espera=15000;if(e?.status===409||e?.status===401)try{const a=S;await buscar();espera=0;if(S!==a)mostrar()}catch{}}}
  ondeSalva();if(sujo&&nuvem.pronta)marcar(espera)}
async function buscar(){           // só grava na conta depois de uma leitura que deu certo
  const r=await nuvem.doc.get();if(r.metadata?.fromCache&&!r.exists)throw 0;
  if(NO_SITE&&(girando||jogo))throw 0;                 // no meio da roleta ou do minijogo não dá para trocar: tenta depois
  let l=null;if(r.exists)try{l=atualizar(JSON.parse(r.data().jogo))}catch{}
  if(l?.v===1&&!girando&&!jogo){const m=maisAvancado(S,l);if(m===l&&S!==l){const muda=!S||S.atos!==l.atos||S.sorteios!==l.sorteios||S.fazenda.length!==l.fazenda.length;if(muda){S=l;F=null;guardarAqui()}}}
  r.aceitar?.();nuvem.pronta=true;nuvem.ok=true}
async function ligarNuvem(){if(NO_SITE)return ligarConta();try{const c=window.claude;if(!c?.use)return;const[db,u]=await Promise.all([c.use('db'),c.use('user')]);if(!db||!u)return;const id=await u.id();if(!id)return;
  nuvem.doc=db.doc('data/users/'+id+'/save');await buscar();if(S){salvar(true);mostrar()}}catch{}ondeSalva()}
function ondeSalva(){txt('onde',nuvem.pronta&&nuvem.ok?'Progresso salvo na sua conta.':dela?'Sem conexão. Salvo neste aparelho e vai para a conta depois.':'Progresso salvo só neste aparelho.');$('b-criar').hidden=!NO_SITE||!Conta.existe||!!dela||!!visita||!S?.fazenda.length}

/* ---------- conta no site ---------- */
const docConta={async get(){const r=await Conta.buscar();if(!r){caiu();throw 0}if(r.conta.id!==dela){if(!girando&&!jogo)entrou(r);throw 0}      // outra aba trocou de conta
  return{exists:!!r.jogo,data:()=>r,aceitar:()=>Conta.aceitar(r.versao)}},set:({jogo})=>Conta.gravar(jogo)};
function trocarJogo(s){S=s??novoJogo(Date.now());F=null;visita=null;jogo=null;for(const d of document.querySelectorAll('dialog[open]'))if(d.id!=='d-conta')d.close();passarTempo(S,Date.now());guardarAqui();tela='cuidar';modo='';abrirBandeja(false);mostrar();ondeSalva()}
function entrou(r){const c=lerDela(),l=ler2(r.jogo);nuvem.doc=docConta;nuvem.pronta=nuvem.ok=true;dela=r.conta.id;const s=c?.id===dela?maisAvancado(l,c.S):l;Conta.aceitar(r.versao);trocarJogo(s);if(s!==l)salvar(true)}
const ler2=t=>{try{return por1(JSON.parse(t))}catch{return null}};
function desligar(){desmarcar();sujo=false;nuvem.pronta=nuvem.ok=false;nuvem.doc=null;dela=null;Conta.sair()}
// a entrada venceu: a cópia deste aparelho fica guardada até a pessoa entrar de novo
function caiu(){if(!dela)return;nuvem.pronta=false;if(girando||jogo)return setTimeout(caiu,1000);guardarAqui();desligar();trocarJogo(lerLocal());Conta.abrir('entrar');txt('ct-aviso','Sua entrada venceu. Entre de novo para continuar de onde parou.')}
Conta.ligar({ocupado:()=>girando||!!jogo,atual:()=>JSON.stringify(S),entrou:r=>{if(!dela)guardarAqui();entrou(r)},caiu,
  criou(r){nuvem.doc=docConta;nuvem.pronta=nuvem.ok=true;dela=r.conta.id;guardarAqui();esquecer(CHAVE);salvar(true);mostrar()},
  saiu(){desligar();esquecer(DELA);trocarJogo(lerLocal())},
  async descarregar(){if(!nuvem.pronta)return false;sujo=true;desmarcar();await gravando;if(sujo)await enviar();if(sujo&&nuvem.pronta)await enviar();desmarcar();return nuvem.pronta&&nuvem.ok&&!sujo}});
async function ligarConta(){if(nuvem.pronta)return;const depois=ms=>{setTimeout(ligarConta,ms)};
  if(dela){try{await buscar();salvar(true);mostrar()}catch{if(dela&&!nuvem.pronta)depois(15000)}return ondeSalva()}
  let r;try{r=await Conta.buscar()}catch(e){return e.erro==='semapi'||e.status===404?0:depois(15000)}
  if(dela||nuvem.pronta)return;if(r&&(girando||jogo))return depois(1000);if(r){guardarAqui();entrou(r)}ondeSalva()}

/* ---------- textos ---------- */
const nomePet=()=>S.pet.nome||quem(S.pet).nome;
const dura=ms=>{const m=Math.max(1,Math.ceil(ms/6e4));return m<60?m+' min':Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':'')};
function dizer(t,seg=3.5){recado=t;recadoAte=Date.now()+seg*1000;fala()}
function fala(){const p=S?.pet;if(!p)return;if(Date.now()<recadoAte)return txt('fala',recado);
  if(jogo)return txt('fala',jogo.g?jogo.g.dica:'Leve o cesto até a comida e desvie das pedras.');
  if(p.fase===0)return txt('fala','Toque no ovo várias vezes para aquecer.');
  if(p.fase===3)return txt('fala',nomePet()+' cresceu! Está na hora de conhecer a floresta.');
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
// clareira na mata: céu, três planos de árvores, chão com trilha e mato na frente
function quarto(per){if(fundoQ[per])return fundoQ[per];const c=document.createElement('canvas');c.width=QW;c.height=QH;const k=c.getContext('2d');ceu(k,QW,60,per,60);
  const luz={dia:['#fff',0],aurora:['#f0b8a8',.18],tarde:['#e8894a',.24],noite:['#1a2358',.56]}[per],cor=v=>luz[1]?mix(v,luz[0],luz[1]):v,P=new Px(QW,QH);
  if(per==='noite'){k.fillStyle='#fff2c0';k.beginPath();k.arc(75,11,6,0,7);k.fill()}
  k.fillStyle=cor('#5fa36c');k.fillRect(0,58,QW,30);
  for(let x=-4,i=0;x<QW+8;x+=9,i++){const h=30+ruido(i,51)*16;P.parte(cor(i%2?'#7fb58a':'#8fc29a'),[['p',x-10,72,x,72-h,x+10,72]],1)}
  for(let i=0;i<9;i++){const x=i*19-2,h=ruido(i,52)*8;P.parte(cor('#5f4632'),[['l',x,84,x,36,2.6,2]]);P.parte(cor(i%2?'#4a8f58':'#569c60'),[['e',x-7,42-h,12,11],['e',x+8,39-h,12,11],['e',x,30-h,13,11]])}
  P.parte(cor('#6db557'),[['p',-4,80,30,76,80,79,120,76,154,80,154,128,-4,128]],1);
  for(let y=80;y<QH;y++)for(let x=0;x<QW;x++){const r=ruido(x>>1,y);if(r>.95)P.ponto(x,y,cor('#5ba24a'));else if(r<.035)P.ponto(x,y,cor('#8acb6b'))}
  P.parte(cor('#d9bd84'),[['e',75,111,50,9.5]]);P.parte(cor('#e6cf9c'),[['e',75,110.5,41,6.6]],1);for(let i=0;i<22;i++)P.bloco(36+ruido(i,53)*78,106+ruido(i,54)*9,2,1,cor('#c4a468'));
  arvore(P,9,93,1.35,cor('#3f8a4a'));arvore(P,143,92,1.25,cor('#47934c'));pinheiro(P,31,84,.72,cor('#2f6a50'));pinheiro(P,122,83,.66,cor('#357257'));
  cogu(P,24,100,.42,cor('#d1493f'));cogu(P,32,102,.28,cor('#e29a3a'));pedra(P,126,101,5,cor('#8d8a94'));P.parte(cor('#7a5638'),[['p',106,97,106,90,117,90,117,97]]);P.parte(cor('#d8b483'),[['e',111.5,90,6,2.2]]);
  for(const[x,y]of[[6,104],[18,112],[137,108],[146,116],[44,92],[98,90],[8,121],[60,121],[92,122],[130,120]])tufo(P,x,y,cor('#3f8f45'));
  for(const[x,y,f]of[[14,106,'#ffffff'],[28,116,'#ffd23f'],[133,113,'#ff9ab0'],[141,104,'#b79af0'],[118,119,'#ffffff'],[48,118,'#ff9ab0'],[86,89,'#ffd23f']])flor(P,x,y,cor(f));
  k.drawImage(P.tela(),0,0);if(per!=='noite'){k.fillStyle='rgba(255,248,200,.13)';for(const x of[44,74,100]){k.beginPath();k.moveTo(x,0);k.lineTo(x+13,0);k.lineTo(x-12,108);k.lineTo(x-34,108);k.fill()}}return fundoQ[per]=c}
// o que se mexe na clareira: folhas de dia, vaga-lumes à noite
function pintarMata(t,per){if(per==='noite'){for(let i=0;i<14;i++)if(Math.sin(t*1.6+i*2.1)>-.1){q.fillStyle=i%3?'#f6ff8a':'#c8ffb0';q.fillRect(Math.round(ruido(i,61)*QW+Math.sin(t*.5+i)*7),Math.round(34+ruido(i,62)*72+Math.sin(t*.7+i*2)*4),i%4?1:2,i%4?1:2)}return}
  for(let i=0;i<9;i++){const v=(t*(6+i%4)+ruido(i,63)*130)%130,x=Math.round((ruido(i,64)*170+Math.sin(t*1.2+i)*7+v*.16)%QW),y=Math.round(v-4);q.fillStyle=['#e08a3c','#9ccf5a','#f2c63f'][i%3];q.fillRect(x,y,Math.sin(t*3+i)>0?3:2,1);q.fillRect(x+1,y+1,1,1)}}
const temp=document.createElement('canvas');temp.width=84;temp.height=82;const tk=temp.getContext('2d');
function efeito(tipo,x,y,n=1){for(let i=0;i<n;i++)efeitos.push({tipo,x:x+(Math.random()-.5)*26,y:y+(Math.random()-.5)*18,vx:(Math.random()-.5)*.5,vy:-.3-Math.random()*.5,v:0,m:26+Math.random()*22});if(efeitos.length>90)efeitos.splice(0,efeitos.length-90)}
const coracao=['01010','11111','11111','01110','00100'];
function pintarEfeitos(){efeitos=efeitos.filter(e=>++e.v<e.m);for(const e of efeitos){e.x+=e.vx;e.y+=e.vy;const x=Math.round(e.x),y=Math.round(e.y);
  if(e.tipo==='amor'){q.fillStyle='#e8385a';coracao.forEach((l,j)=>[...l].forEach((c,i)=>c==='1'&&q.fillRect(x+i,y+j,1,1)))}
  else if(e.tipo==='bolha'){q.fillStyle='#ffffff';q.fillRect(x+1,y,3,1);q.fillRect(x+1,y+4,3,1);q.fillRect(x,y+1,1,3);q.fillRect(x+4,y+1,1,3);q.fillRect(x+1,y+1,1,1)}
  else{q.fillStyle=['#ffd23f','#fff6c8','#ff8a5a'][e.v%3];q.fillRect(x+1,y,1,3);q.fillRect(x,y+1,3,1)}}}
let brilho=0,balanco=0;
function pintarQuarto(t){if(jogo?.g)return rodarNovo();const p=S.pet,per=periodo();q.imageSmoothingEnabled=false;q.drawImage(quarto(per),0,0);pintarMata(calmo?1:t,per);
  const f=Math.floor(t*2)%2,triste=p.fase&&p.fase<3&&(p.doente||Math.min(p.comida,p.limpeza,p.alegria)<25);
  const hum=p.dormindo?'dorme':efeitos.some(e=>e.tipo==='amor')||jogo?'feliz':triste?'triste':'ok';
  const x=75-42+(p.fase&&!p.dormindo&&!triste&&!modo&&!jogo&&!calmo?Math.round(Math.sin(t*.5)*9):0)+(p.fase===0&&balanco>0?Math.round(Math.sin(t*40)*2):0);balanco--;
  const y=QH-14-77-(p.fase===3&&f?1:0);
  tk.clearRect(0,0,84,82);tk.globalCompositeOperation='source-over';tk.drawImage(criatura(p.sp,p.fase,hum,p.fase?(p.dormindo?0:f):p.calor>55?1:0,p.enc),0,0);if(p.enc&&!calmo&&Math.random()<.09)efeito('brilho',x+42,y+45,1);
  tk.globalCompositeOperation='source-atop';
  if(p.fase&&p.fase<3&&p.limpeza<60){tk.fillStyle='#6b4a2f';const n=Math.round((60-p.limpeza)*.9);for(let i=0;i<n;i++)tk.fillRect(Math.floor(18+ruido(i)*46),Math.floor(28+ruido(i,3)*48),2+i%2,2)}
  if(p.doente){tk.fillStyle='rgba(120,190,90,.35)';tk.fillRect(0,0,84,82)}
  if(brilho>0){tk.fillStyle='rgba(255,255,255,'+Math.min(1,brilho/18)+')';tk.fillRect(0,0,84,82);brilho--}
  q.fillStyle='rgba(42,21,48,.25)';q.fillRect(x+22,QH-16,40,3);q.drawImage(temp,x,y);
  if(p.dormindo){q.fillStyle='rgba(20,18,70,.5)';q.fillRect(0,0,QW,QH);q.fillStyle='#fff6d8';for(let i=0;i<3;i++){const z=x+58+i*7,w=y+[36,24,12][i]-Math.floor((t*3+i)%3);q.fillRect(z,w,4,1);q.fillRect(z+2,w+1,1,1);q.fillRect(z+1,w+2,1,1);q.fillRect(z,w+3,4,1)}}
  if(jogo)rodarJogo();
  pintarEfeitos()}

/* ---------- minijogo: cesto ---------- */
const cesto=(()=>{const P=new Px(30,18);P.parte('#c98a4a',[['p',2,5,27,5,23,16,6,16]]);for(let i=0;i<4;i++)P.bloco(6+i*5,8,3,1,'#8a5a34').bloco(8+i*4,12,3,1,'#8a5a34');P.parte('#e0a860',[['l',3,5,26,5,1.8]]);return P.contorno().tela()})();
const rocha=(()=>{const P=new Px(20,20);pedra(P,9,11,6,'#6f6a7a');return P.contorno().tela()})();
let tecla=0;
function comecarJogo(){jogo={tipo:'cesto',x:75,alvo:75,fim:performance.now()+20000,prox:0,itens:[],pontos:0};recadoAte=0;mostrar();$('quarto').focus({preventScroll:true})}
function rodarJogo(){const g=performance.now(),j=jogo;if(tecla)j.alvo=Math.max(14,Math.min(136,j.alvo+tecla*6));j.x+=(j.alvo-j.x)*.45;
  if(g>j.prox&&g<j.fim-1500){const m=Math.random()<.27;j.itens.push({m,c:m?rocha:comida(COMIDAS[Math.floor(Math.random()*6)][0]),x:14+Math.random()*122,y:-16,v:2.4+Math.random()*1.4});j.prox=g+620}
  j.itens=j.itens.filter(i=>{i.y+=i.v;q.drawImage(i.c,Math.round(i.x-10),Math.round(i.y-10));if(i.y>100&&i.y<112&&Math.abs(i.x-j.x)<17){if(i.m){j.pontos=Math.max(0,j.pontos-1);dizer('Ai, uma pedra!',1)}else{j.pontos++;efeito('brilho',i.x,102,5)}return false}return i.y<QH+10});
  q.drawImage(cesto,Math.round(j.x-15),104);q.fillStyle='#2a1530';q.fillRect(4,4,QW-8,5);q.fillStyle='#ffd23f';q.fillRect(5,5,Math.max(0,(QW-10)*(j.fim-g)/20000),3);
  txt('placar',j.pontos+(j.pontos===1?' acerto':' acertos'));
  if(g>j.fim)fimDoJogo(j)}
/* minijogos por tipo de criatura (minijogos.js) */
function comecarNovo(tipo){$('quarto').width=Minijogos.W;$('quarto').height=Minijogos.H;q.imageSmoothingEnabled=false;const p=S.pet;
  jogo=Minijogos.comecar({tipo,fase:Math.min(2,p.fase||1),agora:performance.now(),retrato:(h,f)=>criatura(p.sp,p.fase||1,h,f,p.enc),diz:s=>dizer(s,1.2)});recadoAte=0;mostrar();$('quarto').focus({preventScroll:true})}
function rodarNovo(){const j=jogo;if(Minijogos.rodar(j,q,performance.now()))return txt('placar',j.pontos+(j.pontos===1?' ponto':' pontos'));
  $('quarto').width=QW;$('quarto').height=QH;fimDoJogo(j)}
function fimDoJogo(j){const n=j.pontos,id=j.tipo||'cesto',antes=S.recordes[id]||0;jogo=null;tecla=0;if(n>antes)S.recordes[id]=n;const pl=n===1?' ponto':' pontos';
  if(j.teste){salvar();mostrar();return dizer('Foi só um teste: '+n+pl+'.',4)}agir(S,'brincar',n);efeito('amor',75,60,8);
  depois(antes&&n>antes?'Recorde novo: '+n+pl+'! '+nomePet()+' adorou.':n>=8?'Que beleza, '+n+pl+'! '+nomePet()+' adorou.':nomePet()+' se divertiu com você.')}

/* ---------- ações ---------- */
function depois(t){festejar(conferir(S),t)}
function festejar(r,t){if(r==='estrela'){efeito('brilho',75,50,24);dizer('Estrela ganha! '+nomePet()+' está crescendo bem.',5)}
  else if(r==='evoluiu'){modo='';brilho=60;efeito('brilho',75,55,46);dizer(S.pet.fase===1?'Nasceu! Diga oi para '+nomePet()+'.':S.pet.fase===2?nomePet()+' evoluiu e agora é jovem!':nomePet()+' chegou à fase adulta!',6)}
  else if(t)dizer(t);if(r)S.atos++;salvar(!!r);mostrar()}
function alimentar(id){if(S.pet.comida>=95)return dizer(nomePet()+' está de barriga cheia.');const r=agir(S,'comer',id);if(!r)return;efeito(r==='favorita'?'amor':'brilho',75,58,r==='favorita'?9:4);depois(r==='favorita'?'É a comida favorita de '+nomePet()+'!':'Nhac! Estava bom.')}
function esfregar(x=75,y=75){if(agir(S,'esfregar')){efeito('bolha',x,y,2);if(S.pet.limpeza>=100){modo='';depois(nomePet()+' ficou brilhando.')}else{conferirQuieto()}}}
function acariciar(x=75,y=50){if(agir(S,'carinho')){efeito('amor',x,y-8,1);conferirQuieto()}else if(S.pet.alegria>=80&&Date.now()>recadoAte)dizer('Quanto carinho! Agora, para ficar ainda mais feliz, só brincando.')}
let quieto=0;function conferirQuieto(){if(!falta(S).length)return depois();clearTimeout(quieto);quieto=setTimeout(()=>{if(S){salvar();}},600);barras();fala()}
function aquecer(){if(agir(S,'aquecer')){balanco=8;efeito('brilho',75,75,2);depois()}}
const abrirBandeja=v=>{$('bandeja').hidden=!v;$('b-comida').setAttribute('aria-expanded',v)};
$('b-comida').onclick=()=>{modo='';abrirBandeja($('bandeja').hidden);fala();botoes()};
$('b-banho').onclick=()=>{abrirBandeja(false);if(S.pet.limpeza>=100)return dizer(nomePet()+' já está brilhando.');if(modo!=='banho'){modo='banho';recadoAte=0;fala();botoes()}else for(let i=0;i<4&&modo;i++)esfregar(60+i*10,60+i*8)};
$('b-carinho').onclick=()=>{modo='';abrirBandeja(false);botoes();for(let i=0;i<4&&acordada(S.pet);i++)acariciar(65+i*7,52)};
$('b-brincar').onclick=()=>{modo='';abrirBandeja(false);if(S.pet.energia<15)return dizer(nomePet()+' está sem energia para brincar. Ponha para dormir.');S.pet.vez=(S.pet.vez||0)+1;S.pet.vez%3?comecarNovo(Minijogos.tipo(S.pet.sp)):comecarJogo()};
$('b-dormir').onclick=()=>{modo='';abrirBandeja(false);const d=S.pet.dormindo;if(!d&&S.pet.energia>=95)return dizer(nomePet()+' está sem sono agora.');agir(S,d?'acordar':'dormir');recadoAte=0;depois()};
$('b-remedio').onclick=()=>{if(agir(S,'remedio')){efeito('brilho',75,60,14);depois(nomePet()+' melhorou! Agora precisa de comida e banho.')}};
$('b-aquecer').onclick=aquecer;
const ponto=e=>{const r=$('quarto').getBoundingClientRect();const c=$('quarto');return[(e.clientX-r.left)*c.width/r.width,(e.clientY-r.top)*c.height/r.height]};let ult=null;
$('quarto').onpointerdown=e=>{if(!S?.pet)return;$('quarto').setPointerCapture(e.pointerId);const p=ponto(e);ult=p;if(jogo){if(jogo.g)jogo.g.alvo(jogo,...p,true);else jogo.alvo=p[0];return}if(S.pet.fase===0)aquecer();else if(modo==='banho')esfregar(...p);else if(acordada(S.pet)&&Math.abs(p[0]-75)<42&&p[1]>25)acariciar(...p)};
$('quarto').onpointermove=e=>{if(!S?.pet)return;const p=ponto(e);if(jogo){if(jogo.g){if(ult)jogo.g.alvo(jogo,...p,false)}else jogo.alvo=Math.max(14,Math.min(136,p[0]));return}if(!ult||Math.hypot(p[0]-ult[0],p[1]-ult[1])<7)return;ult=p;if(!acordada(S.pet)||Math.abs(p[0]-75)>46||p[1]<22)return;modo==='banho'?esfregar(...p):acariciar(...p)};
$('quarto').onpointerup=$('quarto').onpointercancel=()=>ult=null;
addEventListener('keydown',e=>{if(jogo?.g){const k=e.key===' '?'Espaco':e.key;if(/^(Arrow(Left|Right|Up|Down)|Espaco)$/.test(k)&&!document.querySelector('dialog[open]')){e.preventDefault();if(!e.repeat)jogo.g.tecla(jogo,k,true);jogo.segura=k}return}if(jogo&&/^Arrow(Left|Right)$/.test(e.key)){tecla=e.key==='ArrowLeft'?-1:1;e.preventDefault()}});addEventListener('keyup',()=>{tecla=0;if(jogo)jogo.segura=''});

/* ---------- roleta ---------- */
const rk=$('disco').getContext('2d');let setores=[],giro=0;
const montarSetores=()=>{const b=S.saco.length?S.saco:proximas(S.fazenda);if(completa(S.fazenda)&&!completa(S.fazenda,true)&&!b[0].endsWith('*'))return setores=proximas(S.fazenda);setores=[...b];while(setores.length<8)setores.push(...b)};
function pintarDisco(){const c=320,R=304,n=setores.length,a=2*Math.PI/n;rk.setTransform(1,0,0,1,0,0);rk.clearRect(0,0,640,640);rk.imageSmoothingEnabled=false;rk.translate(c,c);rk.rotate(giro);
  setores.forEach((id,i)=>{rk.beginPath();rk.moveTo(0,0);rk.arc(0,0,R,i*a-a/2-Math.PI/2,i*a+a/2-Math.PI/2);rk.closePath();rk.fillStyle=setores[0].endsWith('*')?(n%2&&i===n-1?'#8a6bd0':i%2?'#e9dcff':'#46307e'):n%2&&i===n-1?'#f2a63f':i%2?'#fff1cf':'#2c7f7d';rk.fill();rk.strokeStyle='#2a1530';rk.lineWidth=4;rk.stroke();
    rk.save();rk.rotate(i*a);const z=n>14?1.35:1.8,e=id.endsWith('*'),s=criatura(id.replace('*',''),1,'ok',0,e);rk.drawImage(s,-42*z,-R+(n>14?18:14)-26*z,84*z,82*z);rk.restore()});
  rk.beginPath();rk.arc(0,0,R,0,7);rk.lineWidth=14;rk.strokeStyle='#2a1530';rk.stroke();rk.beginPath();rk.arc(0,0,58,0,7);rk.fillStyle='#ffd23f';rk.fill();rk.lineWidth=8;rk.stroke();rk.rotate(-giro);rk.drawImage(estrela,-33,-33,66,66)}
const estrela=(()=>{const P=new Px(22,22),a=[];for(let i=0;i<10;i++){const r=i%2?4.2:9.6,t=-Math.PI/2+i*Math.PI/5;a.push(11+Math.cos(t)*r,11.5+Math.sin(t)*r)}P.parte('#e8543d',[['p',...a]]);return P.contorno().tela()})();
$('girar').onclick=()=>{if(girando||S.pet)return;girando=true;$('girar').disabled=true;montarSetores();S.agora=Math.max(S.agora,Date.now());const sp=sortear(S,S.agora);salvar(true);
  const op=setores.map((s,i)=>s===sp?i:-1).filter(i=>i>=0),alvo=op[Math.floor(Math.random()*op.length)],n=setores.length,a=2*Math.PI/n,ini=giro%(2*Math.PI);
  const fim=2*Math.PI*(calmo?1:7)-alvo*a+(Math.random()-.5)*a*.6,T=calmo?300:5200,t0=performance.now();txt('dica','Girando…');
  const passo=t=>{const k=Math.min(1,(t-t0)/T);giro=ini+(fim-ini)*(1-(1-k)**3.4);pintarDisco();k<1?requestAnimationFrame(passo):setTimeout(()=>{girando=false;$('girar').disabled=false;revelar()},500)};requestAnimationFrame(passo)};
function por(id,cv,esc){const c=$(id);c.width=84;c.height=82;c.getContext('2d').drawImage(cv,0,0)}
function revelar(){const e=quem(S.pet);mostrar();por('r-arte',criatura(e.id,0,'ok',0,S.pet.enc),1);txt('r-nome','Saiu: '+e.nome+'!');txt('r-conto',e.conto);$('r-campo').value=S.pet.nome;$('r-campo').placeholder=e.nome;$('d-nome').showModal()}
$('f-nome').onsubmit=ev=>{ev.preventDefault();const teste=!Conta.existe||!!Conta.conta?.testes;if(teste&&/^\s*\/festa\s*$/i.test($('r-campo').value)){$('d-nome').close();return festaDeTeste()}if(teste&&codigoDaFloresta($('r-campo').value))return;const r=teste?usarCodigo(S,$('r-campo').value):null;if(r!==null){$('d-nome').close();if(r==='estrela'||r==='evoluiu')return festejar(r);if(r==='encantada'){efeito('brilho',75,55,30);S.atos++;salvar(true);mostrar();return dizer(S.pet.enc?'Encantada! Agora é '+quem(S.pet).nome+'.':'O encanto passou.',5)}return dizer(r==='adulta'?nomePet()+' já é adulta. Leve para a floresta.':'Esse código não existe. Use /level1 a /level4, /encantada, /festa, /floresta ou /jogo1 a /jogo5.',6)}
  const n=limpaNome($('r-campo').value);if(S.pet&&n!==S.pet.nome){S.pet.nome=n;S.atos++;salvar(true)}$('d-nome').close();mostrar()};
$('r-campo').oninput=()=>{const c=$('r-campo');if(!c.value.includes('/'))c.value=[...c.value].slice(0,14).join('')};      // com / pode ser um código, que é mais longo
$('nome').onclick=()=>revelarNome();function revelarNome(){const e=quem(S.pet);por('r-arte',criatura(e.id,S.pet.fase,'ok',0,S.pet.enc));txt('r-nome',e.nome);txt('r-conto',e.conto);$('r-campo').value=S.pet.nome;$('r-campo').placeholder=e.nome;$('d-nome').showModal()}

$('g-arte').getContext('2d').drawImage(estrela,0,0);

/* ---------- fazenda ---------- */
const fz=$('campo'),fk=fz.getContext('2d'),rolo=$('rolo');let esc=1,mor=[];
const dono=()=>visita||S;let diaVisto='',horaDia=0;const hojeE=()=>{const n=Math.floor(Date.now()/6e4);if(n!==horaDia){horaDia=n;const d=new Date();diaVisto=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}return diaVisto};
function arrumarFazenda(){const h=rolo.clientHeight,w=rolo.clientWidth;if(!h||!w)return;esc=h/ALT;F=montarFazenda(dono().fazenda,periodo(),Math.ceil(w/esc));fz.width=F.w;fz.height=ALT;fz.style.width=F.w*esc+'px';fz.style.height=h+'px';F.de=dono()}
new ResizeObserver(()=>{F=null}).observe(rolo);
// 3D quando o aparelho aguenta; o cenário 2D fica de reserva
let tres='',cena='',deQuem=null,novato=null,toque=null;const palco3=$('cena');
function ligar3D(){if(tres)return;tres='abrindo';Fazenda3D.iniciar(palco3).then(()=>{tres='pronto';$('abrindo').hidden=true;palco3.hidden=false;$('camera').hidden=false},e=>{console.warn(e);tres='falhou';$('abrindo').hidden=true;palco3.hidden=true;rolo.hidden=false;arrumarPedidos()})}
function cena3D(dt){const d=dono(),per=periodo(),k=d.fazenda.map(chave).join();
  if(cena!==k||deQuem!==d){const outro=deQuem!==d;largarTarefa();if(d===S&&Fazenda3D.mudarMapa(S))salvar(true);Fazenda3D.montar(d,per,novato?.nova?novato.sp:null);cena=k;deQuem=d;arrumarPedidos();Fazenda3D.passo(.001);if(outro&&!novato)Fazenda3D.visao(true)}
  else if(meu()&&!ativo&&J().pedidos?.dia!==hojeE()){arrumarPedidos()}
  else if(!Fazenda3D.emFesta&&Fazenda3D.atual.per!==per)Fazenda3D.luz(per);
  if(pedeFesta){pedeFesta=false;novato=null;Fazenda3D.festa()}
  if(novato){Fazenda3D.seguir(d.fazenda.length-1);novato=null}Fazenda3D.passo(dt)}
palco3.onpointerdown=e=>{toque=e.isPrimary?{x:e.clientX,y:e.clientY}:null};
palco3.onpointerup=e=>{if(toque&&Math.hypot(e.clientX-toque.x,e.clientY-toque.y)<9&&!tocouPasseio(e.clientX,e.clientY)){const c=Fazenda3D.tocar(e.clientX,e.clientY);if(c)tocouCriatura(c);else if(meu()&&!ativo){const m=Passeio3D.tocarEnfeite(e.clientX,e.clientY);if(m)colocando(m.t,{...J().enfeites[m.k],k:m.k})}}toque=null};
$('ver-tudo').onclick=()=>Fazenda3D.visao();$('perto').onclick=()=>Fazenda3D.zoom(.7);$('longe').onclick=()=>Fazenda3D.zoom(1.4);
function pintarCampo(t){if(!F||F.de!==dono()||F.per!==periodo())arrumarFazenda();if(!F)return;fk.imageSmoothingEnabled=false;mor=moradores(F,dono().fazenda,calmo?1:t);pintarFazenda(fk,F,mor)}
let arr=null;
rolo.onpointerdown=e=>{arr={x:e.clientX,s:rolo.scrollLeft,m:0,rato:e.pointerType==='mouse'}};
addEventListener('pointermove',e=>{if(!arr)return;arr.m=Math.max(arr.m,Math.abs(e.clientX-arr.x));if(arr.rato)rolo.scrollLeft=arr.s-(e.clientX-arr.x)});
addEventListener('pointerup',()=>setTimeout(()=>arr=null,0));addEventListener('pointercancel',()=>arr=null);
fz.onclick=e=>{if(arr?.m>8)return;const r=fz.getBoundingClientRect(),x=(e.clientX-r.left)/esc,y=(e.clientY-r.top)/esc;const m=[...mor].reverse().find(m=>Math.abs(m.x-x)<30&&y<m.y&&y>m.y-72);if(m)cartao(m.c)};
function irPara(sp,suave=true){if(!F||F.de!==dono())arrumarFazenda();const c=F?.casas.find(c=>c.id===sp);if(c)rolo.scrollTo({left:(c.x+120)*esc-rolo.clientWidth/2,behavior:suave&&!calmo?'smooth':'auto'})}
const data=t=>new Date(t).toLocaleDateString('pt-BR',{day:'numeric',month:'long',year:'numeric'});
function cartao(c){const e=quem(c);por('m-arte',criatura(e.id,3,'feliz',0,c.enc));txt('m-nome',c.nome);txt('m-tipo',e.nome+' · '+e.casa);txt('m-conto',e.conto);txt('m-data','Mora aqui desde '+data(c.chegou)+'.');{const f=tres==='pronto'&&Fazenda3D.fazendo(c);$('m-agora').hidden=!f;txt('m-agora',f?'Agora: '+f.toLowerCase()+'.':'')}$('d-morador').showModal()}
function listaMoradores(){const l=dono().fazenda;$('moradores').replaceChildren(...l.map((c,i)=>{const b=document.createElement('button'),s=document.createElement('canvas');s.width=84;s.height=82;s.getContext('2d').drawImage(criatura(c.sp,3,'ok',0,c.enc),0,0);s.setAttribute('aria-hidden','true');b.append(s,c.nome);b.onclick=()=>{const L=perdida(i);if(L)return txt('aviso',pistaDe(L));if(tres==='pronto'){Fazenda3D.seguir(i);txt('aviso',c.nome+': '+Fazenda3D.fazendo(c).toLowerCase()+'. Toque na criatura para ver a ficha.')}else{irPara(c.sp);cartao(c)}};return b}))}
$('levar').onclick=()=>{const nova=!S.fazenda.some(c=>c.sp===S.pet?.sp),antes=titulo(S.fazenda),c=mandarParaFazenda(S);if(!c)return;const agora=titulo(S.fazenda);salvar(true);F=null;novato={sp:c.sp,nova};ir('fazenda');if(tres==='falhou')requestAnimationFrame(()=>irPara(c.sp));
  txt('aviso',nova?c.nome+' chegou, e a floresta ganhou um habitat novo: '+esp(c.sp).casa+'.':c.nome+' chegou e vai dividir o habitat com a família.');
  if(agora&&agora!==antes)grandeFesta(agora)};
// a festa vem quando a coleção fecha: todas as comuns e, depois, todas as encantadas. O botão repete quando quiser.
let pedeFesta=false,relogioFesta=0;
function grandeFesta(t){pedeFesta=true;txt('aviso','Estão todas aqui! A floresta inteira vai fazer uma festa.');const todas=t!=='Guardião da Floresta';txt('g-titulo',t);txt('g-texto',todas?'Você reuniu as '+ESPECIES.length+' criaturas e as '+ESPECIES.length+' encantadas. A coleção está completa!':'As '+ESPECIES.length+' criaturas moram na sua floresta. Seus amigos vão ver esse título quando visitarem.');txt('g-novo',todas?'A roleta continua com todas, para quem quiser aumentar as famílias.':'E tem novidade: a partir de agora, a roleta sorteia criaturas encantadas, versões raras com cores e luz próprias.');
  clearTimeout(relogioFesta);relogioFesta=setTimeout(()=>{if(tela==='fazenda'&&!visita&&!document.querySelector('dialog[open]'))$('d-guardiao').showModal()},tres==='falhou'||calmo?1200:20000)}
$('g-roleta').onclick=()=>{$('d-guardiao').close();ir('cuidar')};
$('b-festa').onclick=()=>{pedeFesta=true;txt('aviso','É festa! Todas estão vindo para a clareira.')};
function festaDeTeste(){florestaDeTeste();pedeFesta=true;txt('aviso','Só uma prévia, com as '+2*ESPECIES.length+' criaturas. Seu progresso continua guardado.')}
// uma floresta completa de mentira, com tudo funcionando e sem mexer no progresso
function florestaDeTeste(){const h=Date.now();visitarFazenda({...novoJogo(h),teste:1,sementes:200,fazendaNome:'Floresta de teste',fazenda:[0,1].flatMap(enc=>ESPECIES.map(e=>{const c={sp:e.id,...(enc&&{enc:1})};return{...c,nome:quem(c).nome,chegou:h}}))});txt('aviso','Floresta de teste: pedidos, jardim e álbum funcionam, e nada muda no seu jogo.')}
function codigoDaFloresta(t){const m=String(t).trim().toLowerCase().match(/^\/(floresta|jogo([1-5]))$/);if(!m)return false;$('d-nome').close();if(m[1]==='floresta')florestaDeTeste();else if(S.pet&&!jogo){ir('cuidar');comecarNovo(Object.keys(Minijogos.JOGOS)[m[2]-1]);jogo.teste=1}return true}

/* ---------- vida na floresta: pedidos, cenas, jardim e álbum ---------- */
let ativo=null;const meu=()=>!visita||!!visita.teste, J=()=>visita?.teste?visita:S, em3D=()=>tres==='pronto';
const guardaJ=ja=>{if(J()===S)salvar(ja)}, nomeDe=p=>J().fazenda[p.i].nome, sem=n=>n+(n===1?' semente':' sementes');
const retratoDe=(c,h='ok')=>{const v=document.createElement('canvas');v.width=84;v.height=82;v.getContext('2d').drawImage(criatura(c.sp,3,h,0,c.enc),0,0);v.setAttribute('aria-hidden','true');return v};
const perdida=i=>{if(!meu())return null;const p=J().pedidos?.l.find(p=>p.i===i&&!p.feito&&p.tipo==='perdida');return p&&em3D()?p:null};
const pistaDe=p=>'Ninguém sabe onde '+nomeDe(p)+' está.'+(p.onde?' Pista: '+esp(p.onde.perto).casa+'.':'');
const pedeTxt=p=>p.tipo==='perdida'?nomeDe(p)+' '+p.pede:p.tipo==='visita'?'Queria ver '+quemE(p)+'. Você me leva?':p.pede;
const quemE=p=>J().fazenda.find(c=>c.sp===p.com)?.nome||esp(p.com).nome;
// confere o dia, esconde quem se perdeu e acende os avisos em cima de quem pede
function arrumarPedidos(){if(!meu()){if(em3D()){Passeio3D.sinalizar([]);Passeio3D.vistas({},false)}return}const s=J();let muda=pedidosDoDia(s,Date.now());
  if(em3D()&&cena){for(const p of s.pedidos.l)if(!p.feito&&p.tipo==='perdida'){if(!p.onde){p.onde=Passeio3D.esconder(p.i);muda=true}Passeio3D.perder(p.i,p.onde.x,p.onde.z)}
    Passeio3D.sinalizar(s.pedidos.l.filter(p=>!p.feito&&p!==ativo).map(p=>p.i));Passeio3D.vistas(s.album,true)}
  if(muda)guardaJ();const n=s.pedidos.l.filter(p=>!p.feito).length,k=Object.keys(s.album).length;selo('b-pedidos','Pedidos',n||'');selo('b-jardim','Jardim',s.sementes);selo('b-album','Álbum',k+'/'+DUPLAS.length);$('b-jardim').hidden=tres==='falhou'}
function selo(id,t,n){const b=$(id);if(b.dataset.n===t+n)return;b.dataset.n=t+n;b.replaceChildren(t);if(n!==''){const x=document.createElement('b');x.textContent=n;b.append(x)}}
function ocupado(v){document.body.dataset.ocupado=v}
function tocouCriatura(c){const i=J().fazenda.indexOf(c);if(meu()&&i>=0){if(ativo?.tipo==='visita'&&c.sp===ativo.com)return levarAte(i);const p=J().pedidos?.l.find(p=>p.i===i&&!p.feito);if(p&&p!==ativo){if(p.tipo==='perdida'){Passeio3D.achar(i);return resolver(p)}if(!ativo)return abrirPedido(p)}if(ativo)return}cartao(c)}
function abrirPedido(p){if($('d-pedidos').open)$('d-pedidos').close();const c=J().fazenda[p.i];por('o-arte',criatura(c.sp,3,p.tipo==='perdida'?'triste':'ok',0,c.enc));txt('o-nome',c.nome);txt('o-texto',p.tipo==='perdida'&&em3D()?pedeTxt(p)+' '+pistaDe(p):pedeTxt(p));txt('o-ganho','Vale '+sem(PREMIO.pedido)+'.');$('o-sim').onclick=()=>{$('d-pedido').close();ajudar(p)};$('d-pedido').showModal()}
function ajudar(p){if(!em3D())return resolver(p);largarTarefa();if(p.tipo==='perdida'){Fazenda3D.visao();return txt('aviso',pistaDe(p))}
  ativo=p;ocupado(true);$('tarefa').hidden=false;$('ver-cena').hidden=true;$('tarefa-ver').hidden=p.tipo==='achar';
  if(p.tipo==='achar'){p.onde??=Passeio3D.esconder(p.i);Passeio3D.soUm(p.item,p.onde.x,p.onde.z);const o=esp(p.onde.perto);Passeio3D.olhar(p.onde.x-7,p.onde.z+5,40);tarefa('Procure '+COISAS[p.item]+' e toque para pegar. Pista: '+o.casa+'.')}
  else if(p.tipo==='juntar'){Passeio3D.espalhar(p.item,p.i,5);Passeio3D.irParaCasa(p.i);tarefa('Junte '+COISAS[p.item]+' em volta da casa: faltam 5.')}
  else if(p.tipo==='plateia'){Passeio3D.apresentar(p.i,5);Fazenda3D.seguir(p.i);tarefa('Pegue as notas do show de '+nomeDe(p)+': faltam 5.')}
  else{Fazenda3D.visao();tarefa('Encontre '+quemE(p)+' na floresta e toque para marcar o encontro.')}
  arrumarPedidos()}
const tarefa=t=>txt('tarefa-t',t);
function largarTarefa(){if(em3D()){Passeio3D.parar();if(Passeio3D.fantasma)Passeio3D.largar()}ativo=null;$('tarefa').hidden=$('colocar').hidden=true;ocupado(false)}
$('tarefa-sai').onclick=()=>{const p=ativo;largarTarefa();arrumarPedidos();txt('aviso',p?'Tudo bem. O pedido vale até o fim do dia.':'')};
$('tarefa-ver').onclick=()=>{if(!ativo)return;if(ativo.tipo==='juntar')Passeio3D.irParaCasa(ativo.i);else if(ativo.tipo==='plateia')Fazenda3D.seguir(ativo.i);else{const k=J().fazenda.findIndex(c=>c.sp===ativo.com);if(perdida(k)){tarefa(pistaDe(perdida(k)))}else Fazenda3D.seguir(k)}};
function levarAte(j){const p=ativo;if(!Passeio3D.encontrar(p.i,j,p.dupla))return;$('tarefa-ver').hidden=true;Passeio3D.irACena();tarefa(nomeDe(p)+' está a caminho…');p.indo=1}
function tocouPasseio(x,y){const r=Passeio3D.tocar(x,y);if(!r)return false;
  if(r.tipo==='item'&&ativo){if(r.resta)tarefa((ativo.tipo==='plateia'?'Pegue as notas do show de '+nomeDe(ativo):'Junte '+COISAS[ativo.item]+' em volta da casa')+(r.resta===1?': falta 1.':': faltam '+r.resta+'.'));else resolver(ativo)}
  if(r.tipo==='cena')guardarCena(r.d,descobrir(J(),r.d.id));return true}
function resolver(p){const s=J(),r=cumprirPedido(s,s.pedidos.l.indexOf(p));if(!r){largarTarefa();return arrumarPedidos()}delete p.indo;if(ativo===p){ativo=null;$('tarefa').hidden=true;ocupado(false);Passeio3D.parar()}if(em3D())Passeio3D.comemorar(p.i);guardaJ(true);arrumarPedidos();
  txt('aviso',nomeDe(p)+': “'+r.grato+'” Você ganhou '+sem(r.sementes)+'.'+(r.presente?' E, por atender todos os pedidos de hoje, um presente: '+ENFEITES.find(e=>e.id===r.presente).nome+'. Está no Jardim.':''));
  if(p.dupla&&r.cena)guardarCena(DUPLAS.find(d=>d.id===p.dupla),true);else if(!em3D())cartaoDeObrigado(p,r)}
function cartaoDeObrigado(p){irPara(J().fazenda[p.i].sp)}
function guardarCena(d,nova){if(!ativo){$('tarefa').hidden=true;ocupado(false);txt('aviso','')}if(!nova)return;$('ver-cena').hidden=true;$('n-arte').replaceChildren(...[d.a,d.b].map(sp=>retratoDe(J().fazenda.find(c=>c.sp===sp)||{sp},'feliz')));txt('n-nome',d.nome);txt('n-texto',d.conto);txt('n-ganho','Encontro novo no álbum: +'+sem(PREMIO.cena)+'.');guardaJ(true);arrumarPedidos();$('d-cena').showModal()}
Passeio3D.ouvir({cena(d,pedida,vista){if(pedida&&ativo?.dupla===d.id)return resolver(ativo);if(vista||!meu()||ativo||tela!=='fazenda')return;$('ver-cena').hidden=false;txt('aviso',esp(d.a).nome+' e '+esp(d.b).nome+' estão aprontando algo!')},
  fimDaCena(){if(!ativo&&!$('tarefa').hidden){$('tarefa').hidden=true;ocupado(false);txt('aviso','A cena acabou. Logo elas se encontram de novo.')}if(!$('ver-cena').hidden){$('ver-cena').hidden=true;txt('aviso','')}if(ativo?.indo){delete ativo.indo;tarefa('Elas se desencontraram. Toque em '+quemE(ativo)+' de novo.')}},lugar(ok){$('c-por').disabled=!ok;txt('colocar-t',ok?'Toque no chão para escolher o lugar.':'Aqui não cabe. Toque em um lugar livre.')}});
$('ver-cena').onclick=()=>{Passeio3D.irACena();ocupado(true);$('ver-cena').hidden=true;$('tarefa').hidden=false;$('tarefa-ver').hidden=true;tarefa('Toque nas duas para guardar a cena no álbum.')};
$('b-pedidos').onclick=()=>{arrumarPedidos();const s=J(),l=s.pedidos.l,n=l.filter(p=>!p.feito).length;txt('p-texto',!l.length?'Quando a primeira criatura vier morar aqui, ela vai começar a pedir coisas.':n?'Atenda todos e ganhe também um enfeite para o jardim.':'Tudo feito por hoje! Amanhã tem mais.');
  $('p-lista').replaceChildren(...l.map(p=>{const li=document.createElement('li'),t=document.createElement('p'),b=document.createElement('b');b.textContent=nomeDe(p);t.append(b,p.feito?'“'+p.grato+'”':pedeTxt(p));li.append(retratoDe(s.fazenda[p.i],p.feito?'feliz':'ok'),t);if(!p.feito){const x=document.createElement('button');x.textContent=p.tipo==='perdida'&&em3D()?'Procurar':'Ajudar';x.onclick=()=>{$('d-pedidos').close();ajudar(p)};li.append(x)}return li}));$('d-pedidos').showModal()};
function abrirJardim(){const s=J();txt('j-texto','Você tem '+sem(s.sementes)+'. Ganhe mais atendendo pedidos e descobrindo encontros. Para mudar um enfeite de lugar, toque nele na floresta.');txt('j-erro',s.enfeites.length>=40?'O jardim está cheio, com 40 enfeites. Guarde algum para colocar outro.':'');
  $('j-lista').replaceChildren(...ENFEITES.map(e=>{const li=document.createElement('li'),v=document.createElement('canvas'),n=document.createElement('span'),b=document.createElement('button'),g=s.guardados[e.id]||0;v.width=v.height=160;v.getContext('2d').drawImage(Passeio3D.retrato(e.id),0,0);v.setAttribute('aria-hidden','true');n.textContent=e.nome+(g?' (tem '+g+')':'');b.textContent=g?'Colocar':sem(e.preco);b.setAttribute('aria-label',(g?'Colocar ':'Comprar ')+e.nome+(g?'':' por '+sem(e.preco)));if(g)b.className='forte';b.disabled=s.enfeites.length>=40||!g&&s.sementes<e.preco;
    b.onclick=()=>{if(!g&&!comprar(s,e.id))return;guardaJ(true);$('d-jardim').close();arrumarPedidos();colocando(e.id)};li.append(v,n,b);return li}))}
$('b-jardim').onclick=()=>{if(!em3D())return;abrirJardim();$('d-jardim').showModal()};
function colocando(t,e){largarTarefa();txt('aviso','');$('ver-cena').hidden=true;$('colocar').hidden=false;$('c-guardar').hidden=!e;ocupado(true);Passeio3D.escolher(t,e);const f=Passeio3D.fantasma;Passeio3D.olhar(f.x,f.z,24)}
function fimColocar(){$('colocar').hidden=true;ocupado(false);Passeio3D.enfeitar(J().enfeites);guardaJ(true);arrumarPedidos()}
$('c-girar').onclick=()=>Passeio3D.girar();$('c-sair').onclick=()=>{const f=Passeio3D.largar();fimColocar();txt('aviso',f&&f.k<0?ENFEITES.find(e=>e.id===f.t).nome+' ficou guardado no Jardim.':'')};
$('c-guardar').onclick=()=>{const f=Passeio3D.largar();if(f)guardar(J(),f.k);fimColocar();txt('aviso','Guardado no Jardim.')};
$('c-por').onclick=()=>{if(!Passeio3D.fantasma?.ok)return;const f=Passeio3D.largar(),s=J();if(f.k>=0){Object.assign(s.enfeites[f.k],{x:f.x,z:f.z,r:f.r});s.atos++}else colocar(s,f.t,f.x,f.z,f.r);fimColocar();txt('aviso',ENFEITES.find(e=>e.id===f.t).nome+' no lugar. Ficou bonito!')};
$('b-album').onclick=()=>{const s=J(),n=Object.keys(s.album).length,mora=sp=>s.fazenda.some(c=>c.sp===sp);txt('a-texto',n+' de '+DUPLAS.length+' encontros descobertos. Quando duas criaturas que se conhecem se cruzarem, toque nelas para guardar a cena.');
  $('a-lista').replaceChildren(...[...DUPLAS].sort((a,b)=>!!s.album[b.id]-!!s.album[a.id]||(mora(b.a)+mora(b.b))-(mora(a.a)+mora(a.b))).map(d=>{const li=document.createElement('li'),q2=document.createElement('div'),h=document.createElement('b'),p=document.createElement('p'),ok=s.album[d.id];q2.className='dupla';for(const sp of[d.a,d.b]){const v=retratoDe({sp},ok?'feliz':'ok');if(!ok&&!mora(sp))v.className='sombra';q2.append(v)}h.textContent=ok?d.nome:'Ainda não descoberto';const f=[d.a,d.b].filter(x=>!mora(x)).map(x=>esp(x).nome);p.textContent=ok?d.conto:f.length?'Falta morar aqui: '+f.join(' e ')+'.':'Já moram na floresta. Fique de olho nas duas!';if(!ok)li.className='falta';li.append(q2,h,p);return li}));$('d-album').showModal()};

$('nova').onclick=()=>ir('cuidar');
$('mostrar').onclick=()=>{$('s-nome').value=S.fazendaNome;atualizaLink();txt('s-ok','');$('d-mostrar').showModal()};
const atualizaLink=()=>{$('s-link').value=ENDERECO+'#'+codificar(S)};
$('s-nome').oninput=()=>{S.fazendaNome=limpaNome($('s-nome').value,20);atualizaLink();txt('s-ok','')};$('d-mostrar').onclose=()=>{S.atos++;salvar();mostrar()};
$('s-copiar').onclick=async()=>{try{await navigator.clipboard.writeText($('s-link').value);txt('s-ok','Link copiado. Agora é só colar na conversa com seus amigos.')}catch{$('s-link').focus();$('s-link').select();txt('s-ok','Não deu para copiar sozinho. O link está selecionado: copie por aqui.')}};
$('visitar').onclick=()=>{$('v-codigo').value='';txt('v-erro','');$('d-visitar').showModal()};
$('f-visita').onsubmit=e=>{e.preventDefault();const v=decodificar($('v-codigo').value);if(!v)return txt('v-erro','Esse link não abre nenhuma floresta. Confira se foi copiado inteiro.');$('d-visitar').close();visitarFazenda(v)};
function visitarFazenda(v){if(girando||jogo)return;visita=v;F=null;ir('fazenda');rolo.scrollLeft=0}
$('voltar').onclick=()=>{visita=null;F=null;if(location.hash)try{history.replaceState(null,'',location.pathname+location.search)}catch{location.hash=''}ir(S.fazenda.length?'fazenda':'cuidar')};
async function lerProgresso(){const t=location.hash;try{history.replaceState(null,'',location.pathname+location.search)}catch{}const s=await Progresso.abrir(t);if(!s){ir('fazenda');return txt('aviso','Esse link de progresso veio incompleto. Copie de novo, inteiro.')}
  const n=atualizar(s),conta=x=>(x.fazenda.length===1?'1 criatura na floresta':x.fazenda.length+' criaturas na floresta')+(x.pet?' e '+(x.pet.nome||quem(x.pet).nome)+' crescendo':'');
  txt('z-novo','No link: '+conta(n)+'.');txt('z-velho',S.fazenda.length||S.pet?'O jogo que está aqui agora será trocado: '+conta(S)+'.':'');
  $('z-sim').onclick=()=>{if(girando||jogo)return;n.atos=Math.max(n.atos,S.atos)+1;$('d-trazer').close();trocarJogo(n);salvar(true);ir(n.fazenda.length?'fazenda':'cuidar');if(!dela&&Conta.existe)Conta.abrir('criar')};$('d-trazer').showModal()}
$('levar-site').hidden=!window.claude;$('levar-site').onclick=async()=>{txt('l-ok','');$('l-link').value=SITE+'#'+await Progresso.guardar(S);$('d-levar').showModal()};
$('l-copiar').onclick=async()=>{try{await navigator.clipboard.writeText($('l-link').value);txt('l-ok','Link copiado. Agora cole no endereço do navegador.')}catch{$('l-link').focus();$('l-link').select();txt('l-ok','Não deu para copiar sozinho. O link está selecionado: copie por aqui.')}};
function lerHash(){if(/^#progresso-/.test(location.hash))return lerProgresso();if(!/^#(fazenda|floresta)-/.test(location.hash))return;const v=decodificar(location.hash);if(v)visitarFazenda(v);else{ir('fazenda');txt('aviso','O link dessa floresta veio incompleto. Peça para copiarem de novo.')}}
addEventListener('hashchange',lerHash);

/* ---------- telas ---------- */
function ir(t){if(girando||jogo)return;largarTarefa();$('ver-cena').hidden=true;tela=t;modo='';abrirBandeja(false);txt('aviso','');mostrar()}
$('t-cuidar').onclick=()=>{if(visita)$('voltar').click();ir('cuidar')};$('t-fazenda').onclick=()=>ir('fazenda');
for(const b of document.querySelectorAll('dialog .fechar'))b.onclick=()=>b.closest('dialog').close();
function barras(){const p=S.pet;if(!p)return;for(const k of['comida','limpeza','alegria','energia']){const v=Math.round(p[k]),m=$('m-'+k);m.style.setProperty('--v',v+'%');m.dataset.baixo=v<(k==='energia'?25:70);m.setAttribute('aria-valuenow',v)}$('m-calor').style.setProperty('--v',p.calor+'%');$('m-calor').setAttribute('aria-valuenow',p.calor)}
function botoes(){const p=S.pet;if(!p)return;const a=acordada(p)&&!jogo;for(const i of['comida','banho','carinho','brincar'])$('b-'+i).disabled=!a;$('b-dormir').disabled=!!jogo||p.doente;$('b-dormir').lastChild.textContent=p.dormindo?'Acordar':'Dormir';$('b-banho').setAttribute('aria-pressed',modo==='banho')}
function mostrar(){if(!S)return;const p=S.pet,roda=girando||!p;document.body.dataset.tela=tela;
  $('cuidar').hidden=tela!=='cuidar'||roda;$('roleta').hidden=tela!=='cuidar'||!roda;$('fazenda').hidden=tela!=='fazenda';
  $('t-cuidar').setAttribute('aria-current',tela==='cuidar'?'page':'false');$('t-fazenda').setAttribute('aria-current',tela==='fazenda'?'page':'false');
  if(tela==='cuidar'&&roda&&!girando){montarSetores();pintarDisco();txt('dica',completa(S.fazenda)?(completa(S.fazenda,true)?'Quem vai aumentar a família?':'Qual criatura encantada virá?'):S.fazenda.length?'Quem será a próxima criatura?':'A sorte escolhe a sua primeira criatura.')}
  if(tela==='cuidar'&&!roda){txt('nome-txt',nomePet());txt('fase',(p.nome&&p.nome!==quem(p).nome?quem(p).nome+' · ':'')+FASES[p.fase]);
    const n=META[p.fase];$('estrelas').hidden=!n;$('estrelas').setAttribute('aria-label',p.estrelas+' de '+n+' estrelas para evoluir');$('estrelas').replaceChildren(...Array.from({length:n},(_,i)=>{const c=document.createElement('canvas');c.width=c.height=22;c.getContext('2d').drawImage(estrela,0,0);if(i>=p.estrelas)c.className='vazia';return c}));
    $('placar').hidden=!jogo;$('medidores').hidden=p.fase===0||p.fase===3;$('acoes').hidden=p.fase===0||p.fase===3||p.doente;$('chocar').hidden=p.fase!==0;$('levar').hidden=p.fase!==3;$('b-remedio').hidden=!p.doente;barras();botoes();fala()}
  if(tela==='fazenda'){ligar3D();$('diario').hidden=!meu();arrumarPedidos();const d=dono(),l=d.fazenda.length,k=especies(d.fazenda).size,en=especies(d.fazenda,true).size;txt('f-guardiao',titulo(d.fazenda));$('b-festa').hidden=l<3||calmo;txt('f-titulo',d.fazendaNome||(visita?'Floresta visitada':'Minha floresta'));
    txt('f-conta',l?l+(l===1?' criatura, ':' criaturas, ')+k+' de '+ESPECIES.length+' espécies'+(en?', '+en+' de '+ESPECIES.length+' encantadas':''):'Ainda sem moradores');$('vazia').hidden=!!l;$('de-visita').hidden=!visita;$('minha').hidden=!!visita;$('nova').hidden=!!S.pet||!l;$('mostrar').disabled=!l;listaMoradores();ondeSalva()}}

let ultimo=0,seg=0;
function quadro(ms){requestAnimationFrame(quadro);if(!S||document.hidden||ms-ultimo<(jogo?33:tela==='fazenda'&&tres==='pronto'?14:62))return;const dt=(ms-ultimo)/1000;ultimo=ms;const t=ms/1000;
  if(ms-seg>1000){seg=ms;const p=S.pet,a=p?.dormindo,d=p?.doente;passarTempo(S,Date.now());if(p&&(p.dormindo!==a||p.doente!==d))mostrar();
    if(p&&tela==='cuidar'&&!girando&&!jogo){if(p.fase&&p.fase<3&&!falta(S).length)depois();else{barras();fala()}}}
  if(tela==='fazenda'){if(tres==='pronto')cena3D(dt);else if(tres==='falhou')pintarCampo(t)}else if(S.pet&&!girando)pintarQuarto(t)}
addEventListener('visibilitychange',async()=>{if(!S)return;if(document.hidden){salvar(true)}else if(nuvem.doc){try{await buscar();passarTempo(S,Date.now());mostrar()}catch{}}});

async function comecar(d){const c=NO_SITE&&lerDela();if(c){dela=c.id;nuvem.doc=docConta}S=c?c.S:maisAvancado(lerLocal(),d?.S?.v===1?atualizar(d.S):null);const n=ligarNuvem();
  if(!S){await Promise.race([n,new Promise(r=>setTimeout(r,window.claude?.use?7000:0))]);S??=novoJogo(Date.now())}
  if(NO_SITE&&(c||location.hash))await Promise.race([n,new Promise(r=>setTimeout(r,4000))]);
  $('carregando').hidden=true;passarTempo(S,Date.now());mostrar();lerHash();requestAnimationFrame(quadro)}
const quente=window.claude?.hot;quente?.snapshot?.(()=>({S}));
quente?.ready?quente.ready(comecar):comecar(quente?.data??{});
}
