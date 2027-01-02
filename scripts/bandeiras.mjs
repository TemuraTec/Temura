// Copia as bandeiras (SVG) da biblioteca para o site. O Windows não mostra bandeira em emoji.
import { cp } from 'node:fs/promises';
await cp('node_modules/country-flag-icons/3x2', 'public/v2/bandeiras', { recursive: true });
