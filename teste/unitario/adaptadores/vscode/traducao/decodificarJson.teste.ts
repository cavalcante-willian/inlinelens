import { describe, expect, it } from 'vitest';

import { decodificarJson } from '@/adaptadores/vscode/traducao/decodificarJson';

/** Converte um texto nos bytes UTF-8 que o editor entrega ao ler um arquivo. */
const bytesDe = (texto: string): Uint8Array => new TextEncoder().encode(texto);

/** Verifica `decodificarJson`: o JSON válido é lido, e o que não é JSON vira `undefined`. */
describe('decodificarJson', () => {
	/** Um objeto JSON volta como o `JSON.parse` o devolve. */
	it('lê um objeto JSON', () => {
		expect(decodificarJson(bytesDe('{"1005":"\'{0}\' esperado."}'))).toEqual({ '1005': "'{0}' esperado." });
	});

	/** O texto é UTF-8: os acentos do português chegam inteiros. */
	it('lê os acentos em UTF-8', () => {
		expect(decodificarJson(bytesDe('{"1":"Expressão esperada."}'))).toEqual({ '1': 'Expressão esperada.' });
	});

	/** Um texto que não é JSON, ou um arquivo vazio, não lança: o resultado é `undefined`. */
	it.each(['', 'não é json', '{"a":'])('devolve undefined para o conteúdo %j', conteudo => {
		expect(decodificarJson(bytesDe(conteudo))).toBeUndefined();
	});
});
