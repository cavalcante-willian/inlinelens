import ts from 'typescript';

import { ehRegistro } from '@/dominio/configuracao/ehRegistro';

/**
 * Lê do TypeScript instalado os modelos das mensagens de diagnóstico, em inglês, com o código de cada um.
 *
 * `ts.Diagnostics` não faz parte da API pública tipada do compilador, então é lido pelo nome e conferido campo a campo:
 * se o formato mudar, a leitura devolve menos modelos e o teste de coerência acusa.
 *
 * @returns os pares `[código, modelo]`, sem ordem garantida
 */
export function lerModelosOriginaisDoTypescript(): readonly (readonly [number, string])[] {
	const diagnosticos: unknown = Reflect.get(ts, 'Diagnostics');

	return Object.values(ehRegistro(diagnosticos) ? diagnosticos : {}).flatMap(
		(entrada): readonly (readonly [number, string])[] =>
			ehRegistro(entrada) && typeof entrada['code'] === 'number' && typeof entrada['message'] === 'string'
				? [[entrada['code'], entrada['message']]]
				: [],
	);
}
