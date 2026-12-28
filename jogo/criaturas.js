// Desenho em pixel art por código. Cada parte ganha luz, sombra e contorno sozinha.
const hex = h => (h.length===4&&(h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]), [1,3,5].map(i => parseInt(h.slice(i,i+2),16)));
const mix = (a,b,t) => { const x=hex(a), y=hex(b); return '#'+x.map((v,i)=>Math.round(v+(y[i]-v)*t).toString(16).padStart(2,'0')).join(''); };
const claro = (c,t=.3) => mix(c,'#fff3cf',t), escuro = (c,t=.3) => mix(c,'#2b1240',t);
const TINTA = '#2a1530';

class Px {
  constructor(w,h) { this.w=w; this.h=h; this.g=new Array(w*h).fill(null); }
  // formas: ['e',cx,cy,rx,ry] elipse · ['p',x,y,...] polígono · ['l',x1,y1,x2,y2,w1,w2] traço que afina
  parte(cor, formas, liso) {
    let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9; const testes=[];
    const caixa=(a,b,c,d)=>{x0=Math.min(x0,a);y0=Math.min(y0,b);x1=Math.max(x1,c);y1=Math.max(y1,d)};
    for (const [t,...a] of formas) {
      if (t==='e') { const [cx,cy,rx,ry]=a; caixa(cx-rx,cy-ry,cx+rx,cy+ry); testes.push((x,y)=>((x-cx)/rx)**2+((y-cy)/ry)**2<=1); }
      else if (t==='p') { const n=a.length/2; for(let i=0;i<n;i++) caixa(a[2*i],a[2*i+1],a[2*i],a[2*i+1]);
        testes.push((x,y)=>{let d=false;for(let i=0,j=n-1;i<n;j=i++){const xi=a[2*i],yi=a[2*i+1],xj=a[2*j],yj=a[2*j+1];
          if((yi>y)!==(yj>y)&&x<(xj-xi)*(y-yi)/(yj-yi)+xi)d=!d}return d}); }
      else { const [ax,ay,bx,by,w1,w2=w1]=a, m=Math.max(w1,w2), L=(bx-ax)**2+(by-ay)**2||1; caixa(Math.min(ax,bx)-m,Math.min(ay,by)-m,Math.max(ax,bx)+m,Math.max(ay,by)+m);
        testes.push((x,y)=>{const k=Math.max(0,Math.min(1,((x-ax)*(bx-ax)+(y-ay)*(by-ay))/L));return Math.hypot(x-ax-k*(bx-ax),y-ay-k*(by-ay))<=w1+(w2-w1)*k}); }
    }
    x0=Math.floor(x0)-3;y0=Math.floor(y0)-3;x1=Math.ceil(x1)+3;y1=Math.ceil(y1)+3;
    const W=x1-x0+1, m=new Uint8Array(W*(y1-y0+1));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)for(const f of testes)if(f(x+.5,y+.5)){m[(y-y0)*W+x-x0]=1;break}
    const em=(x,y)=>x>=x0&&x<=x1&&y>=y0&&y<=y1&&m[(y-y0)*W+x-x0];
    const L=claro(cor), D=escuro(cor), C=escuro(cor,.62);
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){ if(!em(x,y))continue;
      const borda=!em(x-1,y)||!em(x+1,y)||!em(x,y-1)||!em(x,y+1);
      this.ponto(x,y, liso?cor : borda?C : !em(x+2,y+2)||!em(x,y+3)?D : !em(x-2,y-2)?L : cor); }
    return this;
  }
  ponto(x,y,c){x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<this.w&&y<this.h)this.g[y*this.w+x]=c;return this}
  bloco(x,y,w,h,c){for(let j=0;j<h;j++)for(let i=0;i<w;i++)this.ponto(Math.round(x)+i,Math.round(y)+j,c);return this}
  contorno(c=TINTA){const g=this.g.slice(),w=this.w;for(let y=0;y<this.h;y++)for(let x=0;x<w;x++)if(!g[y*w+x]&&((x&&g[y*w+x-1])||(x<w-1&&g[y*w+x+1])||(y&&g[(y-1)*w+x])||(y<this.h-1&&g[(y+1)*w+x])))this.g[y*w+x]=c;return this}
  tela(){const c=document.createElement('canvas');c.width=this.w;c.height=this.h;const k=c.getContext('2d'),im=k.createImageData(this.w,this.h);
    this.g.forEach((v,i)=>{if(v){const [r,g,b]=hex(v);im.data.set([r,g,b,255],i*4)}});k.putImageData(im,0,0);return c}
}

function olho(P,x,y,hum,g=1,iris='#2a1530') {   // g: 0 pequeno, 1 médio, 2 grande
  x=Math.round(x);y=Math.round(y);const w=[2,3,4][g],h=[3,4,6][g];
  if(hum==='dorme') return P.bloco(x,y+h-2,w+1,1,TINTA).ponto(x-1,y+h-3,TINTA).ponto(x+w+1,y+h-3,TINTA);
  if(hum==='feliz') return P.bloco(x,y+1,w,1,TINTA).ponto(x-1,y+2,TINTA).ponto(x+w,y+2,TINTA).ponto(x-1,y+3,TINTA).ponto(x+w,y+3,TINTA);
  P.bloco(x,y,w,h,TINTA); if(iris!==TINTA)P.bloco(x,y+h-2,w,1,iris);
  P.bloco(x,y+(hum==='triste'?1:0),g?2:1,g?2:1,'#ffffff');
  if(hum==='triste')P.bloco(x-1,y-2,w+1,1,TINTA);
}
function boca(P,x,y,hum,l=2){x=Math.round(x);y=Math.round(y);
  if(hum==='triste')P.bloco(x-l+1,y,l*2-1,1,TINTA).ponto(x-l,y+1,TINTA).ponto(x+l,y+1,TINTA);
  else if(hum==='feliz')P.bloco(x-l,y,l*2+1,1,TINTA).bloco(x-l+1,y+1,l*2-1,2,'#d8485a');
  else P.bloco(x-l+1,y+1,l*2-1,1,TINTA).ponto(x-l,y,TINTA).ponto(x+l,y,TINTA)}
const rubor=(P,x,y)=>P.bloco(x,y,3,2,'#f08a8a');
const espinho=(P,c,x,y,dx,dy,w=3)=>P.parte(c,[['l',x,y,x+dx,y+dy,w,.8]]);
const curva=(...p)=>{const r=[],n=p.length/3-1;for(let i=0;i<n;i++)r.push(['l',p[3*i],p[3*i+1],p[3*i+3],p[3*i+4],p[3*i+2],p[3*i+5]]);return r};

function asa(P,x,y,t,f,c,pena,lado=-1){const u=f?-3:2;
  if(pena){for(let i=3;i>=0;i--)P.parte(i%2?claro(c,.25):c,[['l',x,y,x+lado*(8+i*3)*t,y+u-(12-i*5.5)*t,3.2*t+.6,1.6]]);return}
  P.parte(escuro(c,.12),[['p',x,y+3, x+lado*7*t,y-15*t+u, x+lado*23*t,y-13*t+u, x+lado*20*t,y-5*t+u, x+lado*15*t,y-4*t+u, x+lado*12*t,y+3*t+u, x+lado*6*t,y+2*t]]);
  P.parte(c,[['l',x,y,x+lado*8*t,y-15*t+u,1.8,1.3],['l',x+lado*8*t,y-15*t+u,x+lado*23*t,y-13*t+u,1.3,.9]]);
}

// Bípede de frente. Ganchos: tras, corpo, frente recebem as medidas.
function bipede(P,s,f,h,o){
  const k=o.vol||1,A=[{hr:14,hy:49,by:65,bw:8,bh:8},{hr:13,hy:38,by:57,bw:9*k,bh:11},{hr:11,hy:23,by:45,bw:12*k,bh:14}][s];
  A.x=40;A.s=s;A.f=f;A.hy+=f;const pele=o.pele,x=40,pe=o.pe||escuro(pele,.2);
  o.tras?.(P,A);
  if(!o.semPerna)for(const d of[-1,1]){const lx=x+d*A.bw*.5;P.parte(o.calca||pele,[['l',lx,A.by+A.bh*.5,lx+d,73,[3,3.6,4.6][s]*(k>1?1.1:1)]]);P.parte(pe,[['e',lx+d*1.5,74,[4,4.5,5.5][s],2.8]])}
  P.parte(o.tronco||pele,s===2?[['e',x,A.by-4,A.bw,A.bh*.72],['e',x,A.by+6,A.bw*.75,A.bh*.62]]:[['e',x,A.by,A.bw,A.bh]]);
  o.corpo?.(P,A);
  for(const d of[-1,1]){const ax=x+d*(A.bw-1),ay=A.by-A.bh*.35,mx=ax+d*[3,4,6][s],my=ay+[6,10,16][s]+(d>0?f:-f);
    A[d<0?'me':'md']=[mx,my];P.parte(o.manga||pele,[['l',ax,ay,mx,my,[2.6,3,4.2][s]*k,[2.4,2.6,3.4][s]*k]]);if(o.manga)P.parte(pele,[['e',mx,my,3,3]])}
  o.cabTras?.(P,A);
  P.parte(o.rosto||pele,o.cab?o.cab(A):[['e',x,A.hy,A.hr,A.hr*.9]]);
  o.frente?.(P,A,h);
}
const doisOlhos=(P,A,h,o={})=>{const g=A.s===2?1:2,e=(o.sep||5)+(A.s<2?1:0),y=A.hy+(o.dy??-2);olho(P,A.x-e-(g===2?2:1),y,h,g,o.iris);olho(P,A.x+e-(g===2?1:1),y,h,g,o.iris);
  if(A.s<2){rubor(P,A.x-A.hr+2,A.hy+5);rubor(P,A.x+A.hr-5,A.hy+5)}};
