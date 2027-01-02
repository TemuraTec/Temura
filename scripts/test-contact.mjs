// Testa o Worker (formulário) sem rede: compila, importa e chama com Resend e limite de mentira.
import assert from 'node:assert/strict';
import { build } from 'esbuild';

const { outputFiles } = await build({ entryPoints: ['server/worker.ts'], bundle: true, format: 'esm', write: false, logLevel: 'silent' });
const { default: worker } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));

const origin = 'https://temuratec.com.br';
const data = { name: 'Teste <b>', email: 'QA@example.com', company: '', profession: 'Psicologia', whatsapp: '81 99999-0000', service: 'web', message: 'Teste automatizado do formulário.', consent: true, website: '', startedAt: Date.now() - 5000, idempotencyKey: crypto.randomUUID() };
const sent = [];
let resendStatus = 200;
globalThis.fetch = async (url, init) => { sent.push({ url, init }); return new Response('{}', { status: resendStatus }); };
console.error = () => {};
let liberado = true;
const env = { RESEND_API_KEY: 'chave-de-teste', CONTACT_TO_EMAIL: 'a@example.com, b@example.com', LIMITE: { limit: async () => ({ success: liberado }) }, ASSETS: { fetch: async () => new Response('pagina') } };

const call = (path, init, e = env) => worker.fetch(new Request(origin + path, init), e);
const post = (body = data, headers = {}, e = env) => call('/api/leads', { method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json', ...headers }, body: JSON.stringify(body) }, e);

assert.equal(await (await call('/sobre')).text(), 'pagina');
assert.equal((await call('/api/outra')).status, 404);
assert.equal((await call('/api/leads')).status, 405);
assert.equal((await post(data, { Origin: 'https://invalid.example' })).status, 403);
assert.equal((await post(data, { 'Content-Type': 'text/plain' })).status, 415);
assert.equal((await post({ ...data, consent: false })).status, 400);
assert.equal((await post({ ...data, email: 'invalido' })).status, 400);
assert.equal((await post({ ...data, website: 'spam' })).status, 400);
assert.equal((await post({ ...data, message: 'x'.repeat(20000) })).status, 400);
assert.equal((await post(data, {}, { ...env, RESEND_API_KEY: undefined })).status, 503);
liberado = false;
assert.equal((await post()).status, 429);
liberado = true;
assert.equal(sent.length, 0, 'nada pode ser enviado nos casos recusados');

assert.equal((await post()).status, 201);
const mail = JSON.parse(sent[0].init.body);
assert.equal(sent[0].url, 'https://api.resend.com/emails');
assert.equal(sent[0].init.headers['Idempotency-Key'], data.idempotencyKey);
assert.deepEqual(mail.to, ['a@example.com', 'b@example.com']);
assert.equal(mail.reply_to, 'qa@example.com');
assert.ok(mail.html.includes('Teste &lt;b&gt;'), 'o HTML do e-mail escapa o que o visitante digitou');

resendStatus = 500;
assert.equal((await post()).status, 502);
console.log('PASS: formulário (recusas, limite, envio, escape) e páginas estáticas.');
