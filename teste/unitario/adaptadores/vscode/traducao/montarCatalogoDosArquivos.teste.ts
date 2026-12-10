import { describe, expect, it } from 'vitest';

import { montarCatalogoDosArquivos } from '@/adaptadores/vscode/traducao/montarCatalogoDosArquivos';
import type { CatalogoDeTraducaoIndisponivel } from '@/dominio/erro/CatalogoDeTraducaoIndisponivel';
import type { Resultado } from '@/dominio/resultado/Resultado';
import { traduzirLinha } from '@/dominio/traducao/traduzirLinha';

/** O arquivo lido com o texto dado, como o editor o entrega. */
const lidoCom = (texto: string): Resultado<Uint8Array, CatalogoDeTraducaoIndisponivel> => ({
	tipo: 'sucesso',
	valor: new TextEncoder().encode(texto),
});

/** O arquivo que não pôde ser lido. */
const NAO_LIDO: Resultado<Uint8Array, CatalogoDeTraducaoIndisponivel> = {
	tipo: 'falha',
	erro: { tipo: 'catalogoDeTraducaoIndisponivel', motivo: 'naoLido' },
};

/** O erro de um conteúdo que não é um catálogo. */
const INVALIDO = {
	tipo: 'falha',
	erro: { tipo: 'catalogoDeTraducaoIndisponivel', motivo: 'invalido' },
} as const;

/** Verifica `montarCatalogoDosArquivos`: monta o catálogo dos dois arquivos, ou devolve o motivo de não servir. */
describe('montarCatalogoDosArquivos', () => {
	/** Dois arquivos lidos e válidos dão um catálogo que traduz. */
	it('monta o catálogo quando os dois arquivos são lidos e válidos', () => {
		const montagem = montarCatalogoDosArquivos(
			lidoCom('{"1005":"\'{0}\' expected."}'),
			lidoCom('{"1005":"\'{0}\' esperado."}'),
		);

		expect(montagem.tipo === 'sucesso' ? traduzirLinha(montagem.valor, '1005', "'}' expected.") : undefined).toBe(
			"'}' esperado.",
		);
	});

	/** Um arquivo que não foi lido dá o motivo `naoLido`, seja o original ou o traduzido. */
	it.each([
		{ caso: 'o original', originais: NAO_LIDO, traduzidos: lidoCom('{}') },
		{ caso: 'o traduzido', originais: lidoCom('{}'), traduzidos: NAO_LIDO },
	])('devolve o motivo naoLido quando $caso não foi lido', ({ originais, traduzidos }) => {
		expect(montarCatalogoDosArquivos(originais, traduzidos)).toEqual(NAO_LIDO);
	});

	/** Arquivos lidos cujo conteúdo não é JSON, ou não é uma tabela de textos, dão o motivo `invalido`. */
	it.each(['não é json', '[]', '{"1":2}'])('devolve o motivo invalido quando o conteúdo é %j', conteudo => {
		expect(montarCatalogoDosArquivos(lidoCom(conteudo), lidoCom('{}'))).toEqual(INVALIDO);
	});
});
