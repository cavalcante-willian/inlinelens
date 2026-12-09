import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import type { Registro } from '@/dominio/configuracao/Registro';
import { ehRegistro } from '@/dominio/configuracao/ehRegistro';
import { garantirPresente } from '@/dominio/invariante/garantirPresente';

/**
 * Lê o `package.json` da raiz do repositório, o manifesto da extensão, como um objeto comum.
 *
 * @returns o manifesto, como veio do arquivo
 * @throws `Error` se o arquivo não for um objeto JSON: é um defeito do próprio repositório
 */
export function lerManifesto(): Registro {
	const bruto: unknown = JSON.parse(readFileSync(join(process.cwd(), 'package.json'), 'utf8'));

	return garantirPresente(ehRegistro(bruto) ? bruto : undefined, 'o package.json é um objeto JSON');
}
