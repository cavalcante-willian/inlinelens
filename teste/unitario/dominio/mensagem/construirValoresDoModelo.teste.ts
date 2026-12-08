import { describe, expect, it } from 'vitest';

import { construirValoresDoModelo } from '@/dominio/mensagem/construirValoresDoModelo';

import { construirDiagnostico } from '@teste/fixtures/diagnostico/construirDiagnostico';
import { linhaDe } from '@teste/fixtures/valor/linhaDe';

/**
 * Verifica a montagem dos valores do modelo: campos copiados do diagnóstico, linhas em base um e fonte e código
 * ausentes mantidos como `undefined`.
 */
describe('construirValoresDoModelo', () => {
	/**
	 * Copia os campos do diagnóstico e leva as linhas para base um, que é como o usuário as lê (a linha 0 do
	 * editor aparece como 1).
	 */
	it('copia os campos do diagnóstico e leva as linhas para base um', () => {
		const diagnostico = construirDiagnostico({
			mensagem: 'variável não usada',
			fonte: 'eslint',
			codigo: 'no-unused-vars',
			severidade: 'aviso',
			linhaInicial: linhaDe(0),
			linhaFinal: linhaDe(2),
		});

		expect(construirValoresDoModelo(diagnostico, 3)).toEqual({
			mensagem: 'variável não usada',
			fonte: 'eslint',
			codigo: 'no-unused-vars',
			quantidade: 3,
			severidade: 'aviso',
			linhaInicial: 1,
			linhaFinal: 3,
		});
	});

	/**
	 * Fonte e código ausentes continuam `undefined`, e não viram texto vazio, porque é isso que faz as variáveis
	 * serem removidas do modelo.
	 */
	it('mantém a fonte e o código como undefined quando o diagnóstico não os tem', () => {
		const valores = construirValoresDoModelo(construirDiagnostico(), 1);

		expect(valores.fonte).toBeUndefined();
		expect(valores.codigo).toBeUndefined();
	});
});
