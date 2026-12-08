import { describe, expect, it } from 'vitest';

import { criarLeitorDeOpcoes } from '@/dominio/configuracao/criarLeitorDeOpcoes';
import type { Resultado } from '@/dominio/resultado/Resultado';

/**
 * Leitor de teste: aceita um número e, para qualquer outro valor, falha com o nome da opção que recebeu, para os
 * testes verem o nome `grupo.chave` montado.
 */
function lerNumero(bruto: unknown, opcao: string): Resultado<number, string> {
	return typeof bruto === 'number' ? { tipo: 'sucesso', valor: bruto } : { tipo: 'falha', erro: opcao };
}

/**
 * Verifica o leitor das opções de um grupo: lê a chave, usa o padrão quando ela falta e entrega ao leitor o nome
 * `grupo.chave`.
 */
describe('criarLeitorDeOpcoes', () => {
	/** Lê a opção da chave pedida no objeto do grupo, usando o leitor recebido. */
	it('lê o valor da chave do grupo', () => {
		const ler = criarLeitorDeOpcoes({ limite: 9 }, 'mensagem');

		expect(ler('limite', lerNumero, 5)).toEqual({ valor: 9, erros: [] });
	});

	/** Uma chave ausente não é erro: vale o padrão, sem aviso. */
	it('usa o padrão, sem erro, quando a chave não foi definida', () => {
		const ler = criarLeitorDeOpcoes({}, 'mensagem');

		expect(ler('limite', lerNumero, 5)).toEqual({ valor: 5, erros: [] });
	});

	/**
	 * Um valor inválido cai no padrão, e o leitor recebe o nome completo `grupo.chave`, montado do nome do grupo e
	 * da chave, para o erro dizer exatamente qual opção revisar.
	 */
	it('usa o padrão e entrega ao leitor o nome grupo.chave quando o valor é inválido', () => {
		const ler = criarLeitorDeOpcoes({ limite: 'muito' }, 'mensagem');

		expect(ler('limite', lerNumero, 5)).toEqual({ valor: 5, erros: ['mensagem.limite'] });
	});
});
