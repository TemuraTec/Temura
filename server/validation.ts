import { z } from 'zod';
import { AsYouType, getCountryCallingCode, getExampleNumber, parsePhoneNumberFromString, type CountryCode } from 'libphonenumber-js/max';
import exemplos from 'libphonenumber-js/examples.mobile.json';

// As mesmas regras valem na tela e no servidor.
export const emailValido = (valor: string) => z.email().max(254).safeParse(valor.trim()).success;

// Países do +1 com um código de área só (Anguila: +1 264): ele faz parte do DDI e a pessoa digita o resto.
const VARIOS: Partial<Record<CountryCode, string>> = { DO: '809/829/849', PR: '787/939', JM: '876/658' };
const area = (pais: CountryCode) => getCountryCallingCode(pais) === '1' && !['US', 'CA', 'DO', 'PR', 'JM'].includes(pais)
 ? String(getExampleNumber(pais, exemplos)!.nationalNumber).slice(0, 3) : '';
const digitos = (s: string) => s.replace(/\D/g, '');
const semArea = (d: string, a: string) => (d.length >= 10 && d.startsWith(a) ? d.slice(-7) : d.slice(0, 7));

export function ddi(pais: CountryCode) {
 const codigos = area(pais) || VARIOS[pais];
 return '+' + getCountryCallingCode(pais) + (codigos ? ' ' + codigos : '');
}

function ler(valor: string, pais: CountryCode) {
 const a = area(pais);
 const numero = a ? parsePhoneNumberFromString('+1' + a + semArea(digitos(valor), a)) : parsePhoneNumberFromString(valor, pais);
 return numero?.isValid() ? numero : null;
}

// Número no formato internacional (+5581999998888), ou null se não vale naquele país.
export const telefoneE164 = (valor: string, pais: CountryCode) => ler(valor, pais)?.number ?? null;

export function mascara(valor: string, anterior: string, pais: CountryCode): string {
 const limpo = valor.replace(/[^\d+ ()-]/g, '');
 // Quem apagou só um símbolo não pode vê-lo voltar.
 if (valor.length < anterior.length && digitos(limpo) === digitos(anterior)) return limpo;
 const a = area(pais);
 if (a) return semArea(digitos(limpo), a).replace(/^(\d{3})(\d)/, '$1-$2');
 return new AsYouType(pais).input(limpo);
}

// Ao sair do campo: o número completo entra no formato do país.
export function formatar(valor: string, pais: CountryCode): string {
 const numero = ler(valor, pais);
 if (!numero || area(pais)) return mascara(valor, '', pais);
 return numero.formatNational();
}

// Exemplo dentro do campo: o formato do país com 9 no lugar dos números (o 0 inicial fica).
export function exemplo(pais: CountryCode) {
 if (area(pais)) return '999-9999';
 return getExampleNumber(pais, exemplos)!.formatNational().replace(/\d/g, (d, i) => (d === '0' && i === 0 ? '0' : '9'));
}

export const leadSchema=z.object({
 name:z.string().trim().min(2).max(100),email:z.email().max(254).transform(s=>s.toLowerCase()),company:z.string().trim().max(120).default(''),profession:z.string().trim().min(2).max(120),whatsapp:z.string().max(20).refine(v=>v.startsWith('+')&&!!parsePhoneNumberFromString(v)?.isValid()),service:z.enum(['web','ads','complete','talk']),message:z.string().trim().min(10).max(3000),consent:z.literal(true),website:z.string().max(300).default(''),startedAt:z.number().finite(),idempotencyKey:z.uuid()
}).strict();
