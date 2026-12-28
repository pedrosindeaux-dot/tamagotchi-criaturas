/* Contas do site: conversa com /api e a janela "Conta". O jogo em si não depende daqui. */
const NO_SITE=/^https?:$/.test(location.protocol)&&!window.claude&&!/claude/.test(location.hostname);
const Conta=(()=>{
const $=i=>document.getElementById(i), txt=(i,t)=>{$(i).textContent=t};
let conta=null,existe=false,J=null,versao=0,fila=Promise.resolve();
const ERROS={email:'Confira o email: parece que falta alguma parte.',nome:'Escreva seu nome ou apelido.',existe:'Já existe uma conta com esse email. Use “Entrar”.',entrada:'Email ou senha não conferem.',senha:'A senha atual não confere.',codigo:'Email ou código não conferem. Cada código só vale uma vez.',entre:'Sua entrada venceu. Entre de novo.',curta:'A senha precisa de pelo menos 8 caracteres.',rede:'Sem conexão. Confira a internet e tente de novo.'};
const explicar=e=>e.erro==='espere'?'Foram muitas tentativas. Espere '+e.minutos+' min e tente de novo.':ERROS[e.erro]||'Algo deu errado aqui. Tente de novo daqui a pouco.';

async function api(metodo,caminho,corpo){let r;const b=corpo&&JSON.stringify(corpo);
  try{r=await fetch('/api/'+caminho,{method:metodo,credentials:'same-origin',cache:'no-store',headers:b?{'Content-Type':'application/json'}:{},body:b,keepalive:!!b&&document.hidden&&b.length<6e4,signal:AbortSignal.timeout?.(15000)})}catch{throw{erro:'rede',status:0}}
  let d;try{d=await r.json()}catch{throw{erro:r.status>=500?'servidor':'semapi',status:r.status}}
  if(!r.ok)throw{...d,status:r.status};return d}
// A senha não sai do aparelho: o que vai para o servidor é o resultado de 600 mil voltas sobre ela.
async function provar(email,senha){if([...senha].length<8)throw{erro:'curta'};const t=new TextEncoder(),k=await crypto.subtle.importKey('raw',t.encode(senha.normalize('NFKC')),'PBKDF2',false,['deriveBits']);
  const b=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:6e5,salt:t.encode('floresta-mitica:'+email.trim().toLowerCase())},k,256);return Array.from(new Uint8Array(b),x=>x.toString(16).padStart(2,'0')).join('')}

/* ---------- janela ---------- */
const VISTAS=['entrar','criar','recuperar','codigo','minha','confirma'];let acao='',depoisDoCodigo='minha';
function ver(v){for(const x of VISTAS)$('ct-'+x).hidden=x!==v;for(const e of $('d-conta').querySelectorAll('.erro'))e.textContent='';for(const i of $('d-conta').querySelectorAll('input[name=senha],input[name=nova]')){i.value='';i.type='password'}for(const c of $('d-conta').querySelectorAll('input[type=checkbox]'))c.checked=false;
  if(v==='minha'){txt('ct-nome',conta.nome);txt('ct-email',conta.email)}
  $('d-conta').setAttribute('aria-labelledby','ct-t-'+v);if(!$('d-conta').open)$('d-conta').showModal();$('d-conta').scrollTop=0}
const abrir=v=>ver(v||(conta?'minha':'entrar'));
function mostrarCodigo(c){txt('ct-chave',c);txt('ct-dono',conta.email);txt('ct-copiado','');ver('codigo')}
function botao(){$('t-conta').hidden=!existe;txt('t-conta-t',conta?'Conta':'Entrar');$('t-conta').setAttribute('aria-label',conta?'Minha conta':'Entrar ou criar conta')}
const passar=(de,para)=>{const v=$('ct-'+de).elements.email?.value;if(v&&$('ct-'+para).elements.email)$('ct-'+para).elements.email.value=v;ver(para)};
function formulario(v,f){const form=$('ct-'+v),b=form.querySelector('.forte');form.onsubmit=async ev=>{ev.preventDefault();if(b.disabled)return;const e=form.querySelector('.erro'),t=b.textContent,c=form.elements;e.textContent='';b.disabled=true;b.textContent='Um instante…';
  try{await f(c)}catch(x){if(x.erro===undefined)console.error(x);e.textContent=explicar(x);if(x.erro==='entre'&&conta)J.caiu()}b.disabled=false;b.textContent=t}}
function dentro(r){conta=r.conta;versao=r.versao;existe=true;botao()}

