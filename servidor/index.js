// Contas e progresso. Só atende /api/*; o jogo é servido direto da pasta jogo/.
const DIA = 864e5, SESSAO = 90 * DIA, JANELA = 15 * 6e4, MAX_JOGO = 300_000;
const COOKIE = '__Host-sessao', LETRAS = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';

class Recusa extends Error { constructor(status, erro, extra) { super(erro); Object.assign(this, {status, erro, extra}); } }
const hex = b => Array.from(new Uint8Array(b), x => x.toString(16).padStart(2, '0')).join('');
const acaso = n => hex(crypto.getRandomValues(new Uint8Array(n)));
const resumo = async t => hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)));
// os dois lados são sempre resumos de 64 letras
const igual = (a, b) => { const e = new TextEncoder(), x = e.encode(a), y = e.encode(b); return x.length === y.length && crypto.subtle.timingSafeEqual(x, y); };
const novoCodigo = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), x => LETRAS[x & 31]).join('').replace(/(.{4})(?=.)/g, '$1-');
const lerCodigo = t => String(t ?? '').toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');

const responder = (corpo, status = 200, cookie) => {
  const h = new Headers({'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff'});
  if (cookie !== undefined) h.append('Set-Cookie', `${COOKIE}=${cookie}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${cookie ? SESSAO / 1000 : 0}`);
  return new Response(JSON.stringify(corpo), {status, headers: h});
};

async function corpo(req) {
  if (!/^application\/json\b/i.test(req.headers.get('Content-Type') ?? '')) throw new Recusa(415, 'formato');
  if (+(req.headers.get('Content-Length') ?? 0) > MAX_JOGO * 2) throw new Recusa(413, 'grande');
  // lê aos poucos e para no limite, mesmo que o tamanho declarado seja falso
  const r = req.body?.getReader(), partes = []; let n = 0;
  while (r) { const {done, value} = await r.read(); if (done) break; if ((n += value.length) > MAX_JOGO * 2) { await r.cancel(); throw new Recusa(413, 'grande'); } partes.push(value); }
  try { const v = JSON.parse(await new Blob(partes).text()); if (v && typeof v === 'object') return v; } catch {}
  throw new Recusa(400, 'formato');
}
const pedirEmail = v => { const e = String(v ?? '').trim().toLowerCase(); if (e.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e)) throw new Recusa(400, 'email'); return e; };
const pedirProva = v => { if (typeof v !== 'string' || !/^[0-9a-f]{64}$/.test(v)) throw new Recusa(400, 'formato'); return v; };
const pedirNome = v => { const n = Array.from(String(v ?? '').replace(/[\p{Cc}\p{Cf}]/gu, ' ').trim()).slice(0, 20).join(''); if (!n) throw new Recusa(400, 'nome'); return n; };
function pedirJogo(v) {
  if (typeof v !== 'string' || v.length > MAX_JOGO) throw new Recusa(413, 'grande');
  try { const s = JSON.parse(v); if (s?.v === 1 && Array.isArray(s.fazenda)) return v; } catch {}
  throw new Recusa(400, 'formato');
}

// Conta antes de conferir, para pedidos simultâneos não passarem do limite.
async function limitar(env, regras) {
  const agora = Date.now(), r = await env.DB.batch(regras.map(([chave]) => env.DB.prepare(
    `INSERT INTO tentativas (chave, n, vence) VALUES (?1, 1, ?2)
     ON CONFLICT(chave) DO UPDATE SET n = CASE WHEN vence < ?3 THEN 1 ELSE n + 1 END, vence = CASE WHEN vence < ?3 THEN ?2 ELSE vence END
     RETURNING n, vence`).bind(chave, agora + JANELA, agora)));
  let espera = 0;
  r.forEach((x, i) => { const l = x.results[0]; if (l.n > regras[i][1]) espera = Math.max(espera, l.vence - agora); });
  if (espera) throw new Recusa(429, 'espere', {minutos: Math.ceil(espera / 6e4)});
}
const limpar = (env, chave) => env.DB.prepare('DELETE FROM tentativas WHERE chave = ?').bind(chave).run();
const deOnde = req => resumo('ip:' + (req.headers.get('CF-Connecting-IP') ?? 'local'));

