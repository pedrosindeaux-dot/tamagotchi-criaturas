// Minijogos da hora de brincar, um por tipo de criatura. Desenham em 300 x 248, o dobro do quadro de cuidar.
// Cada jogo: nome, dica, seg, novo(j), alvo(j,x,y,tocou), tecla(j,k), passo(j,k,q,t). k = tempo do quadro (1 = 33 ms). j.p(n) soma pontos.
const Minijogos = (() => {
  const W = 300, H = 248, A = (a,b) => a+Math.random()*(b-a), li = (v,a,b) => Math.max(a,Math.min(b,v));
  const DE = {voo:['hipogrifo','dragao','fenix','grifo','pegaso','harpia'], pesca:['hidra','sereia','kraken','leviata','hipocampo'], pedras:['minotauro','ciclope','troll','orc','yeti'], corrida:['cerbero','lobisomem','centauro','unicornio','quimera','kitsune'], canto:['medusa','basilisco','esfinge','satiro']};
  const tipo = sp => Object.keys(DE).find(k => DE[k].includes(sp));
  const guardados = {}, arte = (id,w,h,f) => guardados[id] ??= (() => { const P = new Px(w,h); f(P); return P.contorno().tela(); })();
  const liso = (id,w,h,f) => guardados[id] ??= (() => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d')); return c; })();

  const nuvem = i => arte('nuvem'+i,64,40,P => { const c = i ? '#59618c' : '#6d759f'; P.parte(c,[['e',20,22,15,10],['e',34,16,14,12],['e',46,23,14,9]]); P.parte('#ffe45e',[['p',30,28,24,36,30,35,28,39,38,32,32,32,36,28]]); });
  const estrelinha = () => arte('estrelinha',22,22,P => { const a = []; for (let i=0;i<10;i++) { const r = i%2 ? 4 : 9, t = -Math.PI/2+i*Math.PI/5; a.push(11+Math.cos(t)*r,11.5+Math.sin(t)*r); } P.parte('#ffd23f',[['p',...a]]); });
  const peixinho = (cor,v) => arte('peixe'+cor+v,30,20,P => { const s = v>0 ? x => x : x => 29-x; P.parte(cor,[['e',s(17),10,9,6],['p',s(10),10,s(2),4,s(2),16]]); P.bloco(s(21),8,2,2,'#2a1530'); });
  const medusinha = () => arte('agua-viva',28,34,P => { for (let i=0;i<4;i++) P.parte('#c79af0',[['l',7+i*5,16,6+i*5+(i%2 ? 2 : -1),30,1.6]]); P.parte('#e8a8e0',[['e',14,12,11,9]]); P.bloco(9,11,2,3,'#2a1530').bloco(17,11,2,3,'#2a1530'); });
  const rochedo = (n,g) => arte('rochedo'+n+g,48,44,P => { const r = [0,11,15,19][g]; P.parte('#8d8a94',[['p',24-r,40,24-r*.9,40-r*1.1,24-r*.3,40-r*1.8,24+r*.5,40-r*1.7,24+r,40-r*.9,24+r*.9,40]]); for (let i=0;i<g-n;i++) P.parte('#3a3444',[['l',20+i*7,40-r*1.4,24+i*4,40-r*.7,1],['l',24+i*4,40-r*.7,19+i*8,36,1]],1); });
  const tronco = () => arte('tronco',34,34,P => { P.parte('#8a5a34',[['p',5,32,6,12,28,12,29,32]]); P.parte('#d8b483',[['e',17,12,11,4]]); P.parte('#6fb04a',[['e',8,30,6,4]]); });
  const fruta = () => arte('maca',20,20,P => { P.parte('#d8383f',[['e',7.5,11.5,5,5.5],['e',12,11.5,5,5.5]]); P.bloco(10,3,1,4,'#5b3a22'); });
  const caco = (j,x,y,c,n) => { for (let i=0;i<n;i++) j.pos.push({x,y,vx:A(-3,3),vy:A(-4,0),t:0,c}); };
  const pega = (j,x,y) => { j.p(1); caco(j,x,y,'#ffd23f',7); };
  const bate = (j,x,y,f) => { j.p(-1); j.tonto = 24; caco(j,x,y,'#ffffff',6); j.diz(f); };
  // a criatura: humor, tamanho e lado
  const bicho = (j,q,x,y,o = {}) => { const s = o.s||1, v = o.v||1; if (j.tonto>0&&Math.floor(j.tonto/3)%2) return; q.save(); q.translate(Math.round(x),Math.round(y)); q.rotate(o.r||0); q.scale(v*s,s); q.drawImage(j.retrato(j.tonto>0 ? 'triste' : 'feliz',Math.floor(j.t/8)%2),-42,-44); q.restore(); };
  const ceuDeBrincar = q => q.drawImage(liso('ceu',W,H,k => { ['#5ba6de','#6fb3e4','#86c1ea','#9dcfef','#b6ddf4'].forEach((c,i) => { k.fillStyle = c; k.fillRect(0,i*50,W,50); }); }),0,0);
  const faixa = (q,x,y,c,al,on) => { q.fillStyle = c; q.beginPath(); q.moveTo(0,H); for (let i=0;i<=W;i+=10) q.lineTo(i,y+Math.sin((i+x)*on)*al); q.lineTo(W,H); q.fill(); };

  const JOGOS = {
    voo:{nome:'Voo entre nuvens',dica:'Arraste para voar. Pegue as estrelas e desvie das nuvens de raio.',seg:20,
      novo(j) { j.y = j.ay = 120; j.l = []; j.prox = 10; },
      alvo(j,x,y) { j.ay = li(y,40,205); }, tecla(j,k) { j.ay = li(j.ay+(k==='ArrowUp' ? -9 : k==='ArrowDown' ? 9 : 0),40,205); },
      passo(j,k,q) { ceuDeBrincar(q); faixa(q,j.t*1.2,214,'#7fbf8a',7,.03); faixa(q,j.t*2.6,230,'#5fa35c',5,.05); const a = j.y; j.y += (j.ay-j.y)*Math.min(1,.2*k);
        if ((j.prox -= k)<0) { j.n = (j.n||0)+1; const m = j.n%2; j.l.push({m,x:W+30,y:m ? li(j.y+A(-50,50),34,210) : A(34,210),v:A(4.2,5.4)+j.fase*.7,i:j.n%4>1}); j.prox = 12-j.fase*1.5; }
        j.l = j.l.filter(o => { o.x -= o.v*k; const s = o.m ? nuvem(+o.i) : estrelinha(); q.drawImage(s,Math.round(o.x-s.width/2),Math.round(o.y-s.height/2)); if (Math.abs(o.x-72)<(o.m ? 34 : 32)&&Math.abs(o.y-j.y)<(o.m ? 28 : 34)) { if (!o.m) { pega(j,o.x,o.y); return false; } if (!(j.tonto>0)) bate(j,o.x,o.y,'Zap! Nuvem de raio.'); } return o.x>-40; });
        bicho(j,q,72,j.y,{r:li((j.y-a)*.06,-.4,.4)}); }},
    pesca:{nome:'Pescaria',dica:'Arraste para nadar. Pegue os peixes e fuja das águas-vivas.',seg:20,
      novo(j) { j.x = j.ax = 150; j.y = j.ay = 130; j.v = 1; j.l = []; j.prox = 5; },
      alvo(j,x,y) { j.ax = li(x,30,270); j.ay = li(y,40,212); }, tecla(j,k) { if (k==='ArrowLeft') j.ax -= 10; if (k==='ArrowRight') j.ax += 10; if (k==='ArrowUp') j.ay -= 9; if (k==='ArrowDown') j.ay += 9; j.ax = li(j.ax,30,270); j.ay = li(j.ay,40,212); },
      passo(j,k,q) { q.drawImage(liso('mar',W,H,c => { ['#4fb8d0','#3fa3c4','#3390b6','#2a7ca6','#236a94'].forEach((v,i) => { c.fillStyle = v; c.fillRect(0,i*50,W,50); }); c.fillStyle = '#e2cf98'; c.beginPath(); c.moveTo(0,H); for (let i=0;i<=W;i+=10) c.lineTo(i,232+Math.sin(i*.05)*5); c.lineTo(W,H); c.fill(); }),0,0);
        for (let i=0;i<7;i++) { q.strokeStyle = i%2 ? '#3f9a68' : '#57b87c'; q.lineWidth = 5; q.beginPath(); const x = 16+i*45; q.moveTo(x,240); q.quadraticCurveTo(x+Math.sin(j.t*.07+i)*9,214,x+Math.sin(j.t*.07+i)*14,190-i%3*12); q.stroke(); }
        const dx = j.ax-j.x; if (Math.abs(dx)>4) j.v = dx>0 ? 1 : -1; j.imovel = Math.abs(dx)+Math.abs(j.ay-j.y)<3 ? (j.imovel||0)+k : 0; j.x += dx*Math.min(1,.16*k); j.y += (j.ay-j.y)*Math.min(1,.16*k);
        if ((j.prox -= k)<0) { j.n = (j.n||0)+1; const m = j.n%3===0, d = Math.random()<.5 ? 1 : -1; j.l.push(m ? {m,x:A(30,270),y:H+20,vx:0,vy:-A(1.4,2.2)-j.fase*.3} : {x:d>0 ? -20 : W+20,y:A(45,205),vx:d*(A(2,3.6)+j.fase*.5),vy:0,c:['#ff8a4a','#ffd23f','#ff6f91'][j.n%3]}); j.prox = 13; }
        j.l = j.l.filter(o => { o.x += o.vx*k; o.y += o.vy*k+(o.m ? 0 : Math.sin(j.t*.1+o.x*.05)*.6); if (!o.m&&j.imovel>10&&Math.abs(o.x-j.x)<95&&Math.abs(o.y-j.y)<46) o.y += (o.y<j.y ? -4.4 : 4.4)*k;      // quem fica parado espanta os peixes
        const s = o.m ? medusinha() : peixinho(o.c,o.vx); q.drawImage(s,Math.round(o.x-s.width/2),Math.round(o.y-s.height/2)); if (Math.hypot(o.x-j.x,(o.y-j.y)*1.1)<(o.m ? 28 : 34)) { if (!o.m) { pega(j,o.x,o.y); return false; } if (!(j.tonto>0)) bate(j,o.x,o.y,'Ai! Água-viva.'); } return o.x>-40&&o.x<W+40&&o.y>-40; });
        bicho(j,q,j.x,j.y,{v:j.v}); }},
    pedras:{nome:'Quebra-pedras',dica:'Toque nas pedras para quebrar antes que cheguem.',seg:20,
      novo(j) { j.l = []; j.prox = 8; j.soco = 0; j.v = 1; },
      bater(j,o) { if (!o) return; o.n--; j.soco = 8; j.v = o.x>150 ? 1 : -1; o.x += j.v*9; caco(j,o.x,o.y-14,'#b4b0bc',5); if (!o.n) { pega(j,o.x,o.y-14); o.fim = 1; } },
      alvo(j,x,y,tocou) { if (tocou) this.bater(j,j.l.filter(o => Math.hypot(o.x-x,(o.y-18)-y)<34).sort((a,b) => Math.abs(a.x-x)-Math.abs(b.x-x))[0]); },
      tecla(j,k,ja) { if (!ja) return; const d = k==='ArrowLeft' ? -1 : k==='ArrowRight' ? 1 : 0; this.bater(j,j.l.filter(o => !d||(o.x-150)*d>0).sort((a,b) => Math.abs(a.x-150)-Math.abs(b.x-150))[0]); },
      passo(j,k,q) { q.drawImage(liso('pedreira',W,H,c => { c.fillStyle = '#f2c58a'; c.fillRect(0,0,W,H); c.fillStyle = '#f7d8a4'; c.fillRect(0,0,W,70); c.fillStyle = '#c98f5e'; c.beginPath(); c.moveTo(0,190); for (const [x,y] of [[0,110],[40,84],[70,120],[120,92],[170,128],[215,80],[260,112],[300,88],[300,190]]) c.lineTo(x,y); c.fill(); c.fillStyle = '#a8713f'; c.fillRect(0,186,W,62); c.fillStyle = '#b98050'; for (let i=0;i<40;i++) c.fillRect(ruido(i,71)*W,192+ruido(i,72)*52,8,3); }),0,0);
        if ((j.prox -= k)<0) { const d = Math.random()<.5 ? 1 : -1, g = Math.random()<.5 ? 1 : Math.random()<.65 ? 2 : 3; j.l.push({x:d>0 ? -26 : W+26,y:A(212,238),d,n:g,g,v:(A(1.7,2.4)+j.fase*.35)*(g>1 ? .72 : 1)}); j.prox = 24-j.fase*3; }
        j.soco -= k; bicho(j,q,150+(j.soco>0 ? j.v*12 : 0),196,{v:j.v,r:j.soco>0 ? j.v*.16 : 0});
        j.l = j.l.filter(o => { if (o.fim) return false; o.x += o.d*o.v*k; const s = rochedo(o.n,o.g), b = Math.abs(Math.sin(o.x*.09))*5; q.drawImage(s,Math.round(o.x-24),Math.round(o.y-41-b)); if (Math.abs(o.x-150)<30) { bate(j,o.x,o.y-10,'Essa passou!'); return false; } return true; }); }},
    corrida:{nome:'Corrida de obstáculos',dica:'Toque para pular os troncos. Toque de novo no ar para pular mais alto.',seg:20,
      novo(j) { j.y = 0; j.vy = 0; j.pulos = 0; j.l = []; j.prox = 20; },
      pular(j) { if (j.pulos<2) { j.vy = j.pulos ? 9 : 11; j.pulos++; } },
      alvo(j,x,y,tocou) { if (tocou) this.pular(j); }, tecla(j,k,ja) { if (ja&&k!=='ArrowDown') this.pular(j); },
      passo(j,k,q) { ceuDeBrincar(q); faixa(q,j.t*.8,140,'#8fc29a',14,.025); faixa(q,j.t*1.6,168,'#6fae78',9,.04); q.fillStyle = '#6db557'; q.fillRect(0,196,W,52); q.fillStyle = '#d9bd84'; q.fillRect(0,206,W,22); q.fillStyle = '#c4a468'; const v = 5+j.fase*.8; for (let i=0;i<9;i++) q.fillRect(((i*38-j.t*v)%342+342)%342-20,212+i%3*5,10,2);
        j.vy -= .95*k; j.y += j.vy*k; if (j.y<=0) { j.y = 0; j.vy = 0; j.pulos = 0; }
        if ((j.prox -= k)<0) { j.l.push({m:1,x:W+20}); if (Math.random()<.6) j.l.push({x:W+20+A(-6,60),y:A(80,120)}); j.prox = A(27,40)-j.fase*3; }
        j.l = j.l.filter(o => { o.x -= v*k; if (o.m) { q.drawImage(tronco(),Math.round(o.x-17),192); if (Math.abs(o.x-72)<20&&j.y<20&&!o.b) { o.b = 1; if (!(j.tonto>0)) bate(j,o.x,196,'Tropeçou!'); } if (o.x<42&&!o.b) { o.b = 1; pega(j,72,190-j.y); } } else { q.drawImage(fruta(),Math.round(o.x-10),Math.round(o.y-10)); if (Math.abs(o.x-72)<30&&Math.abs(o.y-(184-j.y))<36) { pega(j,o.x,o.y); return false; } } return o.x>-30; });
        bicho(j,q,72,186-j.y-(j.y ? 0 : Math.abs(Math.sin(j.t*.35))*5),{r:j.y ? li(-j.vy*.025,-.25,.25) : 0}); }},
    canto:{nome:'Magia das runas',dica:'Olhe a ordem em que as runas acendem e repita.',seg:28,
      novo(j) { j.y0 = 26; j.seq = []; j.cresce = 2; this.nova(j); },
      nova(j) { while (j.seq.length<j.cresce) { const n = Math.floor(Math.random()*4); if (n!==j.seq.at(-1)||Math.random()<.2) j.seq.push(n); } j.i = 0; j.mostra = -14; j.acesa = -1; j.luz = 0; },
      tocar(j,n) { if (j.mostra!==null||j.espera>0) return; j.acesa = n; j.luz = 8; const [x,y] = this.lugar[n]; if (n===j.seq[j.i]) { pega(j,x,y); if (++j.i===j.seq.length) { j.cresce = Math.min(6,j.cresce+1); j.seq = []; j.espera = 14; j.diz('Isso! Agora uma mais longa.'); } } else { bate(j,x,y,'Quase! Olhe de novo.'); j.seq = []; j.espera = 20; } },
      lugar:[[52,86],[248,86],[52,186],[248,186]], cor:['#ff6f91','#7fc8ff','#ffd23f','#7fcf7a'],
      alvo(j,x,y,tocou) { if (tocou) { const n = this.lugar.findIndex(([a,b]) => Math.hypot(a-x,b-y)<44); if (n>=0) this.tocar(j,n); } },
      tecla(j,k,ja) { const n = {ArrowUp:0,ArrowRight:1,ArrowLeft:2,ArrowDown:3}[k]??-1; if (ja&&n>=0) this.tocar(j,n); },
      passo(j,k,q) { q.drawImage(liso('magia',W,H,c => { ['#2a2350','#33295f','#3d306c','#4a3a7a'].forEach((v,i) => { c.fillStyle = v; c.fillRect(0,i*62,W,62); }); c.fillStyle = '#fff6d8'; for (let i=0;i<46;i++) c.fillRect(ruido(i,81)*W,ruido(i,82)*150,i%5 ? 2 : 3,i%5 ? 2 : 3); c.fillStyle = '#2f5a4a'; c.beginPath(); c.ellipse(150,240,170,44,0,0,7); c.fill(); }),0,0);
        if (j.espera>0) { if ((j.espera -= k)<=0) this.nova(j); } else if (j.mostra!==null) { j.mostra += k; const p = 15, n = Math.floor(j.mostra/p); if (j.mostra>=0&&n<j.seq.length) { j.acesa = j.seq[n]; j.luz = j.mostra%p<10 ? 2 : 0; } else if (n>=j.seq.length) { j.mostra = null; j.luz = 0; } }
        j.luz -= k; this.lugar.forEach(([x,y],i) => { const on = j.luz>0&&j.acesa===i; q.fillStyle = '#1c1738'; q.beginPath(); q.arc(x,y,35,0,7); q.fill(); q.fillStyle = on ? '#ffffff' : this.cor[i]; q.globalAlpha = on ? 1 : j.mostra===null&&!(j.espera>0) ? .85 : .42; q.beginPath(); q.arc(x,y,on ? 33 : 29,0,7); q.fill(); q.globalAlpha = 1; q.strokeStyle = on ? this.cor[i] : '#2a1530'; q.lineWidth = 5; q.beginPath();
          if (i===0) { q.moveTo(x-10,y+12); q.lineTo(x,y-13); q.lineTo(x+10,y+12); } else if (i===1) { q.moveTo(x-12,y-6); q.quadraticCurveTo(x-6,y-14,x,y-6); q.quadraticCurveTo(x+6,y+2,x+12,y-6); q.moveTo(x-12,y+8); q.quadraticCurveTo(x-6,y,x,y+8); q.quadraticCurveTo(x+6,y+16,x+12,y+8); } else if (i===2) { q.arc(x,y,10,0,6.3); q.moveTo(x,y-17); q.lineTo(x,y+17); } else { q.moveTo(x,y+14); q.lineTo(x,y-13); q.moveTo(x-11,y-3); q.lineTo(x,y+5); q.lineTo(x+11,y-3); } q.stroke(); });
        bicho(j,q,150,176+Math.sin(j.t*.2)*2); q.fillStyle = '#fff6d8'; q.font = '800 14px Nunito,sans-serif'; q.textAlign = 'center'; q.fillText(j.mostra!==null||j.espera>0 ? 'Olhe…' : 'Sua vez!',150,150-j.y0); }}
  };
  // o: {tipo, sp, fase, enc, agora, retrato(humor,quadro), diz(texto)}
  function comecar(o) { const g = JOGOS[o.tipo], j = {...o, g, t:0, pontos:0, tonto:0, pos:[], fim:o.agora+g.seg*1000}; j.p = n => { j.pontos = Math.max(0,j.pontos+n); }; g.novo(j); return j; }
  function rodar(j,q,agora) { const k = Math.min(3,j.antes ? (agora-j.antes)/33 : 1); j.antes = agora; j.t += k; j.tonto -= k; if (j.segura) j.g.tecla(j,j.segura,false); j.g.passo(j,k,q);
    j.pos = j.pos.filter(p => { p.t += k; p.x += p.vx*k; p.y += p.vy*k; p.vy += .35*k; q.fillStyle = p.c; q.fillRect(Math.round(p.x),Math.round(p.y),4,4); return p.t<16; });
    q.fillStyle = '#2a1530'; q.fillRect(8,8,W-16,10); q.fillStyle = '#ffd23f'; q.fillRect(10,10,Math.max(0,(W-20)*(j.fim-agora)/(j.g.seg*1000)),6); return agora<j.fim; }
  return {W,H,JOGOS,tipo,comecar,rodar,DE};
})();
