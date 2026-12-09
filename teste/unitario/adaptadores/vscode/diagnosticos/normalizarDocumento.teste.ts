import { describe, expect, it } from 'vitest';

import { normalizarDocumento } from '@/adaptadores/vscode/diagnosticos/normalizarDocumento';

/** Verifica `normalizarDocumento`: a forma textual do endereço é a identidade do documento. */
describe('normalizarDocumento', () => {
	/** O `Uri` do editor entrega a forma textual por `toString`, e é ela que identifica o documento. */
	it('usa a forma textual do endereço como o documento', () => {
		const uri = { toString: () => 'file:///projeto/a.ts' };

		expect(normalizarDocumento(uri)).toEqual({ tipo: 'sucesso', valor: 'file:///projeto/a.ts' });
	});

	/** Dois objetos distintos com o mesmo texto são o mesmo documento: nunca se compara por referência. */
	it('dá o mesmo documento para dois objetos com a mesma forma textual', () => {
		const primeiro = normalizarDocumento({ toString: () => 'file:///a.ts' });
		const segundo = normalizarDocumento({ toString: () => 'file:///a.ts' });

		expect(primeiro).toEqual(segundo);
	});

	/** Uma forma textual vazia não identifica documento nenhum, e volta como falha, com o valor recebido. */
	it('devolve DocumentoInvalido quando a forma textual vem vazia', () => {
		expect(normalizarDocumento({ toString: () => '' })).toEqual({
			tipo: 'falha',
			erro: { tipo: 'documentoInvalido', recebido: '' },
		});
	});
});
