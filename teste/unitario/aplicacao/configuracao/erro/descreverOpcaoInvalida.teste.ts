import { describe, expect, it } from 'vitest';

import { descreverOpcaoInvalida } from '@/aplicacao/configuracao/erro/descreverOpcaoInvalida';

/** Verifica o texto do erro de uma opção de configuração com valor inválido. */
describe('descreverOpcaoInvalida', () => {
	/** Cita o nome da opção, para o usuário achá-la, e diz que o valor padrão foi usado nela. */
	it('cita a opção e diz que o valor padrão foi usado', () => {
		expect(descreverOpcaoInvalida({ tipo: 'opcaoInvalida', opcao: 'mensagem.modelo', recebido: '' })).toBe(
			'A opção "mensagem.modelo" tem um valor inválido; o valor padrão foi usado.',
		);
	});

	/** O valor que invalidou a opção pode ser longo ou conter um caminho; o texto cita só o nome da opção. */
	it('não repete o valor recebido', () => {
		const texto = descreverOpcaoInvalida({ tipo: 'opcaoInvalida', opcao: 'mensagem.modelo', recebido: 'SEGREDO' });

		expect(texto).not.toContain('SEGREDO');
	});
});
