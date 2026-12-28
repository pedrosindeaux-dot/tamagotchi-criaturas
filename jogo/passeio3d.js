// O que dá para fazer na floresta 3D: cenas das duplas, objetos dos pedidos, criatura perdida, show e enfeites.
// c = o que fazenda3d.js empresta (cena, câmera, caminhos, criaturas). As regras e o salvamento ficam em regras.js e app.js.
const Passeio3D = (() => {
  let c, T, grupo = null, itens = [], enf = [], cena = null, prox = 15, vistas = {}, liga = false, sinais = [], show = null, fantasma = null, ouvinte = {}, base = null;
  const sorte = (a,b) => a+Math.random()*(b-a), PI = Math.PI, de = i => c.bichos.find(b => b.i===i);

  /* ---------- objetos e enfeites ---------- */
  const COISA = {
    novelo:m => m.bola(.42,'#e8485f',[0,.42,0]).aro(.42,.05,'#ff8a9a',[0,.42,0],[.4,0,0]).aro(.42,.05,'#c23d4f',[0,.42,0],[1.4,.6,0]).tubo('#e8485f',[[.3,.06,.2,.05],[.8,.06,.4,.05],[1,.06,0,.05]],5),
    ovelha:m => { m.gema(.45,'#ffffff',[0,.62,0],[1,.9,1.25]).bola(.22,'#4a4048',[0,.72,.58]).bola(.05,'#fff',[-.09,.8,.76]).bola(.05,'#fff',[.09,.8,.76]); for (const [x,z] of [[-.2,.3],[.2,.3],[-.2,-.3],[.2,-.3]]) m.cil(.06,.06,.35,'#4a4048',[x,.17,z],undefined,5); },
    espelho:m => m.aro(.38,.08,'#e8b53f',[0,.95,0]).cil(.36,.36,.05,'#d6f2fa',[0,.95,0],[PI/2,0,0],16).cil(.06,.08,.6,'#e8b53f',[0,.3,0]),
    pedra:m => m.gema(.42,'#a5a2ad',[0,.35,0],[1.15,.8,1],undefined,0).gema(.2,'#6fae5a',[.05,.62,0],[1.4,.4,1.2],undefined,0),
    tambor:m => m.cil(.42,.42,.6,'#b0432f',[0,.4,0],undefined,12).cil(.45,.45,.08,'#f1e4c8',[0,.72,0],undefined,12).cil(.45,.45,.08,'#f1e4c8',[0,.1,0],undefined,12).cil(.04,.04,.8,'#8a5a34',[.2,.85,.1],[0,0,1.1],5),
    osso:m => { m.cil(.1,.1,.8,'#fff8e8',[0,.4,0],[0,0,.9]); for (const s of [-1,1]) m.bola(.15,'#fff8e8',[s*.3,.4-s*.26,.08]).bola(.15,'#fff8e8',[s*.36,.4-s*.16,-.08]); },
    oculos:m => { for (const s of [-1,1]) m.cil(.26,.26,.08,'#1f1a2a',[s*.3,.5,0],[PI/2,0,0],10).cx(.05,.05,.5,'#e0355a',[s*.55,.55,-.25]); m.cx(.2,.06,.08,'#e0355a',[0,.55,0]); },
    pena:m => m.bola(.18,'#ffffff',[0,.6,0],[1,3,.3],[0,0,.4]).cil(.03,.02,.5,'#e8b53f',[.2,.12,0],[0,0,.4],4),
    camisa:m => m.cx(.6,.75,.16,'#d0523f',[0,.55,0]).cx(.9,.24,.15,'#d0523f',[0,.8,0]).cx(.08,.7,.18,'#f1e4c8',[0,.55,0]).cx(.6,.08,.18,'#7a2a22',[0,.4,0]),
    pergaminho:m => m.cx(.55,.7,.05,'#f4e2b8',[0,.6,0]).cil(.08,.08,.75,'#c98a4a',[0,.95,0],[0,0,PI/2]).cil(.08,.08,.75,'#c98a4a',[0,.24,0],[0,0,PI/2]).cx(.35,.04,.07,'#7a4a34',[0,.7,0]).cx(.35,.04,.07,'#7a4a34',[0,.55,0]),
    flecha:m => m.cil(.035,.035,1.2,'#a8713f',[0,.6,0],[0,0,.25],5).cone(.1,.25,'#d8412f',[-.17,1.25,0],[0,0,.25],4).cx(.2,.25,.03,'#ffffff',[-.13,1.05,0],[0,0,.25]),
    concha:m => { for (let i=0;i<7;i++) m.tubo(i%2 ? '#ffd0c4' : '#ff9a8a',[[0,.1,0,.07],[(i-3)*.14,.8-Math.abs(i-3)*.07,0,.11]],5); m.bola(.13,'#fff',[0,.25,.15]); },
    moeda:m => m.cil(.34,.34,.1,'#ffd23f',[0,.42,0],[PI/2,0,0],12).cil(.22,.22,.13,'#f2a93b',[0,.42,0],[PI/2,0,0],10),
    brasa:m => m.gema(.3,'#ff7a2e',[0,.35,0],undefined,undefined,0).gema(.18,'#ffd257',[.12,.55,.06],undefined,undefined,0),
    flor:m => { m.cil(.04,.05,.7,'#5f9a3e',[0,.35,0],undefined,5).bola(.16,'#ffe27a',[0,.78,0]); for (let i=0;i<6;i++) m.bola(.16,'#ff7aa8',[Math.cos(i*1.047)*.24,.76,Math.sin(i*1.047)*.24],[1,.5,1]); },
    joia:m => m.add(new T.OctahedronGeometry(.42),'#ff4f8a',[0,.55,0],undefined,[.85,1.15,.85],.2).cil(.3,.2,.08,'#ffd23f',[0,.55,0]),
    cristal:m => m.add(new T.OctahedronGeometry(.36),'#a8e4ff',[0,.55,0],undefined,[.6,1.5,.6],.2).add(new T.OctahedronGeometry(.22),'#d6f4ff',[.24,.32,.05],[0,0,-.4],[.6,1.4,.6],.2),
    ferradura:m => m.aro(.36,.1,'#ffd23f',[0,.62,0],[0,0,-.45],4.05),
    sino:m => m.cone(.42,.7,'#e8b53f',[0,.6,0],undefined,12).cil(.46,.46,.1,'#d99c2a',[0,.24,0],undefined,12).bola(.12,'#8a5a22',[0,.14,0]).aro(.1,.04,'#d99c2a',[0,1,0]),
    perola:m => m.bola(.3,'#ffffff',[0,.32,0]).bola(.1,'#ffd8ec',[-.1,.44,.2]),
    nota:m => m.bola(.22,'#ffd23f',[-.12,.2,0],[1.2,.85,.7]).cx(.08,.9,.08,'#ffd23f',[.1,.6,0]).cx(.4,.18,.08,'#ffd23f',[.26,.98,0],[0,0,-.35])};
  const FLORES = ['#ff7aa8','#ffffff','#ffd23f','#b79af0','#ff9a6a'];
  const ENFEITE = {      // m = peça comum, l = peça que brilha
    flores:m => { for (let i=0;i<8;i++) m.gema(.24,'#b08a5e',[Math.cos(i*.785)*1.1,.1,Math.sin(i*.785)*1.1],[1,.8,1],undefined,0); m.cil(1,1,.16,'#7a5638',[0,.08,0],undefined,10); for (let i=0;i<13;i++) { const a = i*2.4, r = .26*Math.sqrt(i), x = Math.cos(a)*r, z = Math.sin(a)*r, h = .5+i%3*.12; m.cil(.03,.04,h,'#5f9a3e',[x,h/2+.1,z],undefined,4).bola(.19,FLORES[i%5],[x,h+.16,z],[1,.65,1],undefined,7,5).bola(.08,'#ffe27a',[x,h+.27,z],undefined,undefined,5,4); } },
    cogumelos:m => { for (const [x,z,h,r,k] of [[0,0,1.1,.62,'#d1493f'],[.75,.3,.6,.4,'#e29a3a'],[-.6,.45,.7,.42,'#d1493f'],[-.1,-.7,.5,.34,'#b06ad0']]) { m.cil(.13,.18,h,'#f1e4c8',[x,h/2,z]).add(new T.SphereGeometry(r,10,6,0,7,0,1.6),k,[x,h-.05,z],undefined,[1,.8,1]); for (let i=0;i<5;i++) m.bola(.07,'#fff',[x+Math.cos(i*1.25)*r*.65,h+r*.52,z+Math.sin(i*1.25)*r*.65],undefined,undefined,5,4); } },
    lanterna:(m,l) => { m.cil(.09,.13,2,'#5a4a5a',[0,1,0]).cil(.3,.34,.16,'#5a4a5a',[0,.08,0]).cx(.62,.1,.62,'#5a4a5a',[0,2,0]).cone(.5,.4,'#d1493f',[0,2.8,0],undefined,4); l.cx(.42,.55,.42,'#ffe08a',[0,2.32,0]); },
    banco:m => { for (const y of [0,1]) m.cx(2,.1,.24,'#b98050',[0,.62,-.14+y*.28]).cx(2,.18,.08,'#a8713f',[0,.95+y*.26,-.36],[-.15,0,0]); for (const s of [-1,1]) m.cx(.12,.62,.55,'#5a4a5a',[s*.8,.31,0]).cx(.12,.8,.1,'#5a4a5a',[s*.8,.98,-.4],[-.15,0,0]); },
    cerejeira:m => { m.tubo('#6b4434',[[0,0,0,.28],[.15,1.2,0,.2],[-.2,2.1,.1,.14]],7).tubo('#6b4434',[[.12,1.2,0,.14],[.85,2,.1,.07]],6); for (const [x,y,z,r] of [[-.3,2.8,0,.95],[.85,2.45,.2,.7],[-1,2.4,.3,.62],[.1,3.3,-.2,.65]]) m.gema(r,x>0 ? '#ffb8d0' : '#ffa3c2',[x,y,z],[1,.82,1]); for (let i=0;i<9;i++) m.bola(.09,'#ffc8dc',[Math.cos(i*2.4)*(.6+i*.12),.03,Math.sin(i*2.4)*(.6+i*.12)],[1,.3,1],undefined,5,4); },
    bandeiras:m => { for (const s of [-1,1]) m.cil(.08,.1,2.6,'#a8713f',[s*1.8,1.3,0]).bola(.15,'#ffd23f',[s*1.8,2.68,0]); for (let i=0;i<7;i++) { const t = (i+.5)/7*2-1, y = 2.45-(1-t*t)*.5; m.cone(.22,.45,['#ff6f91','#ffd23f','#7fc8ff','#7fcf7a'][i%4],[t*1.75,y-.24,0],[PI,0,0],3).cil(.02,.02,.54,'#fff',[t*1.75,y,0],[0,0,PI/2-t*.55],4); } },
    balanco:m => { for (const s of [-1,1]) for (const z of [-1,1]) m.cil(.08,.1,2.7,'#8a5a34',[s*1.2,1.28,z*.42],[-z*.3,0,0]); m.cil(.09,.09,2.7,'#8a5a34',[0,2.55,0],[0,0,PI/2]); for (const s of [-1,1]) m.cil(.03,.03,1.9,'#f1e4c8',[s*.45,1.6,0],undefined,4); m.cx(1.1,.1,.42,'#d1493f',[0,.66,0]); for (let i=0;i<6;i++) m.bola(.13,FLORES[i%5],[-1.1+i*.44,2.68,.06],[1,.7,1],undefined,6,4); },
    fogueira:(m,l) => { for (let i=0;i<9;i++) m.gema(.26,'#8d8a94',[Math.cos(i*.7)*.85,.12,Math.sin(i*.7)*.85],undefined,undefined,0); for (let i=0;i<4;i++) m.cil(.1,.1,1,'#6b4a34',[0,.25,0],[1.15,i*.785,0],6); l.cone(.4,1.2,'#ff7a2e',[0,.8,0],undefined,6).cone(.24,.8,'#ffd257',[.06,.7,.12],undefined,6); for (const s of [-1,1]) m.cil(.24,.24,1.3,'#8a5a34',[s*1.45,.24,.1],[PI/2,0,s*.3],8); },
    arco:m => { for (let i=0;i<=14;i++) { const a = i/14*PI, x = Math.cos(a)*1.25, y = 1.5+Math.sin(a)*1.25; m.gema(.27,i%2 ? '#5f9a48' : '#74ad55',[x,y,0],undefined,[i,0,0],0).bola(.17,FLORES[i%5],[x*1.04,y+.05,.24],[1,1,.6],undefined,7,5); } for (const s of [-1,1]) for (let i=0;i<5;i++) m.gema(.26,i%2 ? '#5f9a48' : '#74ad55',[s*1.25,.15+i*.32,0],undefined,[i,1,0],0).bola(.13,FLORES[(i+2)%5],[s*1.25,.2+i*.32,.24],undefined,undefined,6,4); },
    poco:m => { m.cil(.85,.9,.8,'#a5a2ad',[0,.4,0],undefined,12).cil(.66,.66,.05,'#2f6f8f',[0,.81,0],undefined,12).aro(.76,.13,'#bdbac6',[0,.82,0],[PI/2,0,0]); for (const s of [-1,1]) m.cil(.08,.08,1.7,'#8a5a34',[s*.76,1.5,0]); m.cil(.07,.07,1.6,'#a8713f',[0,1.9,0],[0,0,PI/2]).cone(1.35,.8,'#c2523a',[0,2.7,0],[0,PI/4,0],4).cil(.02,.02,.6,'#f1e4c8',[0,1.6,0],undefined,4).cil(.18,.14,.3,'#8a5a34',[0,1.25,0]); },
    fonte:m => { m.cil(1.5,1.6,.5,'#d8d2de',[0,.25,0],undefined,14).cil(1.32,1.32,.05,'#7fd0ea',[0,.5,0],undefined,14).cil(.22,.3,1.2,'#c9c2cf',[0,1,0]).cil(.8,.35,.3,'#d8d2de',[0,1.6,0],undefined,12).cil(.68,.68,.05,'#7fd0ea',[0,1.76,0],undefined,12).cil(.1,.14,.5,'#c9c2cf',[0,2,0]).bola(.2,'#bfeaf7',[0,2.35,0]); for (let i=0;i<8;i++) m.tubo('#bfeaf7',[[Math.cos(i*.785)*.72,1.72,Math.sin(i*.785)*.72,.06],[Math.cos(i*.785)*1,1.35,Math.sin(i*.785)*1,.06],[Math.cos(i*.785)*1.1,.5,Math.sin(i*.785)*1.1,.04]],4); },
    estatua:(m,l) => { m.cx(1.7,.35,1.7,'#c9c2cf',[0,.17,0]).cx(1.3,.7,1.3,'#d8d2de',[0,.7,0]).cx(1.5,.15,1.5,'#c9c2cf',[0,1.1,0]).cx(.7,.35,.05,'#e8b53f',[0,.7,.68]).tubo('#f2c33a',[[0,1.15,0,.4],[0,2,0,.34],[.1,2.6,.1,.2]],8).bola(.34,'#f2c33a',[.18,2.85,.2],[1,.9,1.15]).cone(.13,.35,'#d99c2a',[.24,2.8,.62],[PI/2,0,0],5); for (const s of [-1,1]) m.cone(.4,1.7,'#e8b53f',[s*.72,2.35,-.15],[0,0,-s*.75],4); l.add(new T.OctahedronGeometry(.2),'#fff6c8',[.1,3.4,.1]); }};
  const molde = {}, montarPeca = (id,F,esc = 1) => { const g = molde[id] ??= (() => { const m = new Modelos.Mol(), l = new Modelos.Mol(); F[id](m,l); return [m.geo(),l.p.length ? l.geo() : null]; })(), o = new T.Group(); g.forEach((x,i) => { if (!x) return; const q = new T.Mesh(x,i ? c.matL : c.matS); q.castShadow = q.receiveShadow = true; o.add(q); }); o.scale.setScalar(esc); return o; };
  const fotos = {};
  function retrato(id) {                           // desenha o enfeite sozinho, para a vitrine do jardim
    if (fotos[id]) return fotos[id]; const n = 160, s = new T.Scene(), cam = new T.PerspectiveCamera(30,1,.1,50), g = montarPeca(id,ENFEITE), d = new T.DirectionalLight('#fff',.65), cx = new T.Box3().setFromObject(g), m = cx.getCenter(new T.Vector3()), r = cx.getSize(new T.Vector3()).length()*1.95; d.position.set(4,8,6); g.traverse(o => o.castShadow = false); s.add(g,d,new T.HemisphereLight('#fff','#b8b0c8',.7)); cam.position.set(m.x+r*.35,m.y+r*.35,m.z+r*.87); cam.lookAt(m);
    const alvo = new T.WebGLRenderTarget(n,n), px = new Uint8Array(n*n*4), R = c.R, cor = new T.Color(), al = R.getClearAlpha(); R.getClearColor(cor); R.setClearColor('#fff',0); R.setRenderTarget(alvo); R.clear(); R.render(s,cam); R.readRenderTargetPixels(alvo,0,0,n,n,px); R.setRenderTarget(null); R.setClearColor(cor,al); alvo.dispose();
    const v = document.createElement('canvas'); v.width = v.height = n; const k = v.getContext('2d'), im = k.createImageData(n,n); for (let y=0;y<n;y++) im.data.set(px.subarray((n-1-y)*n*4,(n-y)*n*4),y*n*4); k.putImageData(im,0,0); return fotos[id] = v; }

  /* ---------- sinais que flutuam ---------- */
  const tex = {}, selo = id => tex[id] ??= (() => { const v = document.createElement('canvas'); v.width = v.height = 128; const k = v.getContext('2d'); k.lineWidth = 9; k.lineJoin = 'round'; k.strokeStyle = '#2a1530'; k.fillStyle = id==='pedido' ? '#ffd23f' : '#ff7aa8'; k.beginPath(); k.arc(64,54,42,.62*PI,2.38*PI); k.lineTo(64,118); k.closePath(); k.fill(); k.stroke(); k.fillStyle = id==='pedido' ? '#2a1530' : '#fff';
    if (id==='pedido') { k.beginPath(); k.roundRect(56,24,16,38,7); k.fill(); k.beginPath(); k.arc(64,76,9,0,7); k.fill(); } else { k.beginPath(); k.roundRect(36,38,56,38,7); k.fill(); k.fillRect(52,30,24,12); k.fillStyle = '#2a1530'; k.beginPath(); k.arc(64,57,13,0,7); k.fill(); k.fillStyle = '#bfeaf7'; k.beginPath(); k.arc(64,57,7,0,7); k.fill(); } return new T.CanvasTexture(v); })();
  const plaquinha = id => { const s = new T.Sprite(new T.SpriteMaterial({map:selo(id),transparent:true,depthTest:false,depthWrite:false,fog:false})); s.renderOrder = 20; s.visible = false; c.cena.add(s); return s; };
  let placas = null;
  const poeSelo = (s,b,extra = 0) => { const d = c.cam.position.distanceTo(b.g.position), e = Math.max(1.1,Math.min(6,d*.06)); s.visible = true; s.position.set(b.g.position.x,b.g.position.y+(b.deita>.5 ? 1.6 : b.alt*b.esc)+e*.62+extra+Math.sin(c.tempo*3)*.12,b.g.position.z); s.scale.set(e,e,1); };

  /* ---------- montar ---------- */
  function ligar(ctx) { c = ctx; T = ctx.T; }
  function montar(dono) { parar(); limpar(); cena = null; fantasma = null; grupo = new T.Group(); c.mundo.add(grupo); base = c.N.G.map(g => g.slice()); prox = c.tempo+sorte(12,20); enfeitar(dono.enfeites||[]); }
  function enfeitar(l) { if (!grupo) return; for (const e of enf) grupo.remove(e.g); c.N.G.forEach((g,i) => g.set(base[i]));
    enf = l.map((e,k) => { let {x,z} = e; if (!cabe(x,z,-1)) { const v = c.vaga(x,z,{},1); if (v>=0) [x,z] = c.lugarDe(v); } const g = montarPeca(e.t,ENFEITE); g.position.set(x,c.altura(x,z),z); g.rotation.y = e.r*PI/4; grupo.add(g); return {g,x,z,k,t:e.t}; });      // se um habitat novo nasceu em cima, vai para o lugar livre mais perto
    for (const e of enf) { const i = c.celula(e.x,e.z), w = c.N.w; c.N.G[0][i] = 1; for (const G of c.N.G.slice(1)) for (const d of [0,1,-1,w,-w]) G[i+d] = 1; } }
  const cabe = (x,z,fora) => { if (!base) return false; const i = c.celula(x,z); return !base[0][i]&&!c.N.A[i]&&Math.hypot(x-c.F.cx,z-c.F.cz)<c.F.raio+9&&!enf.some(e => e.k!==fora&&Math.hypot(e.x-x,e.z-z)<2.4)&&!c.bichos.some(b => Math.hypot(b.lar[0]-x,b.lar[1]-z)<2.6); };

  /* ---------- objetos dos pedidos ---------- */
  function limpar() { for (const o of itens) { grupo?.remove(o.g); grupo?.remove(o.raio); } itens = []; }
  function parar() { limpar(); if (show) { const b = de(show.i); if (b) b.emShow = 0; show = null; } }
  function por(id,x,z,y = 0,mostra = 20) { const g = montarPeca(id,COISA,id==='ovelha' ? 1.25 : 1.6), raio = new T.Mesh(new T.CylinderGeometry(.28,.5,26,8,1,true),new T.MeshBasicMaterial({color:'#fff3b0',transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,fog:false})); const h = c.altura(x,z); g.position.set(x,h+y,z); raio.position.set(x,h+13,z); grupo.add(g,raio); itens.push({id,g,raio,x,z,y:h+y,t:0,mostra}); }
  // um lugar livre longe da casa da criatura; devolve também o habitat vizinho, para a pista
  function esconder(i) { const b = de(i), l = c.casas.filter(k => k!==b?.casa); for (let k=0;k<60;k++) { const h = l.length ? l[Math.floor(Math.random()*l.length)] : c.casas[0], a = sorte(0,6.283), r = h.R*(l.length ? sorte(.75,1.2) : sorte(1.3,1.7)), x = h.x+Math.cos(a)*r, z = h.z+Math.sin(a)*r; if (c.livre(c.celula(x,z),{},1)&&!enf.some(e => Math.hypot(e.x-x,e.z-z)<2)) return {x:Math.round(x*10)/10,z:Math.round(z*10)/10,perto:h.id}; } return {x:c.F.cx,z:c.F.cz,perto:c.casas[0].id}; }
  function espalhar(id,i,n) { limpar(); const h = de(i).casa, a0 = sorte(0,6.283); for (let k=0;k<n;k++) { let p = null; for (let q=0;q<30&&!p;q++) { const a = a0+k/n*6.283+sorte(-.4,.4), r = h.R*sorte(.85,1.35), x = h.x+Math.cos(a)*r, z = h.z+Math.sin(a)*r; if (c.livre(c.celula(x,z),{},1)) p = [x,z]; } p ??= [h.x+Math.cos(a0+k)*h.R*1.1,h.z+Math.sin(a0+k)*h.R*1.1]; por(id,...p,0,14); } }
  const soUm = (id,x,z) => { limpar(); por(id,x,z); };
  function apresentar(i,n) { limpar(); const b = de(i); if (!b) return; if (b.emCena) encerrar(); if (b.rota) { b.rota = null; b.voando = 0; } b.com = null; b.emShow = 1; b.t = -.1; b.estado = 'solto'; show = {i,falta:n,ang:sorte(0,6)}; novaNota(b); }
  function novaNota(b) { limpar(); show.ang += sorte(1.2,2.4); const r = 2.2*b.esc+.6, x = b.x+Math.cos(show.ang)*r, z = b.z+Math.abs(Math.sin(show.ang))*r; por('nota',x,z,sorte(.8,b.alt*b.esc*.8),99); show.t = c.tempo+5; }
  function perder(i,x,z) { const b = de(i); if (!b||b.perdido) return; if (b.emCena) encerrar(); const v = c.vaga(x,z,b,1); if (v>=0) [x,z] = c.lugarDe(v); Object.assign(b,{perdido:1,x,z,rota:null,voando:0,ar:0,y:null,deita:0,estado:'solto',com:null,ato:null,t:1}); c.pose(b); }
  function achar(i) { const b = de(i); if (!b) return; b.perdido = 0; b.ato = 'pular'; b.dur = b.t = 2.4; b.estado = 'solto'; if (c.calmo) { [b.x,b.z] = b.lar; b.y = null; c.pose(b); } }
  function comemorar(i) { const b = de(i); if (!b) return; b.emShow = 0; if (!b.emCena&&!b.rota) { b.ato = 'pular'; b.dur = b.t = 2.6; b.estado = 'solto'; } b.oi = .9; for (let k=0;k<3;k++) c.soltar(k%2 ? 'ouro' : 'amor',b.x,b.g.position.y+b.alt*b.esc,b.z,7,0,1.6,0); }

  /* ---------- cenas das duplas ---------- */
  const solto = b => !b.emCena&&!b.perdido&&!b.emShow&&b.estado!=='dorme'&&b.estado!=='volta'&&!b.voando;
  const dupla = (x,y) => DUPLAS.find(d => d.a===x.c.sp&&d.b===y.c.sp||d.a===y.c.sp&&d.b===x.c.sp);
  // uma vai até a outra e as duas representam a cena, passo a passo, até duas vezes
  function comecar(d,a,b,pedida) { if (cena) encerrar(); if (a.c.sp!==d.a) [a,b] = [b,a]; for (const u of [a,b]) { u.emCena = 1; u.ato = u.visita = null; u.perdido = 0; u.soneca = 0; if (u.estado==='dorme'||u.estado==='volta') { u.rota = null; u.estado = 'solto'; } }
    cena = {d,a,b,fase:'indo',i:0,volta:0,ate:c.tempo+60,pedida,vista:!!vistas[d.id]}; const e = 2.2+(a.grande ? .9 : 0)+(b.grande ? .9 : 0);
    if (b.rota) { b.rota = null; b.voando = 0; } b.t = 9; const g = Math.atan2(a.x-b.x,a.z-b.z);
    if (c.calmo) { const v = c.vaga(b.x+Math.sin(g)*e,b.z+Math.cos(g)*e,a,1); if (v>=0) [a.x,a.z] = c.lugarDe(v); a.y = b.y = null; a.ry = Math.atan2(b.x-a.x,b.z-a.z); b.ry = a.ry+PI; for (const u of [a,b]) { u.deita = 0; c.pose(u); } cena.ate = c.tempo+30; atuar(); return true; }
    if (Math.hypot(a.x-b.x,a.z-b.z)>e+1.5) { a.rota = null; a.voando = 0; if (!c.partir(a,b.x+Math.sin(g)*e,b.z+Math.cos(g)*e,'solto')) { if (!pedida) { encerrar(); return false; } const v = c.vaga(b.x+Math.sin(g)*e,b.z+Math.cos(g)*e,a,1); if (v>=0) [a.x,a.z] = c.lugarDe(v); } else { let s = 0, u = [a.x,a.z]; for (const w of a.rota) { s += Math.hypot(w[0]-u[0],w[1]-u[1]); u = w; } cena.corre = a.corre = Math.max(1.2,Math.min(5,s/a.v0/(pedida ? 7 : 13))); } } else if (a.rota) { a.rota = null; a.voando = 0; }
    return true; }
  function atuar() { cena.fase = 'ato'; cena.i = -1; cena.t = 0; for (const u of [cena.a,cena.b]) u.com = u===cena.a ? cena.b : cena.a; ouvinte.cena?.(cena.d,cena.pedida,cena.vista); }
  function encerrar() { if (!cena) return; const {a,b} = cena; cena = null; prox = c.tempo+sorte(35,65); for (const u of [a,b]) { u.emCena = 0; u.com = null; u.t = Math.min(u.t,1.2); } ouvinte.fimDaCena?.(); }
  function rodarCena(dt) { const {a,b,d} = cena; if (c.festa||c.tempo>cena.ate||!cena.pedida&&c.noite()) return encerrar(); if (c.calmo) return;
    if (cena.fase==='indo') { b.t = Math.max(b.t,1); if (a.rota&&cena.corre) a.corre = cena.corre;
      if (a.rota&&c.tempo>cena.ate-38) { if (!cena.pedida) return encerrar(); const v = c.vaga(b.x+2.6,b.z+1.2,a,1); c.soltar('arco',a.x,a.g.position.y+1.5,a.z,12,0,2,0); a.rota = null; a.voando = 0; if (v>=0) [a.x,a.z] = c.lugarDe(v); c.soltar('arco',a.x,a.g.position.y+1.5,a.z,12,0,2,0); }      // ficou presa no caminho: chega num passe de mágica
      if (!a.rota) atuar(); return; }
    if (cena.correndo) { if (a.rota||b.rota) return; cena.correndo = 0; cena.t = 0; }
    if ((cena.t -= dt)>0) return; if (++cena.i>=d.passos.length) { if (cena.volta||cena.vista) return encerrar(); cena.volta = 1; cena.i = 0; cena.ate = c.tempo+30; }
    const p = d.passos[cena.i]; if (p==='corre') { const f = c.passeio(a); if (f&&Math.hypot(f[0]-a.x,f[1]-a.z)<34&&c.partir(a,f[0],f[1],'solto')) { a.corre = 1.9; if (c.partir(b,f[0]+2.4,f[1]+1.8,'solto')) b.corre = 1.8; for (const u of [a,b]) if (u.voando) u.voando = Math.max(u.voando,1); cena.correndo = 1; cena.ate = Math.max(cena.ate,c.tempo+30); return; } cena.t = .05; return; }
    cena.t = 2.9; [a,b].forEach((u,k) => { u.ato = p[k]; u.dur = u.t = 2.8; u.estado = 'solto'; }); c.soltar(d.faisca,(a.x+b.x)/2,a.y+2,(a.z+b.z)/2,8,0,1.2,0); }
  function convidar() { prox = c.tempo+sorte(8,14); if (c.festa||c.roda||c.noite()) return; const l = c.bichos.filter(solto), v = []; for (const x of l) for (const y of l) if (x.i<y.i) { const d = dupla(x,y); if (d) v.push([d,x,y]); } if (!v.length) return; const n = v.filter(([d]) => !vistas[d.id]), q = (n.length&&Math.random()<.75 ? n : v).sort((a,b) => Math.hypot(a[1].x-a[2].x,a[1].z-a[2].z)-Math.hypot(b[1].x-b[2].x,b[1].z-b[2].z)); q.length = Math.ceil(q.length/2); comecar(...q[Math.floor(Math.random()*q.length)]); }
  // chamado por fazenda3d quando duas criaturas se cruzam
  function encontro(x,y) { if (cena||!liga&&c.calmo||c.noite()) return false; const d = dupla(x,y); return !!d&&solto(x)&&solto(y)&&Math.random()<.6&&comecar(d,x,y); }
  // as escolhas de quem está em cena, perdido ou no show; devolve true se já decidiu
  function decidir(b) { if (b.emCena) { b.t = .4; if (b.estado==='dorme') b.estado = 'solto'; return true; } if (b.perdido) { b.ato = Math.random()<.5 ? 'pular' : b.bracos.length ? 'acenar' : 'girar'; b.dur = b.t = 2.4; return true; } if (b.emShow) { b.ato = ['cantar','girar','pular',...b.atos.filter(a => a!=='investir'&&a!=='sentar'&&a!=='pirueta')][Math.floor(Math.random()*(3+b.atos.filter(a => a!=='investir'&&a!=='sentar'&&a!=='pirueta').length))]; b.dur = b.t = 2.2; return true; } return false; }
  const simular = dt => { if (!grupo) return; if (cena) rodarCena(dt); else if (c.tempo>prox) convidar(); };

  function passo(dt) { if (!grupo) return; simular(dt); placas ??= {p:[plaquinha('pedido'),plaquinha('pedido'),plaquinha('pedido')],c:plaquinha('cena')}; let n = 0; for (const i of sinais) { const b = de(i); if (b&&n<3&&!b.perdido&&!b.emShow) poeSelo(placas.p[n++],b); } for (;n<3;n++) placas.p[n].visible = false;
    if (cena&&cena.fase==='ato'&&!cena.vista&&liga) { poeSelo(placas.c,cena.a,1.2); placas.c.position.x = (cena.a.x+cena.b.x)/2; placas.c.position.z = (cena.a.z+cena.b.z)/2; } else placas.c.visible = false;
    if (show) { const b = de(show.i); if (!b) show = null; else if (c.tempo>show.t&&!c.calmo) novaNota(b); }
    for (const o of itens) { o.t += dt; o.g.rotation.y += dt*1.3; o.g.position.y = o.y+.15+Math.sin(c.tempo*2.4+o.x)*.12; o.raio.material.opacity = Math.max(0,Math.min(.34,(o.t-o.mostra)*.12)); if (Math.random()<dt*1.6) c.soltar('ouro',o.x,o.y+1,o.z,1,0,.7,0,.6); }
    if (fantasma) fantasma.anel.scale.setScalar(1+Math.sin(c.tempo*4)*.05); }

  /* ---------- toque ---------- */
  function tela(v) { const r = c.R.domElement.getBoundingClientRect(); v.project(c.cam); return v.z>1 ? null : [(v.x+1)/2*r.width+r.left,(1-v.y)/2*r.height+r.top]; }
  const perto = (v,x,y,r) => { const p = tela(v); return p ? Math.hypot(p[0]-x,p[1]-y)<r ? Math.hypot(p[0]-x,p[1]-y) : 0 : 0; };
  function tocar(x,y) { if (!grupo) return null;
    if (fantasma) { const p = noChao(x,y); if (p) mover(...p); return {tipo:'chao'}; }
    let m = null, md = 1e9; for (const o of itens) { const d = perto(o.g.position.clone().setY(o.y+.8),x,y,38); if (d&&d<md) { md = d; m = o; } }
    if (m) { c.soltar('ouro',m.x,m.y+1,m.z,12,0,2,0); grupo.remove(m.g,m.raio); itens = itens.filter(o => o!==m); if (show) { const b = de(show.i); if (--show.falta>0&&b) novaNota(b); else { if (b) b.emShow = 0; show = null; return {tipo:'item',resta:0}; } return {tipo:'item',resta:show.falta}; } return {tipo:'item',resta:itens.length}; }
    if (cena&&cena.fase==='ato'&&!cena.vista&&liga) { const u = placas?.c; if (u?.visible&&perto(u.position.clone(),x,y,48)||[cena.a,cena.b].some(b => perto(b.g.position.clone().setY(b.g.position.y+b.alt*.45*b.esc),x,y,48))) return ver(); }
    return null; }
  function ver() { if (!cena||cena.vista) return null; cena.vista = true; vistas[cena.d.id] = 1; for (const b of [cena.a,cena.b]) c.soltar('arco',b.x,b.g.position.y+2,b.z,10,0,2,0); return {tipo:'cena',d:cena.d}; }
  function tocarEnfeite(x,y) { let m = null, md = 1e9; for (const e of enf) { const d = perto(new T.Vector3(e.x,e.g.position.y+1,e.z),x,y,34); if (d&&d<md) { md = d; m = e; } } return m; }

  /* ---------- colocar enfeites ---------- */
  function noChao(x,y) { const r = c.R.domElement.getBoundingClientRect(), R = new T.Raycaster(); R.setFromCamera(new T.Vector2((x-r.left)/r.width*2-1,1-(y-r.top)/r.height*2),c.cam); const h = R.intersectObject(c.mundo.children[0],false)[0]; return h ? [h.point.x,h.point.z] : null; }
  function escolher(t,e) { largar(); const g = montarPeca(t,ENFEITE), anel = new T.Mesh(new T.RingGeometry(1.7,2.05,28).rotateX(-PI/2),new T.MeshBasicMaterial({color:'#7fff9a',transparent:true,opacity:.75,depthTest:false})); anel.renderOrder = 15; grupo.add(g,anel); fantasma = {t,g,anel,r:e?.r||0,k:e?.k??-1}; if (e) { const o = enf.find(o => o.k===e.k); if (o) o.g.visible = false; mover(o?.x??e.x,o?.z??e.z); } else { const a = c.ctl.target; let p = [a.x,a.z]; const bom = () => cabe(...p,-1)&&c.casas.every(h => Math.hypot(h.x-p[0],h.z-p[1])>h.R); for (let n=0;n<260&&!bom();n++) p = [a.x+Math.cos(n*2.4)*n*.12,a.z+Math.sin(n*2.4)*n*.12]; mover(...p); } }
  function mover(x,z) { const f = fantasma, h = c.altura(x,z); f.x = x; f.z = z; f.ok = cabe(x,z,f.k); f.g.position.set(x,h,z); f.g.rotation.y = f.r*PI/4; f.anel.position.set(x,h+.12,z); f.anel.material.color.set(f.ok ? '#7fff9a' : '#ff6a5a'); ouvinte.lugar?.(f.ok); }
  function girar() { if (fantasma) { fantasma.r = (fantasma.r+1)%8; fantasma.g.rotation.y = fantasma.r*PI/4; } }
  function largar() { if (!fantasma) return null; const {t,x,z,r,k,ok,g,anel} = fantasma; grupo.remove(g,anel); for (const e of enf) e.g.visible = true; fantasma = null; return {t,k,ok,r,x:Math.round(x*3)/3,z:Math.round(z*3)/3}; }

  // leva a câmera para um ponto, uma criatura ou a cena
  const olhar = (x,z,d = 17) => { const y = c.altura(x,z); if (c.cam.aspect<1) d *= 1.3; c.voar(new T.Vector3(x,y+1.2,z),new T.Vector3(x+d*.22,y+d*.72,z+d*.72)); };
  const irACena = () => { if (!cena) return; const {a,b} = cena, x = (a.x+b.x)/2, z = (a.z+b.z)/2, y = c.altura(x,z), d = c.cam.aspect<1 ? 21 : 17; c.voar(new T.Vector3(x,y+1.2,z),new T.Vector3(x+d*.12,y+d*.98,z+d*.5)); };
  const irParaCasa = i => { const b = de(i); if (b) olhar(b.casa.x,b.casa.z,27); };
  return {ligar,montar,enfeitar,retrato,esconder,espalhar,soUm,apresentar,perder,achar,comemorar,parar,encontro,decidir,simular,passo,tocar,ver,tocarEnfeite,escolher,girar,largar,olhar,irACena,irParaCasa,
    encontrar:(i,j,id) => { const a = de(i), b = de(j), d = DUPLAS.find(d => d.id===id); return !!(a&&b&&d)&&comecar(d,a,b,true); }, forcar:() => { if (cena) return; prox = 0; vistas = {}; }, ouvir:o => ouvinte = o, sinalizar:l => sinais = l, vistas:(v,on) => { vistas = {...v}; liga = on; }, get cena() { return cena; }, get itens() { return itens; }, get enf() { return enf; }, get fantasma() { return fantasma; }};
})();
