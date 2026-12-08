import { describe, expect, it } from 'vitest';

import { lerTextoNaoVazio } from '@/dominio/configuracao/lerTextoNaoVazio';

/**
 * Verifica a leitura de texto com conteúdo: devolve o texto como chegou e recusa o vazio, o só de espaços e o que
 * não é texto.
 */
describe('lerTextoNaoVazio', () => {
	/** O texto válido volta exatamente como chegou, sem `trim`: os espaços em volta são do usuário. */
	it.each<{ bruto: string }>([{ bruto: '$mensagem' }, { bruto: ' a ' }])(
		'devolve o texto exatamente como chegou: "$bruto"',
		({ bruto }) => {
			expect(lerTextoNaoVazio(bruto, 'mensagem.modelo')).toEqual({ tipo: 'sucesso', valor: bruto });
		},
	);

	/** Texto vazio, texto só de espaços e o que não é texto são recusados, com o nome da opção e o valor recebido. */
	it.each<{ bruto: unknown }>([{ bruto: '' }, { bruto: '   ' }, { bruto: 3 }, { bruto: null }, { bruto: undefined }])(
		'devolve OpcaoInvalida com o nome da opção e o valor recebido: $bruto',
		({ bruto }) => {
			expect(lerTextoNaoVazio(bruto, 'mensagem.modelo')).toEqual({
				tipo: 'falha',
				erro: { tipo: 'opcaoInvalida', opcao: 'mensagem.modelo', recebido: bruto },
			});
		},
	);
});
