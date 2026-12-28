// Joga uma partida inteira no navegador, adiantando o relógio.
const {chromium,devices}=require('playwright'),path=require('path'),SA=process.argv[2]||'.';const a=require('assert');
(async()=>{const b=await chromium.launch({args:['--use-gl=swiftshader','--enable-webgl','--ignore-gpu-blocklist','--enable-unsafe-swiftshader']}),c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1}),p=await c.newPage();const erros=[];p.on('pageerror',e=>erros.push(e.message));
await p.clock.install({time:new Date(2026,11,20,10)});const L=SA+'/tres/package',lib={js:'/build/three.min.js',oc:'/examples/js/controls/OrbitControls.js'};let sem3d=false;await p.route(/jsdelivr|unpkg|googleapis/,r=>{const u=r.request().url();if(sem3d||!/three@/.test(u))return r.abort();r.fulfill({path:L+(u.includes('Orbit')?lib.oc:lib.js),contentType:'text/javascript'})});
const url='file://'+path.resolve(__dirname,'../jogo/index.html');
const foto=n=>p.screenshot({path:SA+'/'+n+'.png'}),anda=ms=>p.clock.runFor(ms),est=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('fazenda-mitica-v1')));
await p.goto(url);await anda(500);await foto('t1');await p.click('#girar');await anda(300);
const sp=(await est()).pet.sp;await p.reload();await anda(500);a.equal((await est()).pet.sp,sp,'recarregar mudou a sorte');
await foto('t2');const aquece=async()=>{for(let i=0;i<16;i++)if(await p.isVisible('#b-aquecer'))await p.click('#b-aquecer');await anda(300)};await aquece();
await anda(7000);await foto('t3');
const cuida=async()=>{if(await p.isVisible('#b-remedio')){await p.click('#b-remedio');await anda(100)}if((await p.textContent('#b-dormir')).includes('Acordar'))await p.click('#b-dormir');await anda(200);
 if(!await p.isEnabled('#b-comida'))return;await p.click('#b-comida');for(let i=0;i<5;i++)if(await p.isVisible('#c-pao'))await p.click('#c-pao');
 for(let i=0;i<14;i++)if(await p.isEnabled('#b-banho').catch(()=>0)&&await p.isVisible('#b-banho'))await p.click('#b-banho');for(let i=0;i<11;i++)if(await p.isVisible('#b-carinho')&&await p.isEnabled('#b-carinho'))await p.click('#b-carinho')};
await cuida();await p.click('#b-brincar');await anda(6000);await foto('t4');await anda(23500);a.ok(await p.isEnabled('#b-comida'),'minijogo não terminou');
let h=0;for(;h<40&&!await p.isVisible('#levar');h++){if(await p.isEnabled('#b-dormir'))await p.click('#b-dormir');if(!h)await anda(500),await foto('t5');await p.clock.fastForward(4*3600e3);await anda(1500);await cuida();await anda(300);a.ok((await est()).pet)}
console.log('visitas de 4 em 4 h até a fase adulta:',h);await anda(1000);await foto('t6');
await p.click('#levar');await anda(1500);await foto('t7');a.equal((await est()).fazenda.length,1);
await p.click('#mostrar');const link=await p.inputValue('#s-link');await p.fill('#s-nome','Sítio <b>Zé</b>');const link2=await p.inputValue('#s-link');a.notEqual(link,link2);await p.click('#d-mostrar .fechar');
await p.click('#nova');await anda(300);await p.click('#girar');await anda(7000);await foto('t8');await p.fill('#r-campo','<i>Lia</i>');await p.click('#f-nome button');await anda(300);a.equal(await p.textContent('#nome-txt'),'<i>Lia</i>');
// visita por link, com fazenda cheia
const cod=await p.evaluate(()=>codificar({fazendaNome:'Sítio do Zé',fazenda:ESPECIES.map(e=>({sp:e.id,nome:e.nome,chegou:Date.now()}))}));
await p.goto('about:blank');await p.goto(url+'#'+cod);await anda(1200);a.equal(await p.textContent('#f-titulo'),'Sítio do Zé');await foto('t9');console.log('tamanho do link:',cod.length);
await p.click('#voltar');await anda(300);a.equal(await p.textContent('#f-titulo'),'Sítio <b>Zé</b>');a.equal((await est()).fazenda.length,1);
await p.click('#visitar');await p.fill('#v-codigo','nada');await p.click('#f-visita .forte');a.match(await p.textContent('#v-erro'),/não abre/);
await p.setViewportSize({width:360,height:640});a.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=360),'página larga');
await p.setViewportSize({width:1280,height:800});await p.goto('about:blank');await p.goto(url+'#'+cod);await anda(1200);a.ok(await p.isVisible('#cena'),'3D não abriu');await foto('t10');await p.click('#moradores button:nth-child(14)');await anda(2500);await foto('t12');
const r=await p.locator('#cena').boundingBox();await p.mouse.move(700,400);await p.mouse.down();await p.mouse.move(900,420,{steps:4});await p.mouse.up();await anda(300);a.ok(!await p.isVisible('#d-morador'),'arrastar abriu ficha');
const alvo=await p.evaluate(()=>{for(let y=150;y<700;y+=20)for(let x=300;x<1000;x+=20)if(Fazenda3D.tocar(x,y))return[x,y]});a.ok(alvo,'nenhuma criatura na tela');await p.mouse.click(...alvo);await anda(200);a.ok(await p.isVisible('#d-morador'),'toque não abriu ficha');a.match(await p.textContent('#m-agora'),/Agora: /);await p.click('#d-morador .fechar');
await p.click('#t-cuidar');await anda(500);await foto('t11');
sem3d=true;await p.goto('about:blank');await p.goto(url+'#'+cod);await anda(1500);a.ok(await p.isVisible('#campo'),'reserva 2D não abriu');await foto('t13');
a.deepEqual(erros,[]);console.log('tudo certo');await b.close()})().catch(e=>{console.error('FALHOU',e.message);process.exit(1)})
