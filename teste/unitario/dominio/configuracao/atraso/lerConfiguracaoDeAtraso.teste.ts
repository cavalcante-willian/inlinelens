import { describe, expect, it } from 'vitest';

import { CONFIGURACAO_PADRAO } from '@/dominio/configuracao/CONFIGURACAO_PADRAO';
import { lerConfiguracaoDeAtraso } from '@/dominio/configuracao/atraso/lerConfiguracaoDeAtraso';

/**
 * Verifica a leitura do grupo `atraso`: padrão quando ausente, zero como valor válido e atraso inválido caindo no
 * padrão com erro.
 */
describe('lerConfiguracaoDeAtraso', () => {
	/** Sem o grupo `atraso` na configuração vale o atraso padrão e nada é avisado: ausência não é erro. */
	it('usa o padrão, sem erro, quando o grupo não foi definido', () => {
		expect(lerConfiguracaoDeAtraso(undefined)).toEqual({ valor: CONFIGURACAO_PADRAO.atraso, erros: [] });
	});

	/**
	 * O zero é um atraso válido (mostrar de imediato) e não pode ser confundido com ausente; um atraso positivo é
	 * aceito como está.
	 */
	it.each<{ atrasoEmMs: number }>([{ atrasoEmMs: 0 }, { atrasoEmMs: 250 }])(
		'lê o atraso válido, e o zero (mostrar de imediato) é válido: $atrasoEmMs',
		({ atrasoEmMs }) => {
			expect(lerConfiguracaoDeAtraso({ atrasoEmMs })).toEqual({ valor: { atrasoEmMs }, erros: [] });
		},
	);

	/** Um atraso negativo é inválido: volta ao padrão e o erro diz qual opção revisar. */
	it('usa o padrão e devolve o erro quando o atraso é inválido', () => {
		expect(lerConfiguracaoDeAtraso({ atrasoEmMs: -5 })).toEqual({
			valor: CONFIGURACAO_PADRAO.atraso,
			erros: [{ tipo: 'opcaoInvalida', opcao: 'atraso.atrasoEmMs', recebido: -5 }],
		});
	});
});
