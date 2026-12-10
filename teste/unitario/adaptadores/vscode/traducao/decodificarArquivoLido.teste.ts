import { describe, expect, it } from 'vitest';

import { decodificarArquivoLido } from '@/adaptadores/vscode/traducao/decodificarArquivoLido';

/** Verifica `decodificarArquivoLido`: só um arquivo lido é decodificado. */
describe('decodificarArquivoLido', () => {
	/** Um arquivo lido tem o JSON decodificado. */
	it('decodifica o JSON de um arquivo lido', () => {
		const arquivo = { tipo: 'sucesso', valor: new TextEncoder().encode('{"a":"b"}') } as const;

		expect(decodificarArquivoLido(arquivo)).toEqual({ a: 'b' });
	});

	/** Um arquivo lido que não é JSON dá `undefined`. */
	it('devolve undefined quando o arquivo lido não é JSON', () => {
		const arquivo = { tipo: 'sucesso', valor: new TextEncoder().encode('xx') } as const;

		expect(decodificarArquivoLido(arquivo)).toBeUndefined();
	});

	/** Um arquivo que não foi lido não tem o que decodificar. */
	it('devolve undefined quando o arquivo não foi lido', () => {
		const arquivo = {
			tipo: 'falha',
			erro: { tipo: 'catalogoDeTraducaoIndisponivel', motivo: 'naoLido' },
		} as const;

		expect(decodificarArquivoLido(arquivo)).toBeUndefined();
	});
});
