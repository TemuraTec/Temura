# Temura

Site institucional da Temura, em React 19 e Next.js 16, com animações em GSAP ScrollTrigger. O site é exportado como arquivos estáticos (`output: 'export'`) e publicado no **Netlify**. Não há servidor Node.js em produção; o Node.js é usado só no desenvolvimento e no build.

## Como o projeto é publicado

- **Hospedagem:** Cloudflare (Worker `temura`, arquivos estáticos + formulário), ligada a `TemuraTec/Temura`. Push na `main` publica; outras branches geram prévia.
- **Build:** `pnpm run build` (gera `out/`); deploy com `npx wrangler deploy`.
- **Reserva:** `netlify.toml` e `netlify/functions/` continuam até a virada.

## Desenvolvimento

Requer Node.js 22 e pnpm (a versão está em `packageManager`, no `package.json`).

```bash
pnpm install
pnpm dev          # servidor local em http://127.0.0.1:3000
pnpm run build        # mesmo build da publicação; o resultado fica em out/
pnpm typecheck
pnpm test             # formulário, sem enviar e-mail
pnpm preview          # site + formulário na Cloudflare local (depois do build)
```

O `pnpm dev` mostra o visual, mas **não** executa a função do formulário (veja abaixo).

## Estrutura

| Caminho | O que é |
| --- | --- |
| `app/` | Páginas, layout e estilos |
| `public/` | Fontes, imagens e `_headers` (cabeçalhos de segurança) |
| `server/worker.ts` | Entrada da Cloudflare: atende `/api/leads` e entrega as páginas |
| `server/leads.ts` | Recebe o formulário e envia o e-mail |
| `server/validation.ts` | Regras de validação dos campos |
| `wrangler.jsonc` | Configuração da Cloudflare, incluindo o limite de envios |

## Formulário de contato

O formulário envia um `POST` para `/api/leads`. O código valida os dados e envia um e-mail para a Temura pelo [Resend](https://resend.com).

**Variáveis** (Cloudflare → Worker → Settings → Variables and Secrets):

| Variável | Obrigatória | Descrição |
| --- | --- | --- |
| `RESEND_API_KEY` | Sim (como Secret) | Chave criada em resend.com/api-keys |
| `CONTACT_TO_EMAIL` | Sim | E-mail que recebe os contatos (vários, separados por vírgula) |
| `CONTACT_FROM_EMAIL` | Não | Remetente. Sem ela, usa `onboarding@resend.dev` até o domínio ser verificado no Resend |
| `NEXT_PUBLIC_CONTACT_EMAIL` | Não (variável de **build**) | E-mail do aviso de privacidade. Sem ela, usa o e-mail da Temura |

Sem a chave e o destino, o formulário responde que está temporariamente indisponível.

**Proteções na função:** só aceita `POST` com JSON; confere a origem da requisição; limita o corpo a 16 KB; valida os campos no servidor (com zod); usa campo honeypot e tempo mínimo de preenchimento; e envia uma chave de idempotência ao Resend para não duplicar e-mails em reenvios.

**O que a função não faz:** não guarda os contatos em banco de dados. Os envios são limitados a 5 por minuto por IP. Os contatos existem apenas na caixa de entrada que recebe os e-mails.

## Pendências

- [ ] **Revisar o aviso de privacidade** (modal no final de `app/page.tsx`). O texto ainda diz que os dados ficam em banco de dados, que contatos com mais de 180 dias são removidos e que há um identificador técnico de rede com validade de 24 horas. Isso descrevia a versão antiga com banco de dados e **não corresponde ao funcionamento atual** (envio por e-mail). Deve ser corrigido antes de abrir o site para clientes.
- [ ] Trocar a arte `public/temura-chrome.webp` por imagens reais e adicionar trabalhos apenas quando fornecidos.
- [ ] Cadastrar contato oficial, domínio e informações do responsável no aviso de privacidade.
- [ ] Verificar o domínio no Resend e definir `CONTACT_FROM_EMAIL`.
- [ ] Definir a política de retenção dos e-mails recebidos e, se necessário, integrar um CRM.
- [ ] Quando o site for aprovado para o público: configurar o domínio e trocar `robots: { index: false, follow: false }` em `app/layout.tsx` (hoje o site está com `noindex`, escondido dos buscadores).

## Acessibilidade e conteúdo

O site respeita a preferência de redução de movimento. Não contém clientes, depoimentos, resultados ou métricas fictícios. O gráfico é uma composição visual do serviço, sem dados de desempenho.
