// Vida no quarto: poses, partículas, bola, banho, sono e evolução. Só desenha; quem decide as regras é regras.js.
const Palco = (() => {
  const L = 150, A = 124, PE = 110, calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const S = Math.sin, sorte = (a,b) => a+Math.random()*(b-a), um = l => l[Math.floor(Math.random()*l.length)], lim1 = v => Math.max(0,Math.min(1,v));
  let x = 0, dir = 1, alvo = null, ato = null, prox = 1.5, t = 0, dt = 0, graos = [], espuma = 0, sono = 0, tina = 0, mimo = 0, evo = null, saida = null, chegada = 9, quem = '', tremor = 0, clarao = 0, esponja = null, borboleta = null, mensageira = 6;
  const bola = {x:131,y:104,vx:0,vy:0,r:0};
  const temp = document.createElement('canvas'); temp.width = 84; temp.height = 82; const k2 = temp.getContext('2d');

  /* ---------- partículas ---------- */
  const FORMA = {amor:['01010','11111','11111','01110','00100'],nota:['00110','00101','00100','11100','11000'],pena:['0011','0110','1110','1000'],floco:['101','010','101'],folha:['011','111','110'],duvida:['0110','1001','0010','0000','0010'],moeda:['010','111','111','010'],gota:['010','111','111'],estrela:['0001000','0011100','1111111','0111110','0111110','0110110','1100011'],caco:['110','111','011'],grao:['11','11'],anel:['01110','10001','10001','10001','01110']};
  const COR = {amor:['#e8385a','#ff7a9a'],nota:['#2a1530','#1f6b6a'],pena:['#ffffff','#f0e0c0'],floco:['#ffffff','#bfe4fa'],folha:['#74b85a','#f2b632'],duvida:['#2c6db0'],moeda:['#ffd23f'],gota:['#4fb4e0','#9fdcf4'],estrela:['#ffd23f'],caco:['#fff6e0','#f0dcb8'],grao:['#cdb38a'],fogo:['#ff7a2e','#ffd257','#e8442e'],azul:['#7fc8ff','#d6f0ff','#4a90e0'],veneno:['#9be04a','#d8f0a0'],arco:['#ee6a6a','#f7d95a','#7fcf7a','#5fb4e0','#a78be8'],festa:['#ee6a6a','#f7d95a','#7fcf7a','#5fb4e0','#f08ac0','#ffffff']};
  function soltar(forma,px,py,n = 1,o = {}) { const c = o.cor||COR[forma]||COR.grao, e = o.esp??10; for (let i=0;i<n&&graos.length<170;i++) graos.push({forma,x:px+sorte(-e,e),y:py+sorte(-e,e)*.7,vx:(o.vx||0)+sorte(-1,1)*(o.solto??12),vy:(o.vy??-18)+sorte(-1,1)*(o.solto??12)*.7,g:o.g||0,t:0,m:(o.m||1.1)*sorte(.7,1.2),c:c[Math.floor(Math.random()*c.length)]}); }
  const efeito = (tipo,px,py,n) => soltar(tipo,px,py,n,{esp:13,m:1.4});
  function pintarGraos(k) { graos = graos.filter(p => (p.t += dt)<p.m); for (const p of graos) { p.vy += p.g*dt; p.x += p.vx*dt; p.y += p.vy*dt; if (p.g&&p.y>PE+4) { p.y = PE+4; p.vy *= -.35; p.vx *= .6; } const X = Math.round(p.x), Y = Math.round(p.y), f = FORMA[p.forma];
      if (p.forma==='brilho') { k.fillStyle = ['#ffd23f','#fff6c8','#ff8a5a'][Math.floor(p.t*14)%3]; const g = p.t/p.m<.7 ? 1 : 0; k.fillRect(X-g,Y,1+g*2,1); k.fillRect(X,Y-g,1,1+g*2); }
      else if (p.forma==='bolha') { k.fillStyle = '#fff'; k.fillRect(X+1,Y,3,1); k.fillRect(X+1,Y+4,3,1); k.fillRect(X,Y+1,1,3); k.fillRect(X+4,Y+1,1,3); k.fillRect(X+1,Y+1,1,1); }
      else if (p.t<p.m*.75||Math.floor(p.t*16)%2) { k.fillStyle = p.c; const w = Math.floor(f[0].length/2); f.forEach((l,j) => [...l].forEach((c,i) => c==='1'&&k.fillRect(X+i-w,Y+j-w,1,1))); } } }

  /* ---------- poder de cada espécie, a partir de filhote ---------- */
  const PODER = {dragao:'fogo',fenix:'brasa',sereia:'agua',kraken:'agua',hidra:'agua',unicornio:'arco',kitsune:'azul',yeti:'neve',lobisomem:'uivo',medusa:'olhar',basilisco:'veneno',minotauro:'pisada',ciclope:'pisada',orc:'pisada',goblin:'moeda',cerbero:'latido',hipogrifo:'voo',grifo:'voo',esfinge:'enigma',centauro:'galope'};
  function poder(tipo,q,k) { const c = 75+x, alto = PE-[0,30,42,56][fase], sai = n => Math.random()<dt*n;
    if (tipo==='fogo') { if (q>.3&&q<.85&&sai(45)) soltar('grao',c+dir*22,alto+8,2,{cor:COR.fogo,vx:dir*62,vy:-4,solto:14,esp:2,m:.7}); return {r:-dir*.06*k,sy:1+.04*k}; }
    if (tipo==='brasa') { if (sai(26)) soltar('grao',c,PE-14,1,{cor:COR.fogo,vy:-40,esp:22,m:1}); return {z:9*k+S(t*5)*2*k,f:12}; }
    if (tipo==='agua') { if (sai(30)) soltar(Math.random()<.4 ? 'bolha' : 'gota',c,alto,1,{vx:0,vy:-62,g:120,solto:34,esp:4,m:1.2}); return {sy:1+S(t*9)*.05*k}; }
    if (tipo==='arco') { if (sai(34)) soltar('grao',c-dir*20,PE-24,1,{cor:COR.arco,vx:-dir*22,vy:-12,m:1.2}); return {z:Math.abs(S(q*9.4))*13*k,r:-dir*.12*k}; }
    if (tipo==='azul') { if (sai(20)) { const a = t*5; soltar('grao',c+Math.cos(a)*30,PE-28+S(a)*12,2,{cor:COR.azul,esp:2,vy:-10,solto:5,m:.9}); } return {gira:q<.8, z:6*k}; }
    if (tipo==='neve') { if (sai(26)) soltar('floco',c,4,1,{vy:34,esp:60,solto:9,m:2.4}); return {r:S(t*7)*.09*k}; }
    if (tipo==='uivo') { if (q>.2&&sai(6)) soltar('nota',c+dir*8,alto,1,{vx:dir*12,vy:-24,esp:3,m:1.4}); return {r:-dir*.2*k,sy:1+.06*k,hum:'feliz'}; }
    if (tipo==='olhar') { if (sai(9)) soltar('anel',c+dir*14,alto+12,1,{cor:COR.veneno,vx:dir*44,vy:0,esp:2,solto:3,m:1}); return {r:S(t*4)*.07*k}; }
    if (tipo==='veneno') { if (sai(18)) soltar('gota',c+dir*20,alto+14,1,{cor:COR.veneno,vx:dir*42,vy:-20,g:90,esp:2,m:1.2}); return {sy:1+.08*k,r:dir*.05*k}; }
    if (tipo==='pisada') { const h = Math.abs(S(q*Math.PI*3)); if (h<.16&&q>.2&&q<.95) { tremor = .16; if (sai(30)) soltar('grao',c,PE,4,{vx:0,vy:-16,g:60,esp:24,solto:26,m:.6}); } return {z:h*8*k,sy:1-(1-h)*.07*k}; }
    if (tipo==='moeda') { if (sai(4)) soltar('moeda',c+dir*14,alto+8,1,{vy:-70,g:170,esp:2,solto:7,m:1.4}); return {z:Math.abs(S(t*8))*5*k,r:S(t*8)*.08*k}; }
    if (tipo==='latido') { const h = Math.floor(q*6)%2; if (h&&sai(14)) soltar('grao',c+dir*26,alto+10,1,{cor:['#2a1530'],vx:dir*46,vy:-4,esp:3,m:.4}); return {r:h ? -dir*.09 : 0,dx:h ? dir*3 : 0}; }
    if (tipo==='voo') { if (sai(8)) soltar('pena',c,PE-34,1,{vy:14,esp:24,solto:10,m:1.8}); return {z:18*k+S(t*6)*3*k,f:12}; }
    if (tipo==='enigma') { if (sai(3.5)) soltar('duvida',c,alto-4,1,{vy:-16,esp:16,solto:4,m:1.5}); return {sy:1-.05*k}; }
    if (sai(20)) soltar('grao',c-dir*18,PE,1,{vx:-dir*22,vy:-12,esp:3,m:.6}); return {z:Math.abs(S(t*11))*6*k,r:S(t*11)*.07,dx:S(q*6.28)*16}; }          // galope

  /* ---------- atos ---------- */
  const TEMPO = {pular:1,olhar:1.7,dancar:2.6,poder:2.2,bocejo:1.6,comer:2.2,sacudir:1.1,festa:2.6,tremer:.5,chutar:.6,mimo:.7};
  const fazer = (n,o = {}) => { if (calmo) return; ato = {n,t:0,d:TEMPO[n],...o}; if (n!=='chutar') alvo = null; };
  function escolher(p,mal) { prox = sorte(1.2,3.2); if (mal) return; const k = Math.random(); if (p.energia<30&&k<.4) return fazer('bocejo');
    if (k<.26) fazer('poder'); else if (k<.44) { alvo = bola.x-75-(bola.x>75 ? 21 : -21); ato = null; vaiBola = true; } else if (k<.62) { alvo = sorte(-32,32); vaiBola = false; } else if (k<.74) fazer('pular'); else if (k<.86&&p.alegria>55) fazer('dancar'); else fazer('olhar'); }
  let vaiBola = false, fase = 0;
  const MIOLO = {peixe:'#4fa8d8',carne:'#c4573f',fruta:'#d8383f',cogumelo:'#d1493f',pao:'#d99a4e',mel:'#f0a92b'};

  function pose(p) { const r = {z:0,dx:0,sx:1,sy:1,r:0,f:2,hum:''}; if (!ato) return r; const a = ato, q = a.t/a.d, k = lim1(Math.min(q*6,(1-q)*6)); a.t += dt; if (a.t>=a.d) { ato = null; if (a.n==='comer'&&a.boa) fazer('dancar'); return r; }
    if (a.n==='pular') { const h = Math.abs(S(q*Math.PI*2)); r.z = h*17; r.sy = h<.2 ? .88 : 1.05; r.sx = h<.2 ? 1.1 : .97; r.hum = 'feliz'; r.f = 8; }
    else if (a.n==='olhar') dir = Math.floor(q*4)%2 ? -1 : 1;
    else if (a.n==='dancar'||a.n==='festa') { r.r = S(t*7)*.13*k; r.z = Math.abs(S(t*7))*7*k; r.hum = 'feliz'; r.f = 8; if (Math.random()<dt*4) soltar('nota',75+x,PE-54,1,{esp:20,m:1.3}); }
    else if (a.n==='poder') Object.assign(r,{f:6},poder(PODER[p.sp],q,k));
    else if (a.n==='bocejo') { r.sy = 1+.09*k; r.sx = 1-.04*k; r.hum = 'dorme'; }
    else if (a.n==='comer') { const m = q>.28&&q<.92 ? Math.max(0,S((q-.28)*Math.PI*2/.21)) : 0; r.r = dir*.13*m; r.sy = 1-.05*m; r.dx = dir*3*m; r.f = 7; r.hum = q>.28 ? 'feliz' : ''; const n = q<.36 ? 0 : q<.57 ? 1 : q<.78 ? 2 : 3; if (n>a.mord) { a.mord = n; soltar('grao',75+x+dir*25,PE-9,7,{cor:[MIOLO[a.id],'#fff0d0'],vy:-26,g:110,esp:3,solto:24,m:.8}); } }
    else if (a.n==='sacudir') { r.r = S(t*46)*.1*k; r.sx = 1+S(t*46)*.05*k; r.hum = 'feliz'; if (Math.random()<dt*50) soltar('gota',75+x,PE-36,2,{vy:-30,g:130,esp:14,solto:60,m:.8}); }
    else if (a.n==='tremer') r.r = S(t*38)*.09*k;
    else if (a.n==='chutar') { r.r = -dir*.16*k; r.dx = dir*5*k; }
    else if (a.n==='mimo') { r.sy = 1-.07*Math.abs(S(q*6.28)); r.sx = 1+.05*Math.abs(S(q*6.28)); r.hum = 'feliz'; }
    return r; }

  /* ---------- enfeites ---------- */
  const guarda = {}; const peca = (n,w,h,f) => guarda[n] ||= (() => { const P = new Px(w,h); f(P); return P.contorno().tela(); })();
  const tinaArte = () => peca('tina',100,30,P => { P.parte('#c98a4a',[['p',4,6,96,6,88,27,12,27]]); for (let i=0;i<7;i++) P.bloco(17+i*11,9,1,16,'#8a5a34'); P.parte('#8d8a94',[['p',8,14,92,14,91,17,9,17]],1); P.parte('#e0a860',[['l',4,5,96,5,2.4]]); });
  const manta = () => peca('manta',100,34,P => { P.parte('#4a63b8',[['e',50,24,46,20]]); const m = P.g.slice(); for (let i=0;i<15;i++) P.bloco(8+i%5*20+(i>4&&i<10 ? 10 : 0),10+Math.floor(i/5)*9,3,3,'#ffd98a'); P.g.forEach((v,i) => { if (v&&!m[i]) P.g[i] = null; }); P.parte('#f6e3b8',[['l',14,12,86,12,3]]); });
  const trouxa = () => peca('trouxa',34,34,P => { P.parte('#8a5638',[['l',3,31,24,9,1.3]]); P.parte('#d8432f',[['e',23,14,8,7.5]]); for (const [a,b] of [[20,11],[26,13],[21,17],[27,18]]) P.bloco(a,b,2,2,'#fff1cf'); });
  const bolaArte = f => peca('bola'+f,13,13,P => { P.parte('#f2b632',[['e',6.5,6.5,5,5]]); P.parte('#d8432f',[f ? ['p',1.5,5,11.5,5,11.5,8,1.5,8] : ['p',5,1.5,8,1.5,8,11.5,5,11.5]],1); });
  const esponjaArte = () => peca('esponja',18,13,P => { P.parte('#f7d95a',[['p',2,2,16,2,16,11,2,11]]); for (const [a,b] of [[4,4],[9,5],[13,8],[6,8]]) P.bloco(a,b,2,1,'#c99a28'); });

  function janela(k,per) { k.save(); k.beginPath(); for (const [a,b,w,h] of [[11,17,21,17],[34,17,21,17],[11,36,21,10],[34,36,21,10]]) k.rect(a,b,w,h); k.clip();
    if (per==='noite') { for (let i=0;i<7;i++) if (S(t*2.2+i*2)>.1) { k.fillStyle = '#fff6d8'; k.fillRect(13+Math.floor(ruido(i,21)*40),19+Math.floor(ruido(i,22)*22),1,1); } const q = t%11; if (q<.7) { k.fillStyle = '#ffffff'; for (let i=0;i<6;i++) k.fillRect(Math.round(14+q*60-i*2),Math.round(18+q*22-i*.8),1,1); } }
    else { k.fillStyle = per==='dia' ? '#ffffff' : '#ffe8c8'; for (let i=0;i<2;i++) { const X = Math.round((t*2.2+i*37)%72)-4, Y = 21+i*9; k.fillRect(X,Y+2,15,3); k.fillRect(X+3,Y,8,3); } const X = 60-(t*7)%160, b = S(t*9)>0 ? 0 : 1; k.fillStyle = TINTA; k.fillRect(Math.round(X),30-b,2,1); k.fillRect(Math.round(X)+2,31-b*0,1,1); k.fillRect(Math.round(X)+3,30-b,2,1); }
    k.restore();
    for (const l of [0,1]) for (let i=0;i<34;i++) { const o = S(t*1.3+i*.16+l)*i*.05, w = 5+(i>22 ? 1 : 0); k.fillStyle = i%8<1 ? '#c23d2c' : '#e8785a'; k.fillRect(Math.round((l ? 53 : 8)+o),15+i,w,1); } k.fillStyle = '#7a4630'; k.fillRect(5,13,56,3);
    if (per!=='noite') { k.fillStyle = 'rgba(255,244,200,.55)'; for (let i=0;i<9;i++) { const q = (t*.05+ruido(i,31))%1; k.fillRect(Math.round(14+ruido(i,32)*74+S(t*.6+i)*4),Math.round(30+q*62),1,1); } } }
  function borbo(k,per) { if (per==='noite') { borboleta = null; return; } mensageira -= dt; if (!borboleta&&mensageira<0) { borboleta = {t:0,d:um([-1,1]),c:um(['#ee7fa8','#f7d95a','#7fc8ff','#ffffff'])}; mensageira = sorte(14,26); } if (!borboleta) return; const b = borboleta; b.t += dt; const q = b.t/9; if (q>1) { borboleta = null; return; } b.x = b.d>0 ? -6+q*162 : 156-q*162; b.y = 42+S(b.t*1.7)*14+S(b.t*4.1)*4; const w = S(b.t*17)>0 ? 3 : 1, X = Math.round(b.x), Y = Math.round(b.y); k.fillStyle = b.c; k.fillRect(X-w,Y-2,w,3); k.fillRect(X+1,Y-2,w,3); k.fillRect(X-Math.max(1,w-1),Y+1,Math.max(1,w-1),2); k.fillRect(X+1,Y+1,Math.max(1,w-1),2); k.fillStyle = TINTA; k.fillRect(X,Y-2,1,5); }
  function rolarBola(k) { const b = bola; b.vy += 230*dt; b.x += b.vx*dt; b.y += b.vy*dt; if (b.y>104) { b.y = 104; b.vy = b.vy>30 ? -b.vy*.6 : 0; b.vx *= b.vy ? .9 : 1-dt*1.3; } if (b.x<9||b.x>141) { b.x = Math.max(9,Math.min(141,b.x)); b.vx *= -.75; } b.r += Math.abs(b.vx)*dt; k.fillStyle = 'rgba(42,21,48,.22)'; k.fillRect(Math.round(b.x-4),PE,8,2); k.drawImage(bolaArte(Math.floor(b.r/9)%2),Math.round(b.x-6),Math.round(b.y-6)); }

  /* ---------- criatura ---------- */
  function vestir(p,hum,f,de) { k2.globalCompositeOperation = 'source-over'; k2.clearRect(0,0,84,82); k2.drawImage(criatura(p.sp,de,hum,f),0,0); k2.globalCompositeOperation = 'source-atop'; }
  function por(k,o,sombra = true) { const X = 75+x+(o.dx||0), z = o.z||0; if (sombra) { const w = Math.max(18,40-z*.7)*(o.sx||1); k.fillStyle = 'rgba(42,21,48,.25)'; k.fillRect(Math.round(X-w/2),A-16,Math.round(w),3); } k.save(); k.translate(Math.round(X),Math.round(PE-z)); if (o.r) k.rotate(o.r); k.scale((o.gira&&S(t*16)<0 ? -1 : 1)*dir*(o.sx||1),Math.round((o.sy||1)*80)/80); k.drawImage(temp,-42,-77); k.restore(); }
  function raios(k,forca) { k.save(); k.translate(75,PE-30); k.rotate(t*.7); for (let i=0;i<10;i++) { k.rotate(Math.PI/5); k.fillStyle = 'rgba(255,225,120,'+forca*(i%2 ? .5 : .28)+')'; k.beginPath(); k.moveTo(0,0); k.lineTo(-13,-120); k.lineTo(13,-120); k.fill(); } k.restore(); }

  function pintarEvolucao(k,p) { const e = evo, F = 2.3; e.t += dt; x *= 1-Math.min(1,dt*5); const q = Math.min(1,e.t/F); k.fillStyle = 'rgba(24,12,48,'+.72*Math.min(1,e.t*2)+')'; k.fillRect(0,0,L,A); raios(k,q);
    if (Math.random()<dt*(10+q*30)) { const a = sorte(0,6.283); graos.push({forma:'brilho',x:75+Math.cos(a)*62,y:PE-30+S(a)*50,vx:-Math.cos(a)*66,vy:-S(a)*52,g:0,t:0,m:.85,c:'#fff'}); }
    const troca = S(e.t*e.t*7)>0&&q>.25, ovo = e.de===0; vestir(p,'ok',ovo&&q>.2 ? 1 : 0,!ovo&&troca ? e.para : e.de); if (ovo) { k2.fillStyle = 'rgba(255,240,170,'+Math.max(0,q-.45)+')'; k2.fillRect(0,0,84,82); } else { k2.fillStyle = 'rgba(255,255,255,'+Math.min(1,q*3.2)+')'; k2.fillRect(0,0,84,82); }
    por(k,{r:ovo ? S(e.t*30)*.05*(1+q*2)*(S(e.t*5)>-.3 ? 1 : 0) : S(e.t*40)*.02*q,z:ovo&&q>.75 ? Math.abs(S(e.t*20))*4 : 0,sy:1+S(e.t*9)*.03,sx:1-S(e.t*9)*.03}); pintarGraos(k);
    if (e.t>=F) { evo = null; clarao = 1; tremor = .25; if (ovo) soltar('caco',75,PE-26,20,{vy:-70,g:190,esp:12,solto:75,m:1.5}); soltar('grao',75,PE-40,46,{cor:COR.festa,vy:-62,g:95,esp:14,solto:78,m:2.2}); fase = e.para; fazer('festa'); e.fim(); } }

  function pintar(k,p,o) { dt = Math.min(.1,o.dt); if (calmo) dt = 0; else t += dt;
    if (quem!==p.sp+p.nasceu) { quem = p.sp+p.nasceu; x = 0; ato = alvo = saida = evo = null; espuma = 0; chegada = p.fase ? 9 : 0; }
    if (!evo) fase = p.fase; const vivo = fase>0, dorme = !!p.dormindo, mal = vivo&&fase<3&&(p.doente||Math.min(p.comida,p.limpeza,p.alegria)<25), banho = o.modo==='banho'; if (dorme||o.jogo) { if (ato&&ato.n!=='mimo') ato = null; alvo = null; }
    k.save(); if (tremor>0) { tremor -= dt; k.translate(Math.round(S(t*90)*1.6),Math.round(S(t*70))); } k.drawImage(o.fundo,0,0); janela(k,o.per);
    if (evo) { pintarEvolucao(k,p); k.restore(); return; }
    // decidir e andar
    const livre = vivo&&!dorme&&!banho&&!o.jogo&&!saida&&!calmo; if (livre&&!ato&&alvo===null) { prox -= dt; if (borboleta&&!mal&&prox>.3) { dir = borboleta.x>75+x ? 1 : -1; } if (prox<0) escolher(p,mal); } if (!livre&&!saida) { alvo = null; x *= 1-Math.min(1,dt*4); if (calmo) x = 0; }
    let anda = 0; if (alvo!==null&&!ato) { const d = Math.max(-34,Math.min(34,alvo))-x, v = vaiBola ? 30 : 17; if (Math.abs(d)<1) { alvo = null; prox = sorte(.6,2); if (vaiBola) { vaiBola = false; dir = bola.x>75+x ? 1 : -1; if (Math.abs(bola.x-75-x)<40) { fazer('chutar'); bola.vx = dir*sorte(70,120)*(bola.x>128||bola.x<22 ? -.9 : 1); bola.vy = -sorte(80,130); soltar('brilho',bola.x,bola.y,4,{esp:3}); } } } else { dir = Math.sign(d); x += dir*Math.min(Math.abs(d),v*dt); anda = v/17; if (Math.random()<dt*3) soltar('grao',75+x-dir*14,PE+1,1,{vy:-7,esp:2,solto:5,m:.5}); } }
    const r = pose(p); if (anda) { r.z += Math.abs(S(t*8*Math.sqrt(anda)))*3; r.r += S(t*8*Math.sqrt(anda))*.05; r.f = 6; } else if (vivo&&!ato) r.sy *= 1+S(t*(dorme ? 1.7 : 2.8))*(dorme ? .03 : .017);
    if (!vivo) { const c = p.calor/100; if (!ato&&!calmo) r.r = S(t*2)*.02+(S(t*(.9+c*1.6))>.86-c*.3 ? S(t*32)*(.03+c*.05) : 0); if (chegada<1.1) { chegada += dt; const q = Math.min(1,chegada/1.1); r.z = q<.45 ? 100*(1-(q/.45)**2) : Math.abs(S((q-.45)/.55*Math.PI*2))*14*(1-q); if (q>.43&&q<.5&&dt) { r.sy = .82; r.sx = 1.15; soltar('grao',75,PE,3,{vy:-12,esp:16,solto:18,m:.5}); } } }
    if (fase===3&&!ato&&!alvo&&Math.random()<dt*1.6) soltar('brilho',75+x,PE-44,1,{esp:26});
    if (p.doente&&!calmo) { r.dx += S(t*34)*.8; if (Math.random()<dt*2) soltar('gota',75+x+16,PE-50,1,{vy:14,esp:4,solto:3,m:1}); } else if (mal&&!calmo) { r.sy *= .97; if (Math.random()<dt*.9) soltar('gota',75+x+18,PE-46,1,{vy:16,esp:2,solto:2,m:1}); }
    if (o.jogo&&!calmo) { r.z = Math.abs(S(t*6))*4; }
    if (saida) { const s = saida; s.t += dt; if (s.t<.7) { r.z = Math.abs(S(s.t*9))*12; r.hum = 'feliz'; } else { dir = 1; x += 78*dt; r.z = Math.abs(S(t*10))*5; r.r = S(t*10)*.06; r.f = 8; r.hum = 'feliz'; if (Math.random()<dt*9) soltar('amor',75+x-20,PE-40,1,{vx:-10,esp:8}); } if (s.t>2) { saida = null; ato = null; s.fim(); k.restore(); return; } }
    mimo = Math.max(0,mimo-dt); espuma = Math.max(0,espuma-dt*(ato?.n==='sacudir' ? 1.6 : banho ? 0 : .25)); const vai = (a,b,v) => calmo ? b : a+(b-a)*Math.min(1,dt*v); sono = vai(sono,dorme ? 1 : 0,3); tina = vai(tina,banho||ato?.n==='sacudir' ? 1 : 0,7);
    if (!o.jogo) rolarBola(k); borbo(k,o.per);
    if (saida) k.drawImage(trouxa(),Math.round(75+x-38),Math.round(PE-58-r.z));
    const hum = dorme ? 'dorme' : r.hum||(mimo>0||o.jogo ? 'feliz' : mal ? 'triste' : 'ok'); vestir(p,vivo ? hum : 'ok',vivo ? (dorme ? 0 : Math.floor(t*r.f)%2) : p.calor>55 ? 1 : 0,fase);
    if (vivo&&fase<3&&p.limpeza<60) { k2.fillStyle = '#6b4a2f'; const n = Math.round((60-p.limpeza)*.9); for (let i=0;i<n;i++) k2.fillRect(Math.floor(18+ruido(i)*46),Math.floor(28+ruido(i,3)*48),2+i%2,2); }
    if (p.doente) { k2.fillStyle = 'rgba(120,190,90,.35)'; k2.fillRect(0,0,84,82); } if (!vivo&&p.calor>0) { k2.fillStyle = 'rgba(255,170,60,'+p.calor/100*(.16+S(t*4)*.08)+')'; k2.fillRect(0,0,84,82); }
    if (sono>.05) r.sy *= 1-.12*sono; por(k,r);
    if (espuma>.03) { const n = Math.round(24*espuma), h = [0,42,54,66][fase]; for (let i=0;i<n;i++) { const X = Math.round(75+x+(ruido(i,41)-.5)*40), Y = Math.round(PE-8-ruido(i,42)*h+S(t*2+i)), w = 3+Math.floor(ruido(i,43)*4); k.fillStyle = '#cfe6f2'; k.fillRect(X-w/2|0,Y,w,w); k.fillStyle = '#ffffff'; k.fillRect(X-w/2|0,Y-1,w-1,w-1); } }
    if (tina>.02) { const Y = Math.round(PE-17+(1-tina)*36); k.drawImage(tinaArte(),25,Y); k.fillStyle = '#fff'; for (let i=0;i<11;i++) { const w = 4+i%3; k.fillRect(31+i*8,Math.round(Y+2-w/2+S(t*2.4+i*1.7)),w,w-1); } }
    if (sono>.02) k.drawImage(manta(),25,Math.round(PE-23+(1-sono)*44+S(t*1.7)*.8*sono));
    if (ato?.n==='comer') { const a = ato, c = comida(a.id), q = lim1(a.t/.5), X = 75+x+dir*25*q, Y = q<1 ? -10+(PE-0)*q*q : PE-10-Math.abs(S(a.t*9))*Math.max(0,1.5-a.t)*3; const w = [20,14,8,0][a.mord]; if (w) k.drawImage(c,0,0,w,20,Math.round(X-10),Math.round(Y-10),w,20); }
    if (banho&&esponja&&esponja.t>t-1.2) k.drawImage(esponjaArte(),Math.round(esponja.x-9),Math.round(esponja.y-6+S(t*20)));
    if (sono>.03) { k.fillStyle = 'rgba(20,18,70,'+.5*sono+')'; k.fillRect(0,0,L,A); if (dorme) for (let i=0;i<3;i++) { const q = calmo ? .3+i*.25 : (t*.35+i/3)%1, X = Math.round(75+x+20+q*20+S(q*8)*3), Y = Math.round(PE-44-q*34), w = q>.45 ? 5 : 4; k.fillStyle = 'rgba(255,246,216,'+S(q*Math.PI)+')'; k.fillRect(X,Y,w,1); for (let j=1;j<w-1;j++) k.fillRect(X+w-1-j,Y+j,1,1); k.fillRect(X,Y+w-1,w,1); } }
    if (!o.jogo) pintarGraos(k); if (clarao>0) { k.fillStyle = 'rgba(255,255,255,'+clarao+')'; k.fillRect(0,0,L,A); clarao -= dt*1.8; } k.restore(); }

  return {pintar,pintarGraos,soltar,efeito,fazer,festa:() => soltar('grao',75,PE-46,40,{cor:COR.festa,vy:-50,g:90,esp:16,solto:70,m:2}),
    comer(id,boa) { fazer('comer',{id,boa,mord:0}); if (Math.abs(x+dir*25)>50) dir = -dir; }, esfregar(px,py) { espuma = Math.min(1,espuma+.05); esponja = {x:px,y:py,t}; }, acariciar() { mimo = .7; if (!ato||ato.n!=='mimo') fazer('mimo'); }, limpo() { fazer('sacudir'); }, aquecer() { fazer('tremer'); },
    estrela() { soltar('estrela',75+x,PE-56,1,{vy:-34,esp:1,solto:1,m:1.8}); fazer('pular'); },
    evoluir(de,para,fim) { if (calmo) return fim(); ato = alvo = null; evo = {de,para,fim,t:0}; }, sair(fim) { if (calmo) return fim(); ato = alvo = null; saida = {t:0,fim}; },
    get ocupado() { return !!(evo||saida); }, get x() { return x; }, get ato() { return ato?.n||(evo ? 'evolucao' : saida ? 'saida' : alvo!==null ? 'andar' : ''); }};
})();
