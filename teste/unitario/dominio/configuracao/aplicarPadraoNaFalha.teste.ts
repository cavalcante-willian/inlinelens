import { describe, expect, it } from 'vitest';

import { aplicarPadraoNaFalha } from '@/dominio/configuracao/aplicarPadraoNaFalha';

/** Verifica que a leitura bem-sucedida mantém o valor sem erros, e que a que falhou cai no padrão devolvendo o erro. */
describe('aplicarPadraoNaFalha', () => {
	/** Uma leitura bem-sucedida mantém o valor lido e não gera erro, mesmo havendo um padrão disponível. */
	it('devolve o valor lido, sem erros, quando a leitura deu certo', () => {
		expect(aplicarPadraoNaFalha({ tipo: 'sucesso', valor: 7 }, 1)).toEqual({ valor: 7, erros: [] });
	});

	/**
	 * Uma leitura que falhou cai no padrão e devolve o erro, para quem chamou avisar o usuário sem deixar a opção
	 * inválida valer.
	 */
	it('devolve o padrão e o erro quando a leitura falhou', () => {
		expect(aplicarPadraoNaFalha({ tipo: 'falha', erro: 'inválido' }, 1)).toEqual({ valor: 1, erros: ['inválido'] });
	});
});