const tokenDe = req => (req.headers.get('Cookie') ?? '').split(/;\s*/).find(c => c.startsWith(COOKIE + '='))?.slice(COOKIE.length + 1);
async function novaSessao(env, conta) {
  const token = acaso(32);
  return {token, gravar: env.DB.prepare('INSERT INTO sessoes (id, conta, vence) VALUES (?, ?, ?)').bind(await resumo(token), conta, Date.now() + SESSAO)};
}
async function quemE(req, env) {
  const t = tokenDe(req); if (!t) return null;
  const id = await resumo(t);
  const c = await env.DB.prepare('SELECT c.*, s.id AS sessao, s.vence FROM sessoes s JOIN contas c ON c.id = s.conta WHERE s.id = ? AND s.vence > ?').bind(id, Date.now()).first();
  return c;
}
const exigir = async (req, env) => { const c = await quemE(req, env); if (!c) throw new Recusa(401, 'entre'); return c; };
const publica = c => ({conta: {id: c.id, nome: c.nome, email: c.email, testes: !!c.testes}, jogo: c.jogo, versao: c.versao});
async function confirmarSenha(env, c, prova) {
  const chave = 'senha:' + c.id;
  await limitar(env, [[chave, 8]]);
  if (!igual(await resumo(c.sal + pedirProva(prova)), c.senha)) throw new Recusa(403, 'senha');
  await limpar(env, chave);
}