const orelha=(P,A,c,w,alt,dentro)=>{for(const d of[-1,1]){const ox=A.x+d*A.hr*.62,oy=A.hy-A.hr*.5;P.parte(c,[['p',ox-w,oy+2,ox+d*w*.5,oy-alt,ox+w,oy+2]]);if(dentro)P.parte(dentro,[['p',ox-w*.4,oy+1,ox+d*w*.4,oy-alt*.55,ox+w*.4,oy+1]],1)}};

// Quadrúpede virado para a direita. Devolve onde fica a cabeça.
function quadru(P,s,f,o){
  const Q=[{bx:35,by:64,rx:11,ry:8,hx:47,hy:49,hr:12,w:3},{bx:33,by:57,rx:14,ry:9,hx:52,hy:38,hr:11,w:3.4},{bx:32,by:51,rx:18,ry:10.5,hx:58,hy:25,hr:10,w:4}][s];
  Object.assign(Q,{s,f});Q.hy+=f;const c=o.pele;
  o.tras?.(P,Q);
  const perna=(x,c2,at)=>{P.parte(c2,[['l',x,Q.by+2,x+(at?1:0),72,Q.w+.8,Q.w-.6]]);P.parte(at&&o.peT||!at&&o.peF||o.pe||escuro(c),[['e',x+1.5,74,Q.w+.6,2.6]])};
  perna(Q.bx-Q.rx*.45,escuro(o.peleT||c,.22),1);perna(Q.bx+Q.rx*.85,escuro(o.peleF||c,.22),0);
  P.parte(o.peleT||c,[['e',Q.bx,Q.by,Q.rx,Q.ry],['e',Q.bx-Q.rx*.55,Q.by,Q.rx*.5,Q.ry*1.05]]);
  perna(Q.bx-Q.rx*.75,o.peleT||c,1);perna(Q.bx+Q.rx*.5,o.peleF||c,0);
  o.meio?.(P,Q);
  if(!o.semPescoco)P.parte(o.peleF||c,[['l',Q.bx+Q.rx*.6,Q.by-2,Q.hx-2,Q.hy+3,Q.ry*.85,Q.hr*.6]]);
  o.pescoco?.(P,Q);
  return Q;
}
const rostoLado=(P,Q,h,o={})=>{const g=Q.s===2?1:2;olho(P,Q.hx-(Q.s<2?4:2),Q.hy-3,h,g,o.iris);olho(P,Q.hx+(Q.s<2?5:4),Q.hy-3,h,g,o.iris);if(Q.s<2)rubor(P,Q.hx-7,Q.hy+4)};
const juba=(P,Q,c,n=5)=>{for(let i=0;i<n;i++){const t=i/(n-1);P.parte(i%2?claro(c,.18):c,[['e',Q.hx-Q.hr*.75-(Q.hx-Q.hr-Q.bx)*t*.55,Q.hy-Q.hr*.6+(Q.by-Q.hy)*t*.8,3.6+Q.s*.5,4+Q.s*.5]])}};
const bico=(P,Q,c='#f2b632')=>P.parte(c,[['p',Q.hx+Q.hr*.55,Q.hy-1,Q.hx+Q.hr+4+Q.s*2,Q.hy+2,Q.hx+Q.hr+2+Q.s*2,Q.hy+7,Q.hx+Q.hr*.5,Q.hy+5]]);

