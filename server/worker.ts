// Cloudflare: só /api/* passa por aqui; as páginas são arquivos estáticos (cabeçalhos em public/_headers).
import { contato, type EnvContato } from './leads';

type Env = EnvContato & {
 ASSETS: { fetch(request: Request): Promise<Response> };
 LIMITE: { limit(options: { key: string }): Promise<{ success: boolean }> };
};
const recusa = (error: string, status: number) => Response.json({ error }, { status, headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });

export default {
 async fetch(request: Request, env: Env): Promise<Response> {
  const { pathname } = new URL(request.url);
  // País pelo IP, informado pela própria Cloudflare. Só para sugerir o DDI; nada é guardado.
  if (pathname === '/api/pais') return Response.json({ pais: (request as Request & { cf?: { country?: string } }).cf?.country ?? request.headers.get('CF-IPCountry') }, { headers: { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' } });
  if (pathname === '/api/leads') {
   // No máximo 5 envios por minuto por visitante (ver wrangler.jsonc).
   if (request.method === 'POST' && !(await env.LIMITE.limit({ key: request.headers.get('CF-Connecting-IP') || 'local' })).success) return recusa('Muitos envios em pouco tempo. Aguarde alguns minutos e tente novamente.', 429);
   return contato(request, env);
  }
  if (pathname.startsWith('/api/')) return recusa('Página não encontrada.', 404);
  return env.ASSETS.fetch(request);
 }
};