const rotas = {
  async 'GET /api/eu'(req, env) {
    const c = await quemE(req, env); if (!c) return responder({conta: null});
    if (c.vence - Date.now() > SESSAO - 7 * DIA) return responder(publica(c));
    await env.DB.prepare('UPDATE sessoes SET vence = ? WHERE id = ?').bind(Date.now() + SESSAO, c.sessao).run();   // quem joga não é desconectado
    return responder(publica(c), 200, tokenDe(req));
  },
  async 'POST /api/criar'(req, env, ctx) {
    const b = await corpo(req), nome = pedirNome(b.nome), email = pedirEmail(b.email), prova = pedirProva(b.prova), jogo = b.jogo == null ? null : pedirJogo(b.jogo);
    await limitar(env, [['criar:' + await deOnde(req), 20]]);
    const id = crypto.randomUUID(), sal = acaso(16), codigo = novoCodigo();
    const r = await env.DB.prepare('INSERT INTO contas (id, nome, email, sal, senha, codigo, criada, jogo, versao) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1) ON CONFLICT(email) DO NOTHING')
      .bind(id, nome, email, sal, await resumo(sal + prova), await resumo(sal + lerCodigo(codigo)), Date.now(), jogo).run();
    if (!r.meta.changes) throw new Recusa(409, 'existe');
    const s = await novaSessao(env, id); await s.gravar.run();
    ctx.waitUntil(faxina(env));
    return responder({...publica({id, nome, email, testes: 0, jogo, versao: 1}), codigo}, 200, s.token);
  },
  async 'POST /api/entrar'(req, env) {
    const b = await corpo(req), email = pedirEmail(b.email), prova = pedirProva(b.prova), ip = await deOnde(req), par = 'entrar:' + await resumo(email + ip);
    await limitar(env, [[par, 8], ['entrar:' + ip, 60], ['entrar:' + await resumo(email), 100]]);
    const c = await env.DB.prepare('SELECT * FROM contas WHERE email = ?').bind(email).first(), h = await resumo((c?.sal ?? '') + prova);
    if (!c || !igual(h, c.senha)) throw new Recusa(403, 'entrada');
    const s = await novaSessao(env, c.id);
    await env.DB.batch([s.gravar, env.DB.prepare('DELETE FROM tentativas WHERE chave = ?').bind(par)]);
    return responder(publica(c), 200, s.token);
  },
  async 'POST /api/sair'(req, env) {
    const t = tokenDe(req); if (t) await env.DB.prepare('DELETE FROM sessoes WHERE id = ?').bind(await resumo(t)).run();
    return responder({conta: null}, 200, '');
  },
  async 'POST /api/recuperar'(req, env) {
    const b = await corpo(req), email = pedirEmail(b.email), prova = pedirProva(b.prova), dado = lerCodigo(b.codigo), ip = await deOnde(req);
    await limitar(env, [['recuperar:' + await resumo(email + ip), 8], ['recuperar:' + ip, 40]]);
    const c = await env.DB.prepare('SELECT * FROM contas WHERE email = ?').bind(email).first(), h = await resumo((c?.sal ?? '') + dado);
    if (!c || !igual(h, c.codigo)) throw new Recusa(403, 'codigo');
    const sal = acaso(16), codigo = novoCodigo();
    // o código velho entra na condição: usado duas vezes ao mesmo tempo, só vale uma
    const r = await env.DB.prepare('UPDATE contas SET sal = ?, senha = ?, codigo = ? WHERE id = ? AND codigo = ?').bind(sal, await resumo(sal + prova), await resumo(sal + lerCodigo(codigo)), c.id, c.codigo).run();
    if (!r.meta.changes) throw new Recusa(403, 'codigo');
    const s = await novaSessao(env, c.id);
    await env.DB.batch([env.DB.prepare('DELETE FROM sessoes WHERE conta = ?').bind(c.id), s.gravar]);
    return responder({...publica(c), codigo}, 200, s.token);
  },
  // troca a senha, o código ou os dois: o sal é o mesmo para ambos, então cada um é refeito com ele
  async 'POST /api/senha'(req, env) {
    const b = await corpo(req), c = await exigir(req, env), nova = pedirProva(b.nova);
    await confirmarSenha(env, c, b.prova);
    await env.DB.batch([env.DB.prepare('UPDATE contas SET senha = ? WHERE id = ?').bind(await resumo(c.sal + nova), c.id),
      env.DB.prepare('DELETE FROM sessoes WHERE conta = ? AND id <> ?').bind(c.id, c.sessao)]);
    return responder({ok: true});
  },
  async 'POST /api/codigo'(req, env) {
    const b = await corpo(req), c = await exigir(req, env), codigo = novoCodigo();
    await confirmarSenha(env, c, b.prova);
    await env.DB.prepare('UPDATE contas SET codigo = ? WHERE id = ?').bind(await resumo(c.sal + lerCodigo(codigo)), c.id).run();
    return responder({codigo});
  },
  async 'POST /api/apagar'(req, env) {
    const b = await corpo(req), c = await exigir(req, env);
    await confirmarSenha(env, c, b.prova);
    await env.DB.batch([env.DB.prepare('DELETE FROM sessoes WHERE conta = ?').bind(c.id), env.DB.prepare('DELETE FROM contas WHERE id = ?').bind(c.id)]);
    return responder({conta: null}, 200, '');
  },
  // só grava por cima da versão que o aparelho conhece; se outro aparelho gravou antes, avisa
  async 'PUT /api/jogo'(req, env) {
    const b = await corpo(req), c = await exigir(req, env), jogo = pedirJogo(b.jogo);
    if (b.conta !== c.id) throw new Recusa(401, 'entre');       // outra aba trocou de conta
    const r = await env.DB.prepare('UPDATE contas SET jogo = ?, versao = versao + 1 WHERE id = ? AND versao = ?').bind(jogo, c.id, Number.isInteger(b.versao) ? b.versao : -1).run();
    if (!r.meta.changes) throw new Recusa(409, 'versao');
    return responder({versao: b.versao + 1});
  },
};
const faxina = env => env.DB.batch(['sessoes', 'tentativas'].map(t => env.DB.prepare(`DELETE FROM ${t} WHERE vence < ?`).bind(Date.now())));

export default {
  async fetch(req, env, ctx) {
    const url = new URL(req.url);
    try {
      const f = Object.hasOwn(rotas, req.method + ' ' + url.pathname) && rotas[req.method + ' ' + url.pathname];
      if (!f) return url.pathname.startsWith('/api/') ? responder({erro: 'caminho'}, 404) : new Response('Página não encontrada.', {status: 404, headers: {'Content-Type': 'text/plain; charset=utf-8'}});
      if (req.method !== 'GET' && req.headers.get('Origin') !== url.origin) throw new Recusa(403, 'origem');
      return await f(req, env, ctx);
    } catch (e) {
      if (e instanceof Recusa) return responder({erro: e.erro, ...e.extra}, e.status);
      console.error(JSON.stringify({onde: url.pathname, erro: String(e?.message)}));
      return responder({erro: 'servidor'}, 500);
    }
  },
};
