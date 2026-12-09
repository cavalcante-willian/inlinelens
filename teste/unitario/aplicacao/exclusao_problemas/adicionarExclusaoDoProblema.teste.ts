import { describe, expect, it, vi } from 'vitest';

import { SerializadorDeOperacoes } from '@/aplicacao/concorrencia/SerializadorDeOperacoes';
import { adicionarExclusaoDoProblema } from '@/aplicacao/exclusao_problemas/adicionarExclusaoDoProblema';
import type { EscritorDeConfiguracao } from '@/aplicacao/portas/configuracao/EscritorDeConfiguracao';
import type { Diagnostico } from '@/dominio/diagnostico/Diagnostico';
import type { ErroDeEscrita } from '@/dominio/erro/ErroDeEscrita';
import type { ErroDeExclusao } from '@/dominio/erro/ErroDeExclusao';
import type { Resultado } from '@/dominio/resultado/Resultado';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';

/** O resultado de uma gravação que deu certo. */
const GRAVADO: Resultado<void, ErroDeEscrita> = { tipo: 'sucesso', valor: undefined };

/** O resultado de uma gravação que o editor recusou. */
const RECUSADO: Resultado<void, ErroDeEscrita> = {
	tipo: 'falha',
	erro: { tipo: 'configuracaoRecusadaPeloEditor', motivo: 'somente leitura' },
};

/**
 * Prepara a gravação com um escritor espião que devolve o resultado informado e uma fila de escritas nova.
 *
 * @param resultado - o que o escritor devolve a cada gravação
 * @returns a função que adiciona a exclusão de um diagnóstico e a espiã do escritor
 */
function preparar(resultado: Resultado<void, ErroDeEscrita>): {
	readonly adicionar: (diagnostico: Diagnostico) => Promise<Resultado<void, ErroDeExclusao>>;
	readonly gravar: ReturnType<typeof vi.fn<EscritorDeConfiguracao['adicionarExclusaoPorFonte']>>;
} {
	const gravar = vi.fn<EscritorDeConfiguracao['adicionarExclusaoPorFonte']>().mockResolvedValue(resultado);
	const dependencias = {
		escritor: { adicionarExclusaoPorFonte: gravar },
		serializador: new SerializadorDeOperacoes(),
	};
	return { adicionar: diagnostico => adicionarExclusaoDoProblema(dependencias, diagnostico), gravar };
}

/**
 * Verifica `adicionarExclusaoDoProblema`: monta a regra do diagnóstico, grava pela fila serializada e devolve o
 * resultado, sem avisar ninguém.
 */
describe('adicionarExclusaoDoProblema', () => {
	/** O caminho principal: a regra montada do diagnóstico chega ao escritor, e o sucesso volta a quem pediu. */
	it('grava a regra do diagnóstico e devolve o sucesso', async () => {
		const { adicionar, gravar } = preparar(GRAVADO);

		const resultado = await adicionar(construirDiagnostico({ fonte: 'eslint', codigo: 'semi' }));

		expect(gravar).toHaveBeenCalledExactlyOnceWith('eslint(semi)');
		expect(resultado).toEqual(GRAVADO);
	});

	/** Sem código, a regra é a fonte inteira, e é isso que o escritor recebe. */
	it('grava só a fonte quando o diagnóstico não tem código', async () => {
		const { adicionar, gravar } = preparar(GRAVADO);

		await adicionar(construirDiagnostico({ fonte: 'ts' }));

		expect(gravar).toHaveBeenCalledExactlyOnceWith('ts');
	});

	/** O editor pode recusar a gravação, e a falha chega como dado, para quem pediu decidir o que mostrar. */
	it('devolve a falha quando o editor recusa a gravação', async () => {
		const { adicionar } = preparar(RECUSADO);

		await expect(adicionar(construirDiagnostico({ fonte: 'eslint' }))).resolves.toEqual(RECUSADO);
	});

	/** Um diagnóstico sem fonte não dá regra: a falha volta sem que o escritor seja chamado, e nada é gravado. */
	it('devolve a falha, sem gravar nada, quando o diagnóstico não dá uma regra', async () => {
		const { adicionar, gravar } = preparar(GRAVADO);

		const resultado = await adicionar(construirDiagnostico());

		expect(resultado).toEqual({ tipo: 'falha', erro: { tipo: 'diagnosticoNaoExcluivel' } });
		expect(gravar).not.toHaveBeenCalled();
	});

	/**
	 * É o defeito que a fila existe para evitar: duas exclusões seguidas não podem se intercalar. A segunda só chega ao
	 * escritor depois que a primeira terminou, para reler a lista já com a primeira dentro.
	 */
	it('só grava a segunda exclusão depois que a primeira termina', async () => {
		const primeira = Promise.withResolvers<Resultado<void, ErroDeEscrita>>();
		const gravar = vi
			.fn<EscritorDeConfiguracao['adicionarExclusaoPorFonte']>()
			.mockReturnValueOnce(primeira.promise)
			.mockResolvedValueOnce(GRAVADO);
		const dependencias = {
			escritor: { adicionarExclusaoPorFonte: gravar },
			serializador: new SerializadorDeOperacoes(),
		};

		const emAndamento = [
			adicionarExclusaoDoProblema(dependencias, construirDiagnostico({ fonte: 'a' })),
			adicionarExclusaoDoProblema(dependencias, construirDiagnostico({ fonte: 'b' })),
		];
		await Promise.resolve();

		expect(gravar.mock.calls).toEqual([['a']]);

		primeira.resolve(GRAVADO);
		await Promise.all(emAndamento);

		expect(gravar.mock.calls).toEqual([['a'], ['b']]);
	});
});
