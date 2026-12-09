import { describe, expect, it } from 'vitest';

import { SerializadorDeOperacoes } from '@/aplicacao/concorrencia/SerializadorDeOperacoes';

/**
 * Cria uma operação que só termina quando o teste manda, para controlar a ordem em que as operações acabam.
 *
 * @returns a operação, mais a função que a conclui com um valor
 */
function criarOperacaoManual<T>(): { readonly operacao: () => Promise<T>; readonly concluir: (valor: T) => void } {
	const { promise, resolve } = Promise.withResolvers<T>();
	return { operacao: () => promise, concluir: resolve };
}

/**
 * Verifica `SerializadorDeOperacoes`: uma operação por vez, na ordem de chegada, sem que a falha de uma pare a fila.
 */
describe('SerializadorDeOperacoes', () => {
	/** O valor da operação chega a quem a enfileirou, como se ela tivesse sido chamada direto. */
	it('devolve o que a operação devolve', async () => {
		const serializador = new SerializadorDeOperacoes();

		await expect(serializador.executar(() => Promise.resolve(42))).resolves.toBe(42);
	});

	/**
	 * É o defeito que o serializador existe para evitar: duas operações de ler e gravar não podem se intercalar. A
	 * segunda só começa depois que a primeira termina, mesmo que a primeira demore mais.
	 */
	it('só começa a segunda operação depois que a primeira termina', async () => {
		const serializador = new SerializadorDeOperacoes();
		const eventos: string[] = [];
		const primeira = criarOperacaoManual<string>();

		const resultadoDaPrimeira = serializador.executar(async () => {
			eventos.push('primeira começou');
			const valor = await primeira.operacao();
			eventos.push('primeira terminou');
			return valor;
		});
		const resultadoDaSegunda = serializador.executar(() => {
			eventos.push('segunda começou');
			return Promise.resolve('b');
		});
		await Promise.resolve();

		expect(eventos).toEqual(['primeira começou']);

		primeira.concluir('a');
		await Promise.all([resultadoDaPrimeira, resultadoDaSegunda]);

		expect(eventos).toEqual(['primeira começou', 'primeira terminou', 'segunda começou']);
	});

	/** A ordem de chegada é a ordem de execução, para que a última escrita seja a última pedida. */
	it('executa as operações na ordem em que foram enfileiradas', async () => {
		const serializador = new SerializadorDeOperacoes();
		const ordem: number[] = [];

		await Promise.all(
			[1, 2, 3].map(numero =>
				serializador.executar(() => {
					ordem.push(numero);
					return Promise.resolve(numero);
				}),
			),
		);

		expect(ordem).toEqual([1, 2, 3]);
	});

	/** A falha é de quem enfileirou: ela chega pela promessa dele, e a fila continua para as operações seguintes. */
	it('entrega a falha a quem enfileirou e segue para a próxima operação', async () => {
		const serializador = new SerializadorDeOperacoes();

		const falha = serializador.executar(() => Promise.reject(new Error('gravação recusada')));
		const seguinte = serializador.executar(() => Promise.resolve('ok'));

		await expect(falha).rejects.toThrow('gravação recusada');
		await expect(seguinte).resolves.toBe('ok');
	});

	/** Cada serializador tem a sua fila: o de um alvo de escrita não espera pelo de outro. */
	it('mantém independentes as filas de dois serializadores', async () => {
		const lento = new SerializadorDeOperacoes();
		const rapido = new SerializadorDeOperacoes();
		const travada = criarOperacaoManual<string>();

		const doLento = lento.executar(() => travada.operacao());
		const doRapido = rapido.executar(() => Promise.resolve('livre'));

		await expect(doRapido).resolves.toBe('livre');

		travada.concluir('liberada');
		await expect(doLento).resolves.toBe('liberada');
	});
});