function ligar(jogo){J=jogo;if(!NO_SITE)return;
  $('t-conta').onclick=()=>{if(!J.ocupado())abrir()};$('b-criar').onclick=()=>abrir('criar');
  for(const b of $('d-conta').querySelectorAll('[data-para]'))b.onclick=()=>passar(b.closest('form').id.slice(3),b.dataset.para);
  for(const c of $('d-conta').querySelectorAll('input[type=checkbox]'))c.onchange=()=>{for(const i of c.closest('form').querySelectorAll('input[name=senha],input[name=nova]'))i.type=c.checked?'text':'password'};
  $('d-conta').addEventListener('cancel',e=>{if(!$('ct-codigo').hidden)e.preventDefault()});
  formulario('entrar',async c=>{const email=c.email.value,p=await provar(email,c.senha.value);const r=await api('POST','entrar',{email,prova:p});dentro(r);J.entrou(r);$('d-conta').close()});
  formulario('criar',async c=>{const email=c.email.value,p=await provar(email,c.senha.value);const r=await api('POST','criar',{nome:c.nome.value,email,prova:p,jogo:J.atual()});dentro(r);J.criou(r);mostrarCodigo(r.codigo)});
  formulario('recuperar',async c=>{const email=c.email.value,p=await provar(email,c.nova.value);const r=await api('POST','recuperar',{email,codigo:c.codigo.value,prova:p});c.codigo.value='';dentro(r);J.entrou(r);mostrarCodigo(r.codigo)});
  $('ct-copiar').onclick=async()=>{try{await navigator.clipboard.writeText('Floresta Mítica\nEmail: '+conta.email+'\nCódigo de recuperação: '+$('ct-chave').textContent);txt('ct-copiado','Copiado. Cole em um lugar seguro, como suas notas.')}catch{getSelection().selectAllChildren($('ct-chave'));txt('ct-copiado','Não deu para copiar sozinho. O código está selecionado: copie por aqui.')}};
  $('ct-guardei').onclick=()=>{txt('ct-chave','');$('d-conta').close()};
  const pedir=(a,titulo,texto,bt,nova)=>{acao=a;ver('confirma');txt('ct-t-confirma',titulo);txt('ct-porque',texto);$('ct-confirma').querySelector('.forte').textContent=bt;$('ct-nova').hidden=!nova;$('ct-nova').querySelector('input').required=nova;$('ct-confirma').elements.email.value=conta.email};
  $('ct-trocar').onclick=()=>pedir('senha','Trocar a senha','Os outros aparelhos vão precisar entrar de novo.','Trocar a senha',true);
  $('ct-novo').onclick=()=>pedir('codigo','Novo código de recuperação','O código antigo deixa de valer.','Gerar o código',false);
  $('ct-apagar').onclick=()=>pedir('apagar','Apagar a conta','Sua conta, suas criaturas e sua floresta somem para sempre. Não dá para desfazer.','Apagar tudo',false);
  formulario('confirma',async c=>{const p=await provar(conta.email,c.senha.value);
    if(acao==='senha'){await api('POST','senha',{prova:p,nova:await provar(conta.email,c.nova.value)});ver('minha');txt('ct-ok','Senha trocada.')}
    else if(acao==='codigo')mostrarCodigo((await api('POST','codigo',{prova:p})).codigo);
    else{await api('POST','apagar',{prova:p});conta=null;botao();J.saiu();$('d-conta').close()}});
  $('ct-sair').onclick=async()=>{const b=$('ct-sair');b.disabled=true;txt('ct-ok','Salvando antes de sair…');try{if(!await J.descarregar())throw 0;await api('POST','sair',{});conta=null;botao();J.saiu();$('d-conta').close();txt('ct-ok','')}catch{txt('ct-ok','Não deu para salvar seu progresso agora, então você continua na conta. Confira a internet e tente de novo.')}b.disabled=false}}

return{ligar,abrir,get conta(){return conta},get existe(){return existe},
  // null: ninguém entrou
  async buscar(){const r=await api('GET','eu');existe=true;if(!r.conta){conta=null;botao();return null}conta=r.conta;botao();return r},
  aceitar(v){versao=v},sair(){conta=null;botao()},
  async gravar(jogo){const r=await api('PUT','jogo',{conta:conta.id,jogo,versao});versao=r.versao}}})();

/* ---------- levar o progresso de um lugar para outro, dentro de um link ---------- */
const Progresso={
  async ler(fluxo,max){const r=fluxo.getReader(),p=[];let n=0;for(;;){const{done,value}=await r.read();if(done)break;if((n+=value.length)>max){r.cancel();throw 0}p.push(value)}return new Uint8Array(await new Blob(p).arrayBuffer())},
  async guardar(S){const b=await this.ler(new Blob([JSON.stringify(S)]).stream().pipeThrough(new CompressionStream('deflate-raw')),1e6);let t='';for(const x of b)t+=String.fromCharCode(x);return'progresso-'+btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
  // devolve null se o link veio cortado ou com algo que o jogo não conhece
  async abrir(t){try{const m=String(t).match(/progresso-([\w-]+)/),b=Uint8Array.from(atob(m[1].replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
    const s=JSON.parse(new TextDecoder().decode(await this.ler(new Blob([b]).stream().pipeThrough(new DecompressionStream('deflate-raw')),3e5)));return this.valido(s)?s:null}catch{return null}},
  valido(s){const mora=c=>c&&ESPECIES.some(e=>e.id===c.sp)&&typeof(c.nome??'')==='string',num=v=>Number.isFinite(v);
    return s?.v===1&&num(s.agora)&&typeof(s.fazendaNome??'')==='string'&&(s.enfeites??[]).every(e=>ENFEITES.some(x=>x.id===e?.t)&&num(e.x)&&num(e.z)&&num(e.r??0))&&(s.pedidos==null||Array.isArray(s.pedidos.l))&&[s.guardados,s.album,s.recordes].every(o=>o==null||typeof o==='object')&&num(s.atos)&&num(s.sorteios)&&Array.isArray(s.fazenda)&&s.fazenda.every(c=>mora(c)&&num(c.chegou))&&Array.isArray(s.saco)&&s.saco.every(x=>typeof x==='string'&&ESPECIES.some(e=>e.id===x.replace('*','')))&&(s.pet===null||mora(s.pet)&&[0,1,2,3].includes(s.pet.fase)&&['comida','limpeza','alegria','energia','calor','estrelas','ultima'].every(k=>num(s.pet[k])))}};