const D = {
  minotauro(P,s,f,h,e){const m='#f0d2ae';bipede(P,s,f,h,{pele:e.cor,vol:1.25,calca:'#7c2f2a',pe:'#3d2620',
    tras:(P,A)=>P.parte(escuro(e.cor),curva(A.x+A.bw*.6,A.by+6,1.6,A.x+A.bw+8,A.by+9,1.4,A.x+A.bw+10,A.by+3+f,2.6)),
    corpo:(P,A)=>{if(s===2){P.parte('#7c2f2a',[['e',40,A.by+9,12,5]]);P.bloco(29,A.by+5,23,3,'#e2b13c');P.bloco(38,A.by+4,5,5,'#fff0b0')}else P.parte(m,[['e',40,A.by+1,A.bw*.5,A.bh*.55]],1)},
    cabTras:(P,A)=>{for(const d of[-1,1]){P.parte(e.cor,[['e',40+d*(A.hr+2),A.hy-1,4.5,2.8]]);const a=40+d*A.hr*.7,b=A.hy-A.hr*.6,t=[5,8,11][s];P.parte('#f4e6c4',curva(a,b,3,a+d*t*.8,b-2,2.6,a+d*t,b-t*.95,.9))}
      P.parte(escuro(e.cor,.45),[['e',40,A.hy-A.hr*.8,5,4]])},
    frente:(P,A,h)=>{P.parte(m,[['e',40,A.hy+A.hr*.5,A.hr*.68,A.hr*.45]]);P.bloco(36,A.hy+A.hr*.4,2,2,TINTA).bloco(43,A.hy+A.hr*.4,2,2,TINTA);if(s){P.bloco(38,A.hy+A.hr*.4+3,5,1,'#f5c542').ponto(37,A.hy+A.hr*.4+2,'#f5c542').ponto(43,A.hy+A.hr*.4+2,'#f5c542')}
      doisOlhos(P,A,h,{dy:-A.hr*.45,sep:s===2?5:6});if(s===2){const[x,y]=A.md;P.parte('#7a5233',[['l',x+1,y-22,x+1,y+17,1.4]]);P.parte('#b9c3cf',[['p',x+2,y-21,x+11,y-25,x+12,y-10,x+2,y-14],['p',x,y-21,x-8,y-24,x-8,y-11,x,y-14]])}}})},

  ciclope(P,s,f,h,e){bipede(P,s,f,h,{pele:e.cor,vol:1.25,calca:'#8a5a34',pe:e.cor,
    corpo:(P,A)=>{P.parte('#a8713f',[['e',40,A.by+A.bh*.45,A.bw*.85,A.bh*.45]]);if(s)P.parte('#a8713f',[['l',40-A.bw*.8,A.by-A.bh*.5,40+A.bw*.5,A.by+A.bh*.3,2.4]]);for(let i=0;i<3+s;i++)P.bloco(35+i*4,A.by+A.bh*.4+(i%2)*3,2,2,'#e8c98a')},
    cabTras:(P,A)=>{for(const d of[-1,1])P.parte(e.cor,[['e',40+d*A.hr,A.hy+1,3.5,4]])},
    frente:(P,A,h)=>{if(s)espinho(P,'#f3ead0',40,A.hy-A.hr*.75,0,-3-s*3,3);else P.parte(escuro(e.cor,.5),[['l',40,A.hy-12,43,A.hy-17,1.6,.8]]);
      const r=[7,6.5,5.5][s],y=A.hy-1;if(h==='dorme'||h==='feliz'){P.parte(claro(e.cor,.2),[['e',40,y,r,r]]);P.bloco(35,y+(h==='dorme'?2:0),11,1,TINTA).bloco(34,y+1,1,2,TINTA).bloco(46,y+1,1,2,TINTA)}
      else{P.parte('#fffaf0',[['e',40,y,r,r]]);P.parte('#c9812b',[['e',40,y+(h==='triste'?1:0),r*.55,r*.55]],1);P.bloco(39,y-1,3,4,TINTA).bloco(38,y-2,2,2,'#ffffff');if(h==='triste')P.bloco(34,y-r,13,2,escuro(e.cor,.5))}
      boca(P,40,A.hy+A.hr*.62,h,3);P.bloco(43,A.hy+A.hr*.62-1,2,2,'#ffffff');
      if(s===2){const[x,y]=A.md;P.parte('#8a5a34',[['l',x,y+3,x+5,y-20,1.8,5]]);P.bloco(x+3,y-17,2,2,'#e8d9b0').bloco(x+6,y-22,2,2,'#e8d9b0')}}})},

  medusa(P,s,f,h,e){const pele='#a9d79a',cb=(P,A,n,fr)=>{for(let i=0;i<n;i++){const a=Math.PI*(1.02+.96*i/(n-1)),r=A.hr,x=40+Math.cos(a)*r*.8,y=A.hy+Math.sin(a)*r*.75,L=[5,8,10][s],q=(i+f)%2?2:-2,x2=x+Math.cos(a)*L*.6+q,y2=y+Math.sin(a)*L*.6,x3=x+Math.cos(a)*L,y3=y+Math.sin(a)*L;
      P.parte(i%2?e.cor:claro(e.cor,.2),curva(x,y,2.6,x2,y2,2.1,x3,y3,2.5));P.ponto(x3-1,y3-1,'#ffe45e').ponto(x3+1,y3-1,'#ffe45e')}};
    bipede(P,s,f,h,{pele,semPerna:1,tronco:e.cor2,
      tras:(P,A)=>{const y=A.by+A.bh*.4;P.parte(e.cor,s?curva(40,y,A.bw*.75,36,68,A.bw*.7,50,72,5,60,69,3.4,62,62+f,1.2):curva(40,y,6,46,73,4,54,71+f,1.2));if(s)P.parte(claro(e.cor,.2),curva(30,71,4,44,73,3.6,56,72,2.4))},
      corpo:(P,A)=>{P.parte('#e9bd3e',[['l',40-A.bw*.7,A.by+A.bh*.25,40+A.bw*.7,A.by+A.bh*.25,1.6]]);},
      cabTras:(P,A)=>cb(P,A,[5,7,9][s]),
      frente:(P,A,h)=>{P.parte(e.cor,[['e',40-A.hr*.5,A.hy-A.hr*.72,A.hr*.45,3],['e',40+A.hr*.5,A.hy-A.hr*.72,A.hr*.45,3]]);if(s)P.parte('#f2c63f',[['l',40-A.hr*.75,A.hy-A.hr*.48,40+A.hr*.75,A.hy-A.hr*.48,1.4]]);doisOlhos(P,A,h,{iris:'#e0a21a',dy:-2});boca(P,40,A.hy+A.hr*.55,h,2)}})},

  troll(P,s,f,h,e){const c=e.cor2;bipede(P,s,f,h,{pele:e.cor,vol:1.3,calca:'#6b4a34',pe:e.cor,
    tras:(P,A)=>{P.parte(e.cor,curva(40-A.bw*.6,A.by+6,2,40-A.bw-7,A.by+10,1.7,40-A.bw-10,A.by+3+f,1.3));P.parte(c,[['e',40-A.bw-10,A.by+2+f,2.6+s*.5,3+s*.5]])},
    corpo:(P,A)=>{P.parte('#6b4a34',[['e',40,A.by+A.bh*.5,A.bw*.85,A.bh*.42]]);P.bloco(33,A.by+A.bh*.5,4,4,'#a8713f').bloco(34,A.by+A.bh*.5+1,1,1,'#f0d9a0');if(s)P.parte(claro(e.cor,.2),[['e',40,A.by-A.bh*.2,A.bw*.45,A.bh*.35]],1);if(s===2)P.parte(c,[['e',40-A.bw,A.by-10,5.5,3.6],['e',40+A.bw,A.by-10,5.5,3.6]])},
    cabTras:(P,A)=>{for(const d of[-1,1]){const l=[6,8,9][s];P.parte(e.cor,[['p',40+d*A.hr*.7,A.hy-3,40+d*(A.hr+l),A.hy+1-f,40+d*(A.hr+l-3),A.hy+6-f,40+d*A.hr*.7,A.hy+6]]);P.parte('#c98f9c',[['p',40+d*A.hr*.9,A.hy,40+d*(A.hr+l-2),A.hy+2-f,40+d*A.hr*.9,A.hy+4]],1)}},
    cab:A=>[['e',40,A.hy-1,A.hr*.92,A.hr*.85],['e',40,A.hy+A.hr*.4,A.hr,A.hr*.55]],
    frente:(P,A,h)=>{const r=A.hr;for(const[a,b,w]of[[-.62,-.62,.32],[.62,-.62,.32],[-.3,-.92,.36],[.32,-.92,.36],[0,-1.08,.34]])P.parte(c,[['p',40+a*r-w*r,A.hy+b*r+r*.22,40+a*r*1.35,A.hy+b*r-r*(.35+s*.12),40+a*r+w*r,A.hy+b*r+r*.22]]);
      doisOlhos(P,A,h,{iris:'#e8a92e',dy:-A.hr*.25,sep:s===2?5:6});const y=A.hy+A.hr*.66;P.bloco(40-r*.5,y,r,1,TINTA);for(const d of[-1,1])P.parte('#fff6dc',[['l',40+d*r*.38,y+1,40+d*r*.4,y-2-s,1.6,.9]]);
      P.parte(claro(e.cor,.14),[['e',40,A.hy+r*.2,3+s*.6,4.2+s*.5]]);
      if(s===2){const[x,y]=A.md;P.parte('#7a5233',[['l',x+1,y+9,x+2,y-20,1.7]]);P.parte('#8f9396',[['p',x-7,y-15,x-8,y-27,x+11,y-29,x+12,y-16]]);P.bloco(x-4,y-25,5,1,'#b9bdbf').bloco(x+4,y-20,4,1,'#6f7376')}}})},

  orc(P,s,f,h,e){bipede(P,s,f,h,{pele:e.cor,vol:1.35,calca:'#4e3a34',pe:'#2f2526',
    corpo:(P,A)=>{P.parte('#6b4a38',[['e',40,A.by+A.bh*.45,A.bw*.8,A.bh*.42]]);if(s)P.parte('#6b4a38',[['l',40-A.bw*.7,A.by-A.bh*.5,40+A.bw*.6,A.by+A.bh*.3,2.2]]);P.parte('#e9e0c8',[['e',40,A.by+A.bh*.4,3.2,3]]);P.ponto(39,A.by+A.bh*.4,TINTA).ponto(41,A.by+A.bh*.4,TINTA)},
    cab:A=>[['e',40,A.hy-1,A.hr*.95,A.hr*.85],['e',40,A.hy+A.hr*.4,A.hr*.95,A.hr*.55]],
    cabTras:(P,A)=>{for(const d of[-1,1])P.parte(e.cor,[['p',40+d*A.hr*.7,A.hy-4,40+d*(A.hr+6),A.hy-6,40+d*A.hr*.8,A.hy+3]]);if(s===2)for(const d of[-1,1]){P.parte('#8b94a3',[['e',40+d*(A.bw+1),A.by-10,7.5,6]]);espinho(P,'#e9e0c8',40+d*(A.bw+2),A.by-14,d*3,-7,2.2)}},
    frente:(P,A,h)=>{P.parte('#2f2026',[['l',40,A.hy-A.hr*.85,40,A.hy-A.hr-3-s*2,3,2]]);if(s)P.parte('#c8413a',[['e',40,A.hy-A.hr*.95,3.4,1.8]]);doisOlhos(P,A,h,{iris:'#ff8a3b',dy:-A.hr*.4});if(h!=='dorme'&&s)P.bloco(40-9,A.hy-A.hr*.4-2,6,2,escuro(e.cor,.5)).bloco(44,A.hy-A.hr*.4-2,6,2,escuro(e.cor,.5));
      P.bloco(38,A.hy+2,1,2,escuro(e.cor,.5)).bloco(42,A.hy+2,1,2,escuro(e.cor,.5));const y=A.hy+A.hr*.6;P.bloco(34,y,13,1,TINTA);for(const d of[-1,1])P.parte('#fff6dc',[['l',40+d*5,y+1,40+d*6,y-3-s,1.8,.9]]);
      if(s===2){const[x,y]=A.md;P.parte('#7a5233',[['l',x+2,y-20,x+2,y+14,1.6]]);P.parte('#aeb8c5',[['p',x+3,y-21,x+13,y-26,x+15,y-15,x+12,y-8,x+3,y-12]])}}})},

  lobisomem(P,s,f,h,e){const c=e.cor,c2=e.cor2;bipede(P,s,f,h,{pele:c,vol:1.1,calca:s?'#3f5f94':c,pe:c,
    tras:(P,A)=>P.parte(c,curva(40-A.bw*.5,A.by+6,3,40-A.bw-6,A.by+6,4.2,40-A.bw-11,A.by-2+f*2,1.6)),
    corpo:(P,A)=>{P.parte(c2,[['e',40,A.by-1,A.bw*.55,A.bh*.6],['p',35,A.by+2,40,A.by+A.bh*.75,46,A.by+2]])},
    cabTras:(P,A)=>orelha(P,A,c,5,[9,11,12][s],'#d9939a'),
    cab:A=>[['e',40,A.hy,A.hr,A.hr*.85],['p',40-A.hr-3,A.hy+6,40-A.hr*.7,A.hy-3,40-A.hr*.3,A.hy+9],['p',40+A.hr+3,A.hy+6,40+A.hr*.7,A.hy-3,40+A.hr*.3,A.hy+9]],
    frente:(P,A,h)=>{P.parte(c2,[['e',40,A.hy+A.hr*.42,A.hr*.55,A.hr*.42]]);P.parte(TINTA,[['e',40.5,A.hy+A.hr*.2,2.6,1.9]],1);doisOlhos(P,A,h,{iris:'#ffc93b',dy:-A.hr*.42});boca(P,40,A.hy+A.hr*.52,h,3);if(s)P.bloco(37,A.hy+A.hr*.52+1,1,3,'#ffffff').bloco(43,A.hy+A.hr*.52+1,1,3,'#ffffff');
      if(s===2)for(const[x,y]of[A.me,A.md])for(let i=-1;i<2;i++)P.bloco(x+i*3,y+3,1,3,'#fff6dc')}})},

  sereia(P,s,f,h,e){const pele='#d99a6c',cab=e.cor2;bipede(P,s,f,h,{pele,semPerna:1,vol:.85,
    tras:(P,A)=>{P.parte(cab,s?[['e',40,A.hy+3,A.hr+4,A.hr+3],['l',33,A.hy+6,28,A.by+8+s*3,6,3],['l',47,A.hy+6,52,A.by+6+s*3,6,3]]:[['e',40,A.hy+1,A.hr+2,A.hr+1]])},
    corpo:(P,A)=>{const y=A.by+A.bh*.3,q=s?curva(40,y,A.bw*.85,37,66,A.bw*.75,48,72,5,58,68,3):curva(40,y,7,44,73,4.5,51,71,2.6);P.parte(e.cor,q);const tx=s?60:53,ty=(s?66:70)+f,t=[5,8,11][s];
      P.parte(claro(e.cor,.25),[['p',tx-2,ty+2,tx-t*.4,ty-t*1.2,tx+2,ty-t*.5,tx+t*.9,ty-t*.9,tx+t*.9,ty+1]]);for(let i=0;i<3+s*3;i++)P.bloco(35+(i*5)%11,y+4+Math.floor(i/2)*4,2,1,claro(e.cor,.45));
      for(const d of[-1,1])P.parte('#b86fc6',[['e',40+d*A.bw*.42,A.by-A.bh*.25,A.bw*.42,3+s*.4]]);if(s)P.parte('#ffd25e',[['l',40-A.bw*.7,y-1,40+A.bw*.7,y-1,1.2]])},
    frente:(P,A,h)=>{P.parte(cab,[['e',40-A.hr*.45,A.hy-A.hr*.62,A.hr*.65,A.hr*.42],['e',40+A.hr*.55,A.hy-A.hr*.62,A.hr*.5,A.hr*.4]]);doisOlhos(P,A,h,{iris:'#2fb7a5',dy:-2});boca(P,40,A.hy+A.hr*.55,h,2);
      const sx=40+A.hr*.65,sy=A.hy-A.hr*.75;P.parte('#ffd25e',[['p',sx,sy-5,sx+1.8,sy-1.5,sx+5,sy-1,sx+2.5,sy+1.5,sx+3,sy+5,sx,sy+3,sx-3,sy+5,sx-2.5,sy+1.5,sx-5,sy-1,sx-1.8,sy-1.5]])}})},

  hidra(P,s,f,h,e){const n=[1,3,5][s],c=e.cor,by=[66,62,59][s],r=[10,14,18][s];
    P.parte(c,curva(40-r*.6,by+4,5,40-r-6,by+7,4,40-r-12,by-1+f,1.4));
    for(const d of[-1,1])P.parte(escuro(c,.18),[['e',40+d*r*.7,73,5+s,3.4]]);
    const cab=(i)=>{const t=n===1?0:i/(n-1)*2-1,hx=40+t*[0,18,28][s],hy=[45,35+Math.abs(t)*7,16+Math.abs(t)*17][s]+((i+f)%2),hr=[12,8.5,7.5][s],m=40+t*r*.9;
      P.parte(i%2?claro(c,.12):c,curva(40+t*r*.5,by-3,[7,5.5,5.5][s],m+t*5,(by+hy)/2,[6,4.2,4.2][s],hx,hy,[6,4,4][s]));
      for(let j=0;j<2+s;j++)P.parte(e.cor2,[['e',(40+t*r*.5)*(1-j/4)+hx*j/4-1,(by-6)*(1-j/4)+hy*j/4,1.8,1.2]],1);
      espinho(P,e.cor2,hx-3,hy-hr*.6,-2,-5,2);espinho(P,e.cor2,hx+3,hy-hr*.6,2,-5,2);
      P.parte(i%2?claro(c,.12):c,[['e',hx,hy,hr,hr*.82],['e',hx,hy+hr*.4,hr*.8,hr*.55]]);
      const g=[2,1,0][s],k=[6,4,3][s];olho(P,hx-k-1,hy-3,h,g,'#ffd93b');olho(P,hx+k-1,hy-3,h,g,'#ffd93b');boca(P,hx,hy+hr*.5,h,2);if(!s){rubor(P,29,hy+4);rubor(P,49,hy+4)}};
    const ord=[...Array(n).keys()].sort((a,b)=>Math.abs(b-(n-1)/2)-Math.abs(a-(n-1)/2));ord.slice(0,-1).forEach(cab);
    P.parte(c,[['e',40,by,r,r*.72]]);P.parte(e.cor2,[['e',40,by+3,r*.6,r*.48]]);for(let i=0;i<3;i++)P.bloco(40-r*.4,by+i*4-1,r*.8,1,escuro(e.cor2,.25));cab(ord[n-1])},

  cerbero(P,s,f,h,e){const c=e.cor;const Q=quadru(P,s,f,{pele:c,semPescoco:1,pe:claro(c,.2),
      tras:(P,Q)=>P.parte(c,[...curva(Q.bx-Q.rx*.8,Q.by-3,3,Q.bx-Q.rx-5,Q.by-9,2.4,Q.bx-Q.rx-6-f,Q.by-17-s*2,1.2)])});
    const X=[44,46,48][s],Y=[51,40,29][s]+f,r=[9.5,9.5,9.5][s],dd=[12,13,15][s];
    P.parte(c,[['l',Q.bx+Q.rx*.5,Q.by-2,X,Y+6,Q.ry,8]]);
    const cab=(x,y,i)=>{const cc=i?c:claro(c,.1);for(const d of[-1,1])P.parte(cc,[['p',x+d*r*.25,y-r*.5,x+d*r*.95,y-r-5-s,x+d*r*.95,y-r*.1]]);
      P.parte(cc,[['e',x,y,r,r*.85]]);P.parte(claro(c,.38),[['e',x,y+r*.45,r*.55,r*.4]]);P.bloco(x-1,y+r*.2,3,2,TINTA);olho(P,x-5,y-4,h,1,e.cor2);olho(P,x+3,y-4,h,1,e.cor2);boca(P,x,y+r*.55,h,2);if(s===2)P.bloco(x-3,y+r*.55+1,1,2,'#fff').bloco(x+3,y+r*.55+1,1,2,'#fff')};
    for(const d of[-1,1]){P.parte(c,[['l',X,Y+9,X+d*dd,Y+4,5.5]]);cab(X+d*dd,Y+3+((d+1)/2+f)%2,1)}
    P.parte('#c8322f',[['l',X-7,Y+r+2,X+7,Y+r+2,2.2]]);for(let i=-1;i<2;i++)P.bloco(X+i*5-1,Y+r+1,2,2,'#ffd257');cab(X,Y-(s?3:1),0)},

  basilisco(P,s,f,h,e){const c=e.cor,v='#efe6a0',w=[7,8,9][s],hx=[42,44,46][s],hy=[47,35,22][s]+f,hr=[12,11,10.5][s];
    const q=[curva(26,71,2,34,73,5,50,72,7,44,62,7,hx-1,hy+4,7),curva(16,68-f,1.4,26,73,5,52,71,8.5,56,61,8,36,57,7.5,36,46,7,hx,hy+4,7),curva(5,60-f,1.4,14,72,4.5,40,73,7,64,71,7.5,66,62,7.5,40,59,7.5,30,49,7.5,36,38,7,hx,hy+4,7)][s];
    if(s===2){P.parte(c,q.slice(0,4));P.parte(c,q.slice(4))}else P.parte(c,q);for(let i=0;i<4+s*4;i++){const k=q[Math.min(q.length-1,1+Math.floor(i/3))],t=(i%3)/3;P.parte(e.cor2,[['p',k[1]+(k[3]-k[1])*t-2,k[2]+(k[4]-k[2])*t-3,k[1]+(k[3]-k[1])*t+.5,k[2]+(k[4]-k[2])*t-7,k[1]+(k[3]-k[1])*t+3,k[2]+(k[4]-k[2])*t-3]],1)}
    P.parte(v,[['l',hx+1,hy+8,hx-1,hy+[14,17,14][s],4.5,3]]);
    for(const d of[-1,1])P.parte(e.cor2,[['p',hx+d*hr*.6,hy-3,hx+d*(hr+6+s),hy-7+f,hx+d*(hr+4),hy+1,hx+d*(hr+5+s),hy+6,hx+d*hr*.5,hy+6]]);
    P.parte(c,[['e',hx,hy,hr,hr*.8],['e',hx,hy+hr*.4,hr*.82,hr*.55]]);
    const y=hy-hr*.62,k=[3,4,5][s];P.parte('#ffd23f',[['p',hx-6,y+1,hx-7,y-k-2,hx-3,y-k+1,hx,y-k-5,hx+3,y-k+1,hx+7,y-k-2,hx+6,y+1]]);P.bloco(hx-1,y-2,2,2,'#d8322f');
    const g=s===2?1:2;olho(P,hx-8,hy-3,h,g,'#ff5a3c');olho(P,hx+4,hy-3,h,g,'#ff5a3c');boca(P,hx,hy+hr*.55,h,3);if(h==='ok')P.bloco(hx,hy+hr*.55+2,1,3,'#e0355a').ponto(hx-1,hy+hr*.55+5,'#e0355a').ponto(hx+1,hy+hr*.55+5,'#e0355a')},

  hipogrifo(P,s,f,h,e){const b=e.cor2,c=e.cor;const Q=quadru(P,s,f,{pele:c,peleF:b,peT:'#4a3026',peF:'#f2b632',
      tras:(P,Q)=>{P.parte('#6a4128',curva(Q.bx-Q.rx*.85,Q.by-4,3,Q.bx-Q.rx-6,Q.by+1,4,Q.bx-Q.rx-7-f,Q.by+14,1.4));asa(P,Q.bx+3,Q.by-6,[.65,.95,1.6][s],f,escuro(b,.15),1,-.7)},
      meio:(P,Q)=>P.parte(b,[['e',Q.bx+Q.rx*.6,Q.by-1,Q.rx*.48,Q.ry]]),
      pescoco:(P,Q)=>{for(let i=0;i<3;i++)P.parte(claro(b,.4),[['e',Q.hx-5+i,Q.hy+Q.hr*.8+i*3,3,3]],1)}});
    asa(P,Q.bx+1,Q.by-4,[.65,.95,1.6][s],f,b,1);P.parte(escuro(b,.2),[['l',Q.hx-Q.hr*.6,Q.hy-Q.hr*.4,Q.hx-Q.hr-4,Q.hy-Q.hr-1,3,1],['l',Q.hx-Q.hr*.3,Q.hy-Q.hr*.6,Q.hx-Q.hr*.7,Q.hy-Q.hr-6,3,1]]);
    P.parte(b,[['e',Q.hx,Q.hy,Q.hr,Q.hr*.9]]);bico(P,Q);rostoLado(P,Q,h,{iris:'#e8902a'})},

  grifo(P,s,f,h,e){const c=e.cor,b=e.cor2;const Q=quadru(P,s,f,{pele:c,peleF:c,peT:c,peF:'#f2b632',
      tras:(P,Q)=>{const x=Q.bx-Q.rx-6;P.parte(c,curva(Q.bx-Q.rx*.8,Q.by-2,2.2,x,Q.by-2,2,x-2,Q.by-12+f,1.6));P.parte('#8a4a25',[['e',x-2,Q.by-14+f,3+s*.6,4+s*.6]]);asa(P,Q.bx+4,Q.by-6,[.65,.95,1.6][s],f,'#8a4a25',1,-.7)},
      pescoco:(P,Q)=>{for(let j=0;j<3+s;j++)for(let i=0;i<3;i++)P.parte(j%2?b:escuro(b,.12),[['e',Q.hx-9-j*1.5+i*6,Q.hy+Q.hr*.6+j*4,4,4]])}});
    asa(P,Q.bx+1,Q.by-4,[.65,.95,1.6][s],f,'#a95d2e',1);
    for(const d of[-1,1])P.parte(b,[['p',Q.hx+d*Q.hr*.3-2,Q.hy-Q.hr*.6,Q.hx+d*Q.hr*.75,Q.hy-Q.hr-6,Q.hx+d*Q.hr*.5+4,Q.hy-Q.hr*.4]]);
    P.parte(b,[['e',Q.hx,Q.hy,Q.hr,Q.hr*.9]]);bico(P,Q);rostoLado(P,Q,h,{iris:'#d8432f'});if(s===2&&h==='ok')P.bloco(Q.hx-4,Q.hy-6,6,2,'#8a4a25')},

  esfinge(P,s,f,h,e){const c=e.cor,z=e.cor2,o='#ffd75a';const Q=quadru(P,s,f,{pele:c,pe:c,
      tras:(P,Q)=>{const x=Q.bx-Q.rx-6;P.parte(c,curva(Q.bx-Q.rx*.8,Q.by-2,2.2,x,Q.by-3,1.9,x-1,Q.by-13+f,1.5));P.parte('#7d4a22',[['e',x-1,Q.by-15+f,3,3.6]]);if(s)asa(P,Q.bx+4,Q.by-6,[.65,.9,1.5][s],f,z,1,-.7)}});
    if(s)asa(P,Q.bx+1,Q.by-4,[.65,.9,1.5][s],f,'#4a90cf',1);
    const w=Q.hr;P.parte(z,[['e',Q.hx,Q.hy-2,w+3,w],['p',Q.hx-w-3,Q.hy-3,Q.hx-w-5,Q.hy+w+6,Q.hx-w*.3,Q.hy+w+6,Q.hx-3,Q.hy],['p',Q.hx+w+3,Q.hy-3,Q.hx+w+5,Q.hy+w+6,Q.hx+w*.3,Q.hy+w+6,Q.hx+3,Q.hy]]);
    for(let i=0;i<4;i++)for(const d of[-1,1])P.bloco(Q.hx+d*(w+1)-2,Q.hy-2+i*4,5,2,o);
    P.parte('#c98a55',[['e',Q.hx,Q.hy+1,w*.85,w*.82]]);P.parte(o,[['l',Q.hx-w*.75,Q.hy-w*.62,Q.hx+w*.75,Q.hy-w*.62,1.8]]);P.parte(o,[['l',Q.hx,Q.hy-w*.7,Q.hx+1,Q.hy-w-3,2,1.2]]);
    const g=s===2?1:2;olho(P,Q.hx-7,Q.hy-2,h,g,'#2fa58a');olho(P,Q.hx+3,Q.hy-2,h,g,'#2fa58a');if(h==='ok')P.bloco(Q.hx-9,Q.hy,2,1,TINTA).bloco(Q.hx+7,Q.hy,2,1,TINTA);boca(P,Q.hx,Q.hy+w*.55,h,2)},

  centauro(P,s,f,h,e){const c=e.cor,pele=e.cor2,cb='#4b2a1e';const Q=quadru(P,s,f,{pele:c,semPescoco:1,pe:'#3b241c',
      tras:(P,Q)=>P.parte(cb,curva(Q.bx-Q.rx*.85,Q.by-4,3,Q.bx-Q.rx-6,Q.by+1,4.4,Q.bx-Q.rx-7-f,Q.by+15,1.4))});
    const x=[45,46,48][s],ty=[60,48,38][s],hy=[45,33,18][s]+f,hr=[12.5,11.5,9.5][s];
    P.parte(pele,[['l',x-1,Q.by-2,x,ty-2,[6,7,8][s],[6,7.5,10][s]]]);if(s)P.parte('#2f7a5b',[['l',x-7,ty-6,x+7,ty+7,2.2]]);P.parte('#8a4a2a',[['l',x-7,Q.by-5,x+7,Q.by-5,2]]);
    P.parte(pele,[['l',x-7-s,ty-4,x-11-s,ty+7+s*2+f,2.6+s*.5,2.4]]);
    if(s===2){P.parte('#8a5230',curva(x+18,ty-22,1.2,x+25,ty-10,1.8,x+25,ty+4,1.8,x+18,ty+16,1.2));for(let i=0;i<38;i++)P.ponto(x+18,ty-22+i,'#f4ead0')}
    P.parte(pele,[['l',x+7+s,ty-4,x+[11,15,23][s],ty+[4,2,-3][s],2.6+s*.5,2.4]]);
    for(const d of[-1,1])P.parte(pele,[['p',x+d*hr*.75,hy-3,x+d*(hr+5),hy-6,x+d*hr*.8,hy+3]]);
    P.parte(cb,[['e',x,hy-2,hr+2,hr],...(s?[['l',x-hr*.7,hy,x-hr,hy+hr+2,4,2]]:[])]);P.parte(pele,[['e',x,hy+1,hr*.92,hr*.85]]);P.parte(cb,[['e',x-hr*.35,hy-hr*.65,hr*.7,hr*.4],['e',x+hr*.55,hy-hr*.6,hr*.45,hr*.35]]);
    const A={x,hy,hr,s};doisOlhos(P,A,h,{iris:'#3f8f58',dy:-2,sep:s===2?4:5});if(s===2)P.parte(cb,[['e',x,hy+hr*.8,5,3.4]]);boca(P,x,hy+hr*.52,h,2)},

  unicornio(P,s,f,h,e){const c=e.cor,m=e.cor2,az='#8f7be0';const Q=quadru(P,s,f,{pele:c,pe:'#e8b53f',
      tras:(P,Q)=>{const x=Q.bx-Q.rx;P.parte(az,curva(x+3,Q.by-4,3.4,x-6,Q.by-1,5,x-8-f,Q.by+14,1.6));P.parte(m,curva(x+3,Q.by-5,3,x-4,Q.by-4,3.6,x-3-f,Q.by+11,1.4))}});
    const cr=[m,az,'#5fc3d6',m,az,'#5fc3d6'];for(let i=0;i<4+s;i++){const t=i/(3+s);P.parte(cr[i],[['e',Q.hx-Q.hr*.9-(Q.hx-Q.hr-Q.bx)*t*.5,Q.hy-Q.hr*.5+(Q.by-Q.hy)*t*.75,4+s*.6,4.4+s*.6]])}
    P.parte(c,[['p',Q.hx-6,Q.hy-Q.hr*.6,Q.hx-6,Q.hy-Q.hr-6,Q.hx,Q.hy-Q.hr*.7]]);
    const L=[6,11,16][s];P.parte('#f7c948',[['p',Q.hx+1,Q.hy-Q.hr*.7,Q.hx+6+L*.35,Q.hy-Q.hr*.7-L,Q.hx+7,Q.hy-Q.hr*.55]]);
    P.parte(c,[['e',Q.hx,Q.hy,Q.hr,Q.hr*.88],['e',Q.hx+Q.hr*.6,Q.hy+Q.hr*.35,Q.hr*.62,Q.hr*.5]]);P.parte(m,[['e',Q.hx-2,Q.hy-Q.hr*.75,5,3.4]]);
    P.bloco(Q.hx+Q.hr,Q.hy+Q.hr*.25,1,2,escuro(c,.5));boca(P,Q.hx+Q.hr*.65,Q.hy+Q.hr*.55,h,2);olho(P,Q.hx-1,Q.hy-3,h,s===2?1:2,'#8a4fc0');if(s<2)rubor(P,Q.hx-4,Q.hy+4)},

  dragao(P,s,f,h,e){const c=e.cor,b=e.cor2;const Q=quadru(P,s,f,{pele:c,pe:b,
      tras:(P,Q)=>{const x=Q.bx-Q.rx;P.parte(c,curva(x+4,Q.by+2,5+s,x-6,Q.by+9,4+s*.5,x-13,Q.by+5-f,2.4,x-16+s,Q.by-4-f,1.2));P.parte(b,[['p',x-16+s,Q.by-1-f,x-19+s,Q.by-10-f,x-11+s,Q.by-6-f]]);asa(P,Q.bx+12,Q.by-7,[.55,.85,1.45][s],f,escuro(c,.25),0,-.7)},
      meio:(P,Q)=>P.parte(b,[['e',Q.bx+Q.rx*.55,Q.by+Q.ry*.35,Q.rx*.45,Q.ry*.6]]),
      pescoco:(P,Q)=>{for(let i=0;i<2+s;i++){const t=i/(2+s);P.parte(b,[['p',Q.hx-Q.hr*.7-(Q.hx-Q.bx)*.4*t-4,Q.hy+2+(Q.by-Q.hy)*t*.7,Q.hx-Q.hr*.7-(Q.hx-Q.bx)*.4*t,Q.hy-4+(Q.by-Q.hy)*t*.7,Q.hx-Q.hr*.7-(Q.hx-Q.bx)*.4*t+3,Q.hy+3+(Q.by-Q.hy)*t*.7]])}}});
    asa(P,Q.bx+5,Q.by-5,[.55,.85,1.45][s],f,c,0,-.8);
    for(const d of[-5,3])P.parte('#f6e7c0',curva(Q.hx+d,Q.hy-Q.hr*.6,2.6,Q.hx+d-4-s,Q.hy-Q.hr-3-s,1.8,Q.hx+d-4-s,Q.hy-Q.hr-5-s*3,.8));
    P.parte(c,[['e',Q.hx,Q.hy,Q.hr,Q.hr*.86],['e',Q.hx+Q.hr*.65,Q.hy+Q.hr*.35,Q.hr*.7,Q.hr*.5]]);P.parte(b,[['e',Q.hx+Q.hr*.55,Q.hy+Q.hr*.72,Q.hr*.6,2.4]]);
    P.bloco(Q.hx+Q.hr*1.05,Q.hy+Q.hr*.1,2,2,TINTA);olho(P,Q.hx-1,Q.hy-4,h,s===2?1:2,'#ffd93b');P.bloco(Q.hx+3,Q.hy+Q.hr*.55,Q.hr*.7,1,TINTA);if(s)P.bloco(Q.hx+Q.hr*.9,Q.hy+Q.hr*.55+1,1,2,'#fff');if(s<2)rubor(P,Q.hx-5,Q.hy+4)},

  fenix(P,s,f,h,e){const c=e.cor,b=e.cor2,v='#d8322f',by=[63,55,45][s],rx=[10,11,12][s],ry=[10,13,15][s],hx=[42,43,44][s],hy=[48,35,22][s]+f,hr=[11,10.5,9.5][s];
    for(let i=0;i<3+s;i++){const L=[8,16,24][s],a=2.1+i*.28;P.parte([v,c,b][i%3],curva(40-3,by+ry*.5,3,40+Math.cos(a)*L*.8,by+ry*.5+L*.25,3.2,40+Math.cos(a)*L*1.25-3,Math.min(73,by+ry*.5+Math.sin(a)*L*.9+f),1.2))}
    asa(P,40+rx*.7,by-3,[.55,.9,1.35][s],f,v,1,.9);
    for(const d of[-3,4])P.parte('#e0a02a',[['l',40+d,by+ry*.7,40+d,73,1.6],['l',40+d-1,74,40+d+4,74,1.5]]);
    P.parte(c,[['e',40,by,rx,ry],['l',41,by-ry*.5,hx,hy+4,rx*.6,hr*.6]]);P.parte(b,[['e',42,by+1,rx*.55,ry*.62]]);
    asa(P,40-rx*.7,by-3,[.55,.9,1.35][s],f,v,1);
    for(let i=0;i<3;i++)P.parte([v,c,b][i],[['l',hx-2,hy-hr*.6,hx-8+i*5,hy-hr-4-s*2-(i===1?3:0)-(f&&i===1?1:0),2.8,1]]);
    P.parte(c,[['e',hx,hy,hr,hr*.9]]);bico(P,{hx,hy,hr,s:s*.4},'#f7c948');rostoLado(P,{hx:hx-1,hy,hr,s},h,{iris:'#8a2fc0'})},

  yeti(P,s,f,h,e){const c=e.cor,z=e.cor2;bipede(P,s,f,h,{pele:c,vol:1.35,pe:z,
    corpo:(P,A)=>{P.parte(claro(z,.35),[['e',40,A.by+1,A.bw*.55,A.bh*.55]]);for(const d of[-1,1])for(let i=0;i<3;i++)P.parte(c,[['p',40+d*(A.bw-3),A.by-4+i*6,40+d*(A.bw+3),A.by+2+i*6,40+d*(A.bw-4),A.by+3+i*6]])},
    cab:A=>[['e',40,A.hy,A.hr+2,A.hr],...[-2,-1,0,1,2].map(i=>['p',40+i*5-4,A.hy-A.hr*.6,40+i*6,A.hy-A.hr-5+Math.abs(i),40+i*5+4,A.hy-A.hr*.6]),...[-1,1].map(d=>['p',40+d*A.hr*.7,A.hy+1,40+d*(A.hr+6),A.hy+6,40+d*A.hr*.6,A.hy+A.hr*.8])],
    cabTras:(P,A)=>{if(s)for(const d of[-1,1])P.parte('#8a7a70',curva(40+d*A.hr*.7,A.hy-A.hr*.5,3,40+d*(A.hr+4),A.hy-A.hr*.8,2.4,40+d*(A.hr+4+s),A.hy-A.hr-3-s*2,1))},
    frente:(P,A,h)=>{P.parte(z,[['e',40,A.hy+1,A.hr*.78,A.hr*.68]]);doisOlhos(P,{...A,s:A.s===2?2:1,hr:A.hr},h,{iris:'#bfe8ff',dy:-3,sep:4});P.parte(escuro(z,.4),[['e',40.5,A.hy+3,2.4,1.6]],1);boca(P,40,A.hy+A.hr*.5,h,3);if(s)P.bloco(37,A.hy+A.hr*.5-1,2,2,'#ffffff').bloco(42,A.hy+A.hr*.5-1,2,2,'#ffffff');
      for(const[x,y]of[A.me,A.md])P.parte(z,[['e',x,y+2,3.4+s*.5,3]]);if(s===2)P.parte('#d8485a',[['l',29,A.hy+A.hr+1,51,A.hy+A.hr+1,2.6],['l',47,A.hy+A.hr+2,49,A.hy+A.hr+13,2.6]])}})},

  kitsune(P,s,f,h,e){const c=e.cor,b=e.cor2,n=[1,4,9][s];const Q=quadru(P,s,f,{pele:c,pe:'#4a2a24',
      tras:(P,Q)=>{const x=Q.bx-Q.rx*.7,y=Q.by-2,L=[13,20,30][s];for(let i=0;i<n;i++){const a=n===1?3.9:2.85+i*(2.15/(n-1)),q=(i+f)%2?1:-1,mx=x+Math.cos(a)*L*.55,my=y+Math.sin(a)*L*.55+q,tx=Math.max(4,x+Math.cos(a)*L+3),ty=y+Math.sin(a)*L*1.1+q;
        P.parte(i%2?claro(c,.12):c,curva(x,y,2.4,mx,my,3.6+s*.3,tx,ty,2));P.parte(b,[['l',mx+(tx-mx)*.6,my+(ty-my)*.6,tx,ty,2.8,1.4]])}},
      meio:(P,Q)=>P.parte(b,[['e',Q.bx+Q.rx*.7,Q.by,Q.rx*.32,Q.ry*.75]])});
    for(const d of[-1,1])P.parte(c,[['p',Q.hx+d*Q.hr*.2,Q.hy-Q.hr*.5,Q.hx+d*Q.hr*.85,Q.hy-Q.hr-7-s,Q.hx+d*Q.hr*.95,Q.hy-Q.hr*.1]]);
    P.parte(c,[['e',Q.hx,Q.hy,Q.hr,Q.hr*.84],['p',Q.hx-Q.hr-2,Q.hy+4,Q.hx-Q.hr*.7,Q.hy-4,Q.hx,Q.hy+Q.hr*.8]]);P.parte(b,[['e',Q.hx+2,Q.hy+Q.hr*.42,Q.hr*.72,Q.hr*.42]]);
    P.bloco(Q.hx+2,Q.hy+Q.hr*.2,3,2,TINTA);boca(P,Q.hx+3,Q.hy+Q.hr*.55,h,2);rostoLado(P,Q,h,{iris:'#ffd23f'});
    for(const d of[-1,0,1])P.bloco(Q.hx+1+d*2,Q.hy-Q.hr*.6-(d?0:1),1,3,'#d8322f');if(s)P.parte('#d8322f',[['l',Q.hx-Q.hr*.6,Q.hy+Q.hr*.95,Q.hx+Q.hr*.4,Q.hy+Q.hr*1.05,1.8],['e',Q.hx-1,Q.hy+Q.hr*1.2,2.4,2.4]])},

  kraken(P,s,f,h,e){const c=e.cor,b=e.cor2,hy=[52,43,32][s]+f,rx=[14,16,19][s],ry=[13,16,20][s],n=[4,6,8][s];
    for(let i=0;i<n;i++){const t=i/(n-1)*2-1,q=(i+f)%2,x0=40+t*rx*.75,x1=40+t*(rx+[5,9,13][s]),y1=70+q,x2=x1+Math.sign(t)*[3,5,6][s],up=(s===2&&(i===0||i===n-1))?28:[4,7,9][s];
      const cc=i%2?c:escuro(c,.12);P.parte(cc,curva(x0,hy+ry*.6,[3.5,4,4.6][s],x1,y1,[3,3.4,3.8][s],x2,y1-up,1.4));for(let j=1;j<4;j++)P.bloco(x0+(x1-x0)*j/4-1,hy+ry*.6+(y1-hy-ry*.6)*j/4+1,2,2,b)}
    P.parte(c,[['e',40,hy-3,rx,ry],['e',40,hy+ry*.45,rx*.85,ry*.5]]);
    for(const[x,y,r]of[[-.5,-.62,2.6],[-.1,-.82,1.8],[.45,-.6,2.2]])P.parte(b,[['e',40+x*rx,hy-3+y*ry,r+s*.4,r]],1);
    const g=2,k=[6,7,8][s];if(h==='ok'||h==='triste')for(const d of[-1,1])P.parte('#fff3c9',[['e',40+d*k+.5,hy+3,4.6,5]]);olho(P,40-k-1,hy,h,g,'#f0a92b');olho(P,40+k-2,hy,h,g,'#f0a92b');boca(P,40,hy+ry*.55,h,2);if(s<2){rubor(P,40-rx+2,hy+7);rubor(P,40+rx-5,hy+7)}},

  pegaso(P,s,f,h,e){const c=e.cor,m=e.cor2;const Q=quadru(P,s,f,{pele:c,pe:'#e8b53f',
      tras:(P,Q)=>{const x=Q.bx-Q.rx;P.parte(m,curva(x+3,Q.by-4,3.2,x-6,Q.by-1,4.8,x-8-f,Q.by+14,1.5));asa(P,Q.bx+4,Q.by-6,[.65,.95,1.6][s],f,'#c9d3e6',1,-.7)}});
    for(let i=0;i<4+s;i++){const t=i/(3+s);P.parte(i%2?claro(m,.18):m,[['e',Q.hx-Q.hr*.9-(Q.hx-Q.hr-Q.bx)*t*.5,Q.hy-Q.hr*.5+(Q.by-Q.hy)*t*.75,3.8+s*.6,4.2+s*.6]])}
    asa(P,Q.bx+1,Q.by-4,[.65,.95,1.6][s],f,'#ffffff',1);
    for(const d of[0,6])P.parte(c,[['p',Q.hx-6+d,Q.hy-Q.hr*.6,Q.hx-5+d,Q.hy-Q.hr-5,Q.hx-1+d,Q.hy-Q.hr*.7]]);
    P.parte(c,[['e',Q.hx,Q.hy,Q.hr,Q.hr*.88],['e',Q.hx+Q.hr*.6,Q.hy+Q.hr*.35,Q.hr*.62,Q.hr*.5]]);P.parte(m,[['e',Q.hx-1,Q.hy-Q.hr*.78,5,3.2]]);
    P.bloco(Q.hx+Q.hr,Q.hy+Q.hr*.25,1,2,escuro(c,.5));boca(P,Q.hx+Q.hr*.65,Q.hy+Q.hr*.55,h,2);olho(P,Q.hx-1,Q.hy-3,h,s===2?1:2,'#e8a92e');if(s<2)rubor(P,Q.hx-4,Q.hy+4)},

  leviata(P,s,f,h,e){const c=e.cor,b=e.cor2,hx=[45,48,54][s],hy=[50,39,24][s]+f,hr=[12,11,10.5][s],cr=(x,y,t)=>P.parte(b,[['p',x-3*t,y+2,x+f,y-6*t,x+4*t,y+2]]);
    if(s){cr(8,62-f,1.5);P.parte(c,curva(16,74,4,12,68,3,7,60-f,1.4));cr(24,[0,60,55][s]-1+f,1.2);P.parte(c,[['e',24,73,[0,9,11][s],[0,13,18][s]]]);P.parte(escuro(c,.3),[['e',24,76,[0,4,5][s],[0,9,12][s]]],1)}
    else{cr(16,60-f,1.3);P.parte(c,curva(34,72,7,24,71,5,16,62-f,1.6))}
    const q=s===2?curva(42,74,9,40,56,8.5,43,40,8,hx-2,hy+5,7.5):s?curva(42,74,8.5,41,58,8,hx-2,hy+5,7.5):curva(40,71,9,hx-2,hy+7,8.5);
    for(let i=0;i<2+s*2;i++){const k=q[Math.min(q.length-1,Math.floor(i/2))],t=(i%2)/2;cr(k[1]+(k[3]-k[1])*t-7,k[2]+(k[4]-k[2])*t,1.1)}
    P.parte(c,q);for(const k of q)for(let i=0;i<3;i++)P.bloco(k[1]+(k[3]-k[1])*i/3+2,k[2]+(k[4]-k[2])*i/3,5,2,b);
    if(s)P.parte(claro(b,.1),[['p',44,62,56,58+f*2,60,68+f*2,46,70]]);
    for(const d of[-1,1])P.parte(b,[['p',hx+d*hr*.55,hy-4,hx+d*(hr+7+s),hy-9+f,hx+d*(hr+4),hy,hx+d*(hr+6),hy+6,hx+d*hr*.5,hy+5]]);
    P.parte(c,[['e',hx,hy,hr,hr*.82],['e',hx+1,hy+hr*.42,hr*.9,hr*.52]]);P.parte(b,[['p',hx-3,hy-hr*.6,hx,hy-hr-4-s*2,hx+4,hy-hr*.6]]);if(s)for(const d of[-1,1])P.parte('#f0ead8',curva(hx+d*5,hy-hr*.6,2.2,hx+d*8,hy-hr-1,1.6,hx+d*7,hy-hr-3-s*2,.8));
    const g=s===2?1:2;olho(P,hx-8,hy-3,h,g,'#ffd93b');olho(P,hx+5,hy-3,h,g,'#ffd93b');boca(P,hx,hy+hr*.5,h,4);if(s)P.bloco(hx-4,hy+hr*.5+1,1,2,'#fff').bloco(hx+4,hy+hr*.5+1,1,2,'#fff');if(s<2){rubor(P,hx-hr+1,hy+4);rubor(P,hx+hr-4,hy+4)}},

  quimera(P,s,f,h,e){const c=e.cor,m=e.cor2,v='#5fa04a',g='#e9e0d0';const Q=quadru(P,s,f,{pele:c,pe:c,
      tras:(P,Q)=>{const x=Q.bx-Q.rx,y=Q.by-[14,20,28][s]+f;P.parte(v,curva(x+4,Q.by,3,x-5,Q.by-3,2.8,x-7,Q.by-12,2.6,x-3,y,2.4));P.parte(claro(v,.1),[['e',x-1,y-1,4.2+s*.4,3.2+s*.3]]);P.bloco(x+1,y-3,1,2,'#ffe45e').bloco(x+4,y,2,1,'#e0355a');
        if(s){const X=Q.bx-2,Y=Q.by-[0,17,22][s]-f;P.parte(g,[['l',Q.bx,Q.by-3,X,Y+3,5,3.6]]);for(const d of[-1,1])P.parte('#7a6a5a',curva(X+d*2,Y-4,2,X+d*4-3,Y-9-s,1.6,X+d*4-7,Y-9-s*2,.8));P.parte(g,[['p',X-4,Y-1,X-11,Y+1,X-5,Y+3]]);P.parte(g,[['e',X,Y,5.6,5],['e',X+4,Y+2,4,3]]);P.parte(g,[['p',X+3,Y+4,X+5,Y+10,X+7,Y+4]]);if(h==='dorme')P.bloco(X,Y,3,1,TINTA);else P.bloco(X,Y-2,2,3,TINTA).ponto(X,Y-2,'#fff');P.bloco(X+7,Y+1,1,1,TINTA)}}});
    const w=Q.hr;for(let i=0;i<11;i++){const a=i/11*6.283+.2;P.parte(i%2?m:claro(m,.14),[['e',Q.hx+Math.cos(a)*w*.95-1,Q.hy+1+Math.sin(a)*w*.9,4.6+s*.4,4.6+s*.4]])}
    for(const d of[-1,1])P.parte(c,[['e',Q.hx+d*w*.66,Q.hy-w*.7,3.4,3.2]]);P.parte(c,[['e',Q.hx,Q.hy,w*.88,w*.8]]);P.parte(claro(c,.4),[['e',Q.hx+2,Q.hy+w*.42,w*.52,w*.36]]);P.bloco(Q.hx,Q.hy+w*.14,4,2,TINTA);
    rostoLado(P,Q,h,{iris:'#ff8a3b'});boca(P,Q.hx+2,Q.hy+w*.5,h,3);if(s)P.bloco(Q.hx-1,Q.hy+w*.5+1,1,2,'#fff').bloco(Q.hx+5,Q.hy+w*.5+1,1,2,'#fff')},

  harpia(P,s,f,h,e){   // mulher-pássaro grega: rosto, colo e cintura de gente; asas no lugar dos braços; coxas de pena e garras
    const c=e.cor,b=e.cor2,pele='#e6b48e',cab='#46304f',v='#f3ead6',o='#e8b53f',x=40,hy=[47,35,18][s]+f,hr=[13,11.5,9][s],om=[60,49,31][s],ci=[64,57,42][s],qd=[67,62,50][s],w=[7,8,9.5][s];
    for(const t of[-1,1,0])P.parte(t?c:b,[['l',x+t*2,qd,x+t*[7,10,12][s],Math.min(72,qd+[5,9,16][s]),3,1.8]]);
    for(const d of[-1,1])asa(P,x+d*w*.8,om+[3,4,7][s],[.95,1.15,1.6][s],f,c,1,d);
    P.parte(cab,s===2?[['e',x,hy,hr+2.5,hr+2],['l',x-7,hy+4,x-12-f,ci+2,4.5,1.6],['l',x+7,hy+4,x+12-f,ci,4.5,1.6]]:[['e',x,hy+1,hr+2.5,hr+1.5],['l',x-hr+1,hy+4,x-hr-2-f,om+[2,8][s],4,1.6],['l',x+hr-1,hy+4,x+hr+2-f,om+[1,7][s],4,1.6]]);
    for(const d of[-1,1]){const p=x+d*[4,4.5,5.5][s];P.parte(o,[['l',p,qd+3,p,73,1.7],['l',p-3.5,74,p+4,74,1.4]]);P.bloco(p-4,75,1,1,'#3a2a38').bloco(p,75,1,1,'#3a2a38').bloco(p+4,75,1,1,'#3a2a38');
      P.parte(c,[['e',p,qd+[2,3,6][s],[4,4.6,5.6][s],[4,5.5,10][s]]]);for(let k=0;k<1+s;k++)P.parte(claro(c,.25),[['e',p,qd+k*5,2.4,1.8]],1)}
    P.parte(pele,[['l',x,hy+hr*.6,x,om+2,[3,3,3][s],[4,4,4.5][s]],['l',x-w*.7,om+1,x+w*.7,om+1,[2.6,3,3.6][s]]]);
    P.parte(v,[['p',x-w,om+[2,3,4][s],x+w,om+[2,3,4][s],x+w*.66,ci,x+w*1.12,qd+[3,4,7][s],x,qd+[5,6,11][s],x-w*1.12,qd+[3,4,7][s],x-w*.66,ci]]);
    P.bloco(x-w*.66,ci-1,w*1.32+1,2,o);if(s)for(let k=0;k<=8;k++)P.bloco(x-w*.75+k*w*.16,om+2+k*(ci-om-3)/8,2,1,o);
    P.parte(pele,[['e',x,hy+1,hr*.9,hr*.86]]);P.parte(cab,[['p',x-hr*.95,hy+1,x-hr*.8,hy-hr*.8,x,hy-hr*1.05,x+hr*.8,hy-hr*.8,x+hr*.95,hy+1,x+hr*.6,hy-hr*.35,x+1,hy-hr*.5,x-hr*.6,hy-hr*.35]]);
    P.bloco(x-hr*.8,hy-hr*.62,hr*1.6+1,2,o);
    const A={x,hy:hy+1,hr,s};doisOlhos(P,A,h,{iris:'#e8a92e',dy:-1,sep:s===2?4:5});if(h==='ok')for(const d of[-1,1])P.ponto(x+d*(s===2?6:9),hy-(s===2?1:0),TINTA);P.bloco(x-1,hy+hr*.6,3,1,'#b8475a');if(h!=='ok')boca(P,x,hy+hr*.6,h,2)},

  hipocampo(P,s,f,h,e){const c=e.cor,b=e.cor2,hx=[48,50,54][s],hy=[47,35,22][s]+f,hr=[12,11,10][s],by=[62,56,50][s],bx=[38,38,40][s];
    const q=s?curva(bx-2,by+4,[0,10,12][s],bx-8,by+14,[0,8,9.5][s],bx-18,72,6.5,14,66,5,13,55-s*3,3.6,20,50-s*3,2.6):curva(36,66,9,25,71,6,16,65,4,17,57,2.6);const T=q[q.length-1],tx=T[3],ty=T[4]+f;
    P.parte(b,[['p',tx-2,ty+2,tx+3,ty-9-s*2,tx+6,ty-2,tx+13+s,ty-3,tx+6,ty+5]]);P.parte(c,q);for(let i=0;i<q.length*2;i++){const k=q[i>>1],t=(i%2)/2+.2;P.bloco(k[1]+(k[3]-k[1])*t,k[2]+(k[4]-k[2])*t,3,1,claro(c,.45))}
    P.parte(b,[['p',bx-9,by-4,bx-19-s*2,by-9+f*2,bx-16-s,by+1,bx-19,by+7,bx-7,by+5]]);
    P.parte(c,[['e',bx,by,[11,12,14][s],[9,11,13][s]],['l',bx+4,by-3,hx-3,hy+4,[8,8,9][s],hr*.65]]);P.parte(claro(c,.35),[['e',bx+5,by+3,[5,6,7][s],[5,7,8][s]]]);
    for(const[d,k]of[[2,0],[9,1]]){const X=bx+d,L=[7,10,14][s],u=(f^k)?2:0;P.parte(k?c:escuro(c,.15),[['l',X,by+6,X+7,by+6+L*.6-u,3+s*.4,2.6],['l',X+7,by+6+L*.6-u,X+4,by+6+L-u,2.6,2]]);P.parte(b,[['p',X+2,by+5+L-u,X-1,by+10+L-u,X+9,by+9+L-u,X+6,by+4+L-u]])}
    for(let i=0;i<4+s;i++){const t=i/(3+s);P.parte(i%2?b:claro(b,.2),[['p',hx-hr*.6-(hx-hr-bx)*t*.5,hy-hr*.7+(by-hy)*t*.7,hx-hr*1.5-(hx-hr-bx)*t*.6,hy-hr*.9+(by-hy)*t*.75+f,hx-hr*.7-(hx-hr-bx)*t*.6,hy+3+(by-hy)*t*.8]])}
    P.parte(b,[['p',hx-5,hy-hr*.5,hx-8,hy-hr-7,hx,hy-hr*.7]]);P.parte(c,[['e',hx,hy,hr,hr*.88],['e',hx+hr*.6,hy+hr*.35,hr*.62,hr*.5]]);
    P.bloco(hx+hr,hy+hr*.25,1,2,escuro(c,.5));boca(P,hx+hr*.65,hy+hr*.55,h,2);olho(P,hx-1,hy-3,h,s===2?1:2,'#ffd93b');if(s<2)rubor(P,hx-4,hy+4)},

  satiro(P,s,f,h,e){const c=e.cor,pele=e.cor2,cab='#5b3622';bipede(P,s,f,h,{pele,vol:.95,calca:c,pe:'#33241f',
    tras:(P,A)=>P.parte(c,[['l',40-A.bw*.7,A.by+A.bh*.5,40-A.bw-5,A.by+A.bh*.2+f,3,1.6]]),
    corpo:(P,A)=>{P.parte(c,[['e',40,A.by+A.bh*.65,A.bw*.95,A.bh*.45]]);for(const d of[-1,0,1])P.parte(claro(c,.12),[['p',40+d*5-3,A.by+A.bh*.4,40+d*5,A.by+A.bh*.95,40+d*5+3,A.by+A.bh*.4]]);if(s)P.parte('#5f9a48',[['l',40-A.bw*.75,A.by-A.bh*.5,40+A.bw*.6,A.by+A.bh*.25,1.6]])},
    cabTras:(P,A)=>{for(const d of[-1,1]){P.parte(pele,[['p',40+d*A.hr*.75,A.hy-3,40+d*(A.hr+8),A.hy-1-f,40+d*A.hr*.75,A.hy+5]]);const x=40+d*A.hr*.5,y=A.hy-A.hr*.7;P.parte('#d9c49a',curva(x,y,2.8,x+d*3,y-5-s*2,2.4,x+d*(7+s*2),y-6-s*2,1.8,x+d*(8+s*2),y-2-s,.9))}},
    frente:(P,A,h)=>{const r=A.hr;for(const[a,b,w]of[[-.55,-.62,.42],[.55,-.62,.42],[0,-.78,.48]])P.parte(cab,[['e',40+a*r,A.hy+b*r,w*r,.36*r]]);for(const a of[-.6,-.2,.2,.6])P.parte('#6fae4a',[['e',40+a*r,A.hy-r*.48,2.4,1.6]]);
      if(s)P.parte(cab,[['p',40-r*.4,A.hy+r*.68,40,A.hy+r+4+s*2,40+r*.4,A.hy+r*.68]]);doisOlhos(P,A,h,{iris:'#5f9a48',dy:-1});P.bloco(39,A.hy+r*.3,3,1,escuro(pele,.3));boca(P,40,A.hy+r*.55,h,3);
      if(s===2){const[x,y]=A.md;for(let i=0;i<5;i++)P.parte(i%2?'#e2bd72':'#c99a4e',[['l',x-4+i*3,y-6,x-4+i*3,y+7-i*2,1.5]]);P.bloco(x-6,y-3,15,2,'#8a4a2a')}}})},
};

