import { describe, expect, it } from 'vitest';

import { descreverIdiomaInvalido } from '@/aplicacao/configuracao/erro/descreverIdiomaInvalido';
import { IDIOMAS_DA_MENSAGEM } from '@/dominio/configuracao/mensagem/IDIOMAS_DA_MENSAGEM';

/** Verifica o texto do erro de um idioma de mensagem que não é um dos aceitos. */
describe('descreverIdiomaInvalido', () => {
	/** Diz que o padrão foi usado e lista os idiomas aceitos, sem citar o que foi recebido. */
	it('diz que o padrão foi usado e lista os idiomas aceitos', () => {
		expect(descreverIdiomaInvalido()).toBe(
			'O idioma da mensagem é inválido e o padrão foi usado. Use um destes: "pt-br", "original".',
		);
	});

	/** A lista no texto é a do domínio: um idioma novo aparece no aviso sem mudar o texto. */
	it('cita todos os idiomas da lista do domínio', () => {
		const texto = descreverIdiomaInvalido();

		expect(IDIOMAS_DA_MENSAGEM.every(idioma => texto.includes(`"${idioma}"`))).toBe(true);
	});
});
