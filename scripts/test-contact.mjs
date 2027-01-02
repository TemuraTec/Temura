// Testa o Worker (formulário) sem rede: compila, importa e chama com Resend e limite de mentira.
import assert from 'node:assert/strict';
import { build } from 'esbuild';

const carregar = async entrada => {
 const { outputFiles } = await build({ entryPoints: [entrada], bundle: true, format: 'esm', write: false, logLevel: 'silent' });
 return import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));
};
const { default: worker } = await carregar('server/worker.ts');
const { emailValido, telefoneE164, mascara, formatar, exemplo, ddi } = await carregar('server/validation.ts');
const { getCountries, getExampleNumber } = await import('libphonenumber-js/max');
const exemplos = (await import('libphonenumber-js/examples.mobile.json')).default;

// Campos, do jeito que a tela usa
assert.equal(emailValido('nome@exemplo.com'), true);
for (const ruim of ['nome', 'nome@', 'nome@exemplo', 'a b@exemplo.com']) assert.equal(emailValido(ruim), false, ruim);
assert.equal(telefoneE164('(81) 99999-8888', 'BR'), '+5581999998888');
assert.equal(telefoneE164('(81) 3333-4444', 'BR'), '+558133334444', 'fixo também vale');
assert.equal(telefoneE164('(202) 555-0123', 'US'), '+12025550123');
for (const ruim of ['', '81 9999', '(00) 99999-8888']) assert.equal(telefoneE164(ruim, 'BR'), null, ruim);
assert.equal(mascara('81999998888', '', 'BR'), '(81) 99999-8888');
// Exemplo dentro do campo, com 9 no lugar dos números
assert.equal(exemplo('BR'), '(99) 99999-9999');
assert.equal(exemplo('PT'), '999 999 999');
assert.equal(exemplo('AI'), '999-9999');
// DDI com o código de área, onde o país tem um só (ou poucos)
assert.equal(ddi('BR'), '+55');
assert.equal(ddi('US'), '+1');
assert.equal(ddi('AI'), '+1 264');
assert.equal(ddi('DO'), '+1 809/829/849');
assert.equal(telefoneE164('235-1234', 'AI'), '+12642351234');
assert.equal(telefoneE164('(264) 235-1234', 'AI'), '+12642351234', 'quem repete o 264 também passa');
assert.equal(mascara('2642351234', '', 'AI'), '235-1234');
// Ao sair do campo, o número entra no formato do país
assert.equal(formatar('81999998888', 'BR'), '(81) 99999-8888');
assert.equal(formatar('7400123456', 'GB'), '07400 123456');
assert.equal(formatar('2015550123', 'US'), '(201) 555-0123');
assert.equal(formatar('2351234', 'AI'), '235-1234');
assert.equal(formatar('8199', 'BR'), mascara('8199', '', 'BR'), 'incompleto não some');
// País por país: tem exemplo, e o número de exemplo vale depois de formatado
const falhas = getCountries().filter(c => {
 const n = getExampleNumber(c, exemplos);
 const digitado = ddi(c).startsWith('+1 ') && !ddi(c).includes('/') ? n.nationalNumber.slice(3) : n.nationalNumber;
 return !exemplo(c).includes('9') || telefoneE164(formatar(digitado, c), c) !== n.number;
});
assert.deepEqual(falhas, []);
assert.equal(mascara('912345678', '', 'PT'), '912 345 678');
assert.equal(mascara('(81', '(81)', 'BR'), '(81', 'apagar um símbolo da máscara não o recoloca');
assert.equal(mascara('81abc', '81', 'BR').replace(/\D/g, ''), '81', 'letras não entram');

const origin = 'https://temuratec.com.br';
const data = { name: 'Teste <b>', email: 'QA@example.com', company: '', profession: 'Psicologia', whatsapp: '+5581999998888', service: 'web', message: 'Teste automatizado do formulário.', consent: true, website: '', startedAt: Date.now() - 5000, idempotencyKey: crypto.randomUUID() };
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
assert.equal((await post({ ...data, whatsapp: '81 99999-8888' })).status, 400, 'sem DDI');
assert.equal((await post({ ...data, whatsapp: '+55819999' })).status, 400, 'número curto');
assert.deepEqual(await (await call('/api/pais', { headers: { 'CF-IPCountry': 'PT' } })).json(), { pais: 'PT' });
assert.deepEqual(await (await call('/api/pais')).json(), { pais: null });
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
assert.ok(mail.text.includes('+55 81 99999 8888'), 'o e-mail mostra o número com o DDI');
assert.ok(mail.html.includes('Teste &lt;b&gt;'), 'o HTML do e-mail escapa o que o visitante digitou');

resendStatus = 500;
assert.equal((await post()).status, 502);
console.log('PASS: formulário (recusas, limite, envio, escape) e páginas estáticas.');
