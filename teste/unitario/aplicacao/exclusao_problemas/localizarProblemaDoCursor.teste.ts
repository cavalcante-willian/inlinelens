import { describe, expect, it, vi } from 'vitest';

import { localizarProblemaDoCursor } from '@/aplicacao/exclusao_problemas/localizarProblemaDoCursor';
import type { FonteDeDiagnosticos } from '@/aplicacao/portas/diagnosticos/FonteDeDiagnosticos';
import type { PosicaoDoCursor } from '@/aplicacao/portas/editor/PosicaoDoCursor';
import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';
import { documentoDe } from '@teste/fixtures/valor/documentoDe';
import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/** O documento do cursor nos casos. */
const DOCUMENTO = documentoDe('file:///a.ts');

/**
 * Localiza o problema com um cursor e uma fonte falsos.
 *
 * @param cursor - onde o cursor está; `undefined` para nenhum editor ativo
 * @param diagnosticos - o que a fonte devolve para o documento
 * @returns o resultado da busca e a espiã da fonte
 */
function localizar(
	cursor: PosicaoDoCursor | undefined,
	diagnosticos: readonly Diagnostico[],
): {
	readonly resultado: ReturnType<typeof localizarProblemaDoCursor>;
	readonly obter: ReturnType<typeof vi.fn<FonteDeDiagnosticos['obter']>>;
} {
	const obter = vi.fn<FonteDeDiagnosticos['obter']>().mockReturnValue(diagnosticos);
	const resultado = localizarProblemaDoCursor({
		leitorDoCursor: { ler: () => cursor },
		fonte: { obter },
		regrasDeExclusao: [],
	});

	return { resultado, obter };
}

/** Verifica que a busca lê o cursor, consulta o documento dele e devolve o problema da linha, ou o motivo. */
describe('localizarProblemaDoCursor', () => {
	/** Há um problema na linha do cursor: ele é devolvido, e só o documento do cursor é consultado. */
	it('devolve o problema da linha do cursor, consultando o documento dele', () => {
		const problema = construirDiagnostico({ linhaInicial: linhaDe(4) });

		const { resultado, obter } = localizar({ documento: DOCUMENTO, linha: linhaDe(4) }, [problema]);

		expect(resultado).toStrictEqual({ tipo: 'sucesso', valor: problema });
		expect(obter).toHaveBeenCalledExactlyOnceWith(DOCUMENTO);
	});

	/** Sem editor ativo, a falha é `semEditorAtivo`, e nenhum documento é consultado. */
	it('falha com `semEditorAtivo`, sem consultar a fonte, quando não há editor ativo', () => {
		const { resultado, obter } = localizar(undefined, []);

		expect(resultado).toStrictEqual({ tipo: 'falha', erro: { tipo: 'semEditorAtivo' } });
		expect(obter).not.toHaveBeenCalled();
	});

	/** Com editor ativo mas sem problema na linha, a falha é `semProblemaNaLinha`. */
	it('falha com `semProblemaNaLinha` quando a linha do cursor não mostra problema', () => {
		const emOutraLinha = construirDiagnostico({ linhaInicial: linhaDe(9) });

		const { resultado } = localizar({ documento: DOCUMENTO, linha: linhaDe(4) }, [emOutraLinha]);

		expect(resultado).toStrictEqual({ tipo: 'falha', erro: { tipo: 'semProblemaNaLinha' } });
	});
});