const cache = {};
// fase: 0 ovo, 1 filhote, 2 jovem, 3 adulta · humor: ok, triste, dorme, feliz · f: quadro 0/1
function criatura(id, fase, humor='ok', f=0, enc=0) {
  const k=[id,fase,humor,f,enc?1:0].join();
  if(cache[k])return cache[k];
  const e=esp(id),P=new Px(84,82);
  if(!fase){
    P.parte(claro(e.cor,.35),[['e',42,56,17,20],['e',42,49,13.5,18]]);const m=P.g.slice();
    const manchas=[[33,46,5,4],[49,41,4,3.4],[46,58,6,4.6],[31,63,4.5,3.6],[56,66,4,3],[40,34,3,2.4],[42,71,4,2.6]];
    for(const[x,y,a,b]of manchas)P.parte(e.cor,[['e',x,y,a,b]]);P.g.forEach((v,i)=>{if(v&&!m[i])P.g[i]=null});
    if(f){for(const[x,y]of[[36,50],[37,51],[38,50],[39,49],[40,50],[41,51],[42,52],[43,51],[44,50],[45,51],[46,52],[47,51],[48,50]])P.bloco(x,y,1,2,TINTA)}
  } else { const Z=new Px(84,82); const g=Z.parte.bind(Z); D[id](Z,fase-1,f,humor,e); P.g=Z.g; }
  if(enc)P.g=P.g.map(c=>c&&corEncantada(id,c));
  return cache[k]=P.contorno().tela();
}
function comida(id){const k='c'+id;if(cache[k])return cache[k];const P=new Px(20,20);
  ({peixe(){P.parte('#4fa8d8',[['e',9,10,6.5,4],['p',13,10,18,5,18,15]]);P.bloco(5,9,2,2,TINTA)},
    carne(){P.parte('#f4ecd8',[['l',12,12,16,16,1.8],['e',17,15,2,2],['e',15,17,2,2]]);P.parte('#c4573f',[['e',8,8,6.5,6]])},
    fruta(){P.parte('#d8383f',[['e',7.5,11.5,5,5.5],['e',12,11.5,5,5.5]]);P.bloco(10,3,1,4,'#5b3a22');P.parte('#6fb04a',[['e',13.5,4.5,3,1.8]])},
    cogumelo(){P.parte('#f4e8d0',[['l',10,11,10,16,2.8]]);P.parte('#d1493f',[['p',2,11,4,5,10,2,16,5,18,11]]);P.bloco(6,6,2,2,'#fff').bloco(12,5,2,2,'#fff').bloco(10,9,2,1,'#fff')},
    pao(){P.parte('#d99a4e',[['e',10,11,8,5.5]]);for(const x of[6,10,14])P.bloco(x,7,1,4,'#fbe0a6')},
    mel(){P.parte('#f0a92b',[['e',10,12,6.5,5.5]]);P.parte('#a8713f',[['l',5,6,15,6,1.8]]);P.bloco(6,10,8,3,'#fff0c0')}})[id]();
  return cache[k]=P.contorno().tela()}
