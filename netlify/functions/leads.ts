// Netlify fica de reserva até a virada para a Cloudflare. Apagar junto com o netlify.toml depois.
import { contato, type EnvContato } from '../../server/leads';

export default (request: Request) => contato(request, process.env as EnvContato);

// No máximo 5 envios a cada 3 minutos por visitante.
export const config = { path: '/api/leads', rateLimit: { windowLimit: 5, windowSize: 180, aggregateBy: ['ip', 'domain'] } };
