import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';

import { ehRegistro } from '@/dominio/configuracao/ehRegistro';

/**
 * Lê do TypeScript instalado a tabela oficial de mensagens de diagnóstico numa língua, com o código de cada uma.
 *
 * A tabela do compilador usa como chave o texto em inglês transformado em identificador, com o código no fim
 * (`_0_expected_1005`), e o modelo traduzido como valor. O código é lido do fim da chave.
 *
 * @param idioma - o nome da pasta da língua no compilador, como `pt-br`
 * @returns os pares `[código, modelo traduzido]`, sem ordem garantida
 */
export function lerModelosTraduzidosDoTypescript(idioma: string): readonly (readonly [number, string])[] {
	const pastaDoCompilador = dirname(createRequire(import.meta.url).resolve('typescript/package.json'));
	const bruto: unknown = JSON.parse(
		readFileSync(join(pastaDoCompilador, 'lib', idioma, 'diagnosticMessages.generated.json'), 'utf8'),
	);

	return Object.entries(ehRegistro(bruto) ? bruto : {}).flatMap(
		([chave, modelo]): readonly (readonly [number, string])[] => {
			const codigo = /_(\d+)$/u.exec(chave)?.[1];

			return codigo !== undefined && typeof modelo === 'string' ? [[Number(codigo), modelo]] : [];
		},
	);
}
