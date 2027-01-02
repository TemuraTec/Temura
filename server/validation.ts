import { z } from 'zod';
import { AsYouType, parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js/max';

// As mesmas regras valem na tela e no servidor.
export const emailValido = (valor: string) => z.email().max(254).safeParse(valor.trim()).success;

// Número no formato internacional (+5581999998888), ou null se não vale naquele país.
export function telefoneE164(valor: string, pais: CountryCode) {
 const numero = parsePhoneNumberFromString(valor, pais);
 return numero?.isValid() ? numero.number : null;
}

export function mascara(valor: string, anterior: string, pais: CountryCode): string {
 const limpo = valor.replace(/[^\d+ ()-]/g, '');
 const digitos = (s: string) => s.replace(/\D/g, '');
 // Quem apagou só um símbolo não pode vê-lo voltar.
 if (valor.length < anterior.length && digitos(limpo) === digitos(anterior)) return limpo;
 return new AsYouType(pais).input(limpo);
}

export const leadSchema=z.object({
 name:z.string().trim().min(2).max(100),email:z.email().max(254).transform(s=>s.toLowerCase()),company:z.string().trim().max(120).default(''),profession:z.string().trim().min(2).max(120),whatsapp:z.string().max(20).refine(v=>v.startsWith('+')&&!!parsePhoneNumberFromString(v)?.isValid()),service:z.enum(['web','ads','complete','talk']),message:z.string().trim().min(10).max(3000),consent:z.literal(true),website:z.string().max(300).default(''),startedAt:z.number().finite(),idempotencyKey:z.uuid()
}).strict();
