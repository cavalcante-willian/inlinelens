import { describe, expect, it } from 'vitest';

import { montarRenderOptionsDaMensagem } from '@/adaptadores/vscode/decoracao/montarRenderOptionsDaMensagem';

/**
 * Verifica `montarRenderOptionsDaMensagem`: o texto sempre entra, e a margem só quando existe, omitida e não esvaziada,
 * porque o editor cria um estilo para cada combinação distinta de opções.
 */
describe('montarRenderOptionsDaMensagem', () => {
	/** Com margem, as duas opções entram. */
	it('inclui o texto e a margem quando há margem', () => {
		expect(montarRenderOptionsDaMensagem('falhou', '4ch')).toStrictEqual({
			after: { contentText: 'falhou', margin: '4ch' },
		});
	});

	/** Sem margem, o campo não existe: `toStrictEqual` distingue um campo ausente de um `undefined`. */
	it('omite a margem quando ela não existe', () => {
		expect(montarRenderOptionsDaMensagem('falhou', undefined)).toStrictEqual({ after: { contentText: 'falhou' } });
	});

	/** Uma margem em texto vazio é um valor, e não ausência: entra como veio. */
	it('mantém uma margem em texto vazio, que é um valor e não ausência', () => {
		expect(montarRenderOptionsDaMensagem('falhou', '')).toStrictEqual({
			after: { contentText: 'falhou', margin: '' },
		});
	});
});
