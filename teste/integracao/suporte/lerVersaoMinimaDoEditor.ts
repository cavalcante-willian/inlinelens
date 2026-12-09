import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { garantirPresente } from '@/dominio/invariante/garantirPresente';

/**
 * Lê do `package.json` a versão mínima do editor, a de `engines.vscode`.
 *
 * Roda a partir da raiz do projeto. A versão é a fonte única: o editor embutido na imagem do runner e a matriz de
 * integração a usam, e uma divergência entre elas é conferida em outro lugar.
 *
 * @returns a versão exata, como `1.142.0`, sem o `^`
 * @throws `Error` de invariante violada, se `engines.vscode` não tiver o formato esperado
 */
export function lerVersaoMinimaDoEditor(): string {
	const manifesto = readFileSync(join(process.cwd(), 'package.json'), 'utf8');
	return garantirPresente(
		/"vscode":\s*"\^?(\d+\.\d+\.\d+)"/u.exec(manifesto)?.[1],
		'engines.vscode do package.json tem o formato ^X.Y.Z',
	);
}
