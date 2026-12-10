import { describe, expect, it, vi } from 'vitest';

import type { ConfiguracaoCarregada } from '@/aplicacao/configuracao/ConfiguracaoCarregada';
import type { DesenhistaDeDecoracoes } from '@/aplicacao/portas/decoracao/DesenhistaDeDecoracoes';
import { atualizarDocumentosVisiveis } from '@/composicao/atualizarDocumentosVisiveis';
import { CONFIGURACAO_PADRAO } from '@/dominio/configuracao/CONFIGURACAO_PADRAO';
import type { Documento } from '@/dominio/valor/Documento';
import type { AreaVisivel } from '@/dominio/visibilidade/AreaVisivel';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';
import { documentoDe } from '@teste/fixtures/valor/documentoDe';
import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/** O documento visível dos casos. */
const DOCUMENTO_A = documentoDe('file:///a.ts');

/** O documento que não está visível nos casos. */
const DOCUMENTO_B = documentoDe('file:///b.ts');

/** A área visível de `a`; `b` não tem. */
const AREA_DE_A: AreaVisivel = { primeiraLinha: linhaDe(0), ultimaLinha: linhaDe(20) };

/** A configuração carregada dos casos: a padrão, sem regra de exclusão. */
const CARREGADA: ConfiguracaoCarregada = { configuracao: CONFIGURACAO_PADRAO, regrasDeExclusao: [] };

/**
 * Prepara a atualização com uma fonte que dá um erro na linha 3 de qualquer documento e um desenhista espião.
 *
 * @returns a função que atualiza os documentos, o espião do desenhista e o espião da leitura da área
 */
function preparar(): {
	readonly atualizar: (documentos: readonly Documento[]) => void;
	readonly desenhar: ReturnType<typeof vi.fn<DesenhistaDeDecoracoes['desenhar']>>;
	readonly lerArea: ReturnType<typeof vi.fn<(documento: Documento) => AreaVisivel | undefined>>;
} {
	const desenhar = vi.fn<DesenhistaDeDecoracoes['desenhar']>();
	const lerArea = vi.fn((documento: Documento) => (documento === DOCUMENTO_A ? AREA_DE_A : undefined));
	const atualizacao = {
		fonte: { obter: () => [construirDiagnostico({ linhaInicial: linhaDe(3), linhaFinal: linhaDe(3) })] },
		desenhista: { desenhar },
		memoria: new Map(),
		registradorDeInfo: { info: vi.fn() },
		memoriaDoLimite: new Map(),
		catalogos: new Map(),
	};

	return {
		atualizar: documentos => {
			atualizarDocumentosVisiveis({ atualizacao, carregada: CARREGADA, lerAreaVisivel: lerArea }, documentos);
		},
		desenhar,
		lerArea,
	};
}

/** Verifica que só o documento com área visível é atualizado, e que cada um é lido uma vez. */
describe('atualizarDocumentosVisiveis', () => {
	/** Um documento visível é atualizado: o desenhista recebe as decorações dele. */
	it('desenha o documento que tem área visível', () => {
		const { atualizar, desenhar } = preparar();

		atualizar([DOCUMENTO_A]);

		expect(desenhar).toHaveBeenCalledTimes(1);
		expect(desenhar).toHaveBeenCalledWith(DOCUMENTO_A, [expect.objectContaining({ linha: linhaDe(3) })]);
	});

	/** Um documento sem área não está visível: nada é desenhado para ele. */
	it('não desenha o documento sem área visível', () => {
		const { atualizar, desenhar } = preparar();

		atualizar([DOCUMENTO_B]);

		expect(desenhar).not.toHaveBeenCalled();
	});

	/** Com um visível e um não, só o visível é desenhado, e a leitura da área foi pedida para os dois. */
	it('desenha só o visível quando o conjunto mistura os dois', () => {
		const { atualizar, desenhar, lerArea } = preparar();

		atualizar([DOCUMENTO_B, DOCUMENTO_A]);

		expect(lerArea.mock.calls.map(([documento]) => documento)).toStrictEqual([DOCUMENTO_B, DOCUMENTO_A]);
		expect(desenhar.mock.calls.map(([documento]) => documento)).toStrictEqual([DOCUMENTO_A]);
	});

	/** Sem documentos, nada acontece. */
	it('não faz nada sem documentos', () => {
		const { atualizar, desenhar, lerArea } = preparar();

		atualizar([]);

		expect(lerArea).not.toHaveBeenCalled();
		expect(desenhar).not.toHaveBeenCalled();
	});

	/** O documento pulado não entra na memória: quando ficar visível, é desenhado, e não tomado por já feito. */
	it('desenha o documento quando ele passa a ficar visível, depois de pulado', () => {
		const desenhar = vi.fn<DesenhistaDeDecoracoes['desenhar']>();
		const lerAreaVisivel = vi
			.fn<(documento: Documento) => AreaVisivel | undefined>()
			.mockReturnValueOnce(undefined)
			.mockReturnValueOnce(AREA_DE_A);
		const dependencias = {
			atualizacao: {
				fonte: { obter: () => [construirDiagnostico({ linhaInicial: linhaDe(3), linhaFinal: linhaDe(3) })] },
				desenhista: { desenhar },
				memoria: new Map(),
				registradorDeInfo: { info: vi.fn() },
				memoriaDoLimite: new Map(),
				catalogos: new Map(),
			},
			carregada: CARREGADA,
			lerAreaVisivel,
		};

		atualizarDocumentosVisiveis(dependencias, [DOCUMENTO_A]);
		expect(desenhar).not.toHaveBeenCalled();

		atualizarDocumentosVisiveis(dependencias, [DOCUMENTO_A]);
		expect(desenhar).toHaveBeenCalledTimes(1);
	});
});
