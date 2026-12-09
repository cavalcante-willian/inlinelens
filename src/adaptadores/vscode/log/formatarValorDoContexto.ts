/**
 * Escreve em texto o valor de um metadado do log.
 *
 * Um texto vai entre aspas, como JSON, e não cru: assim uma quebra de linha ou um espaço dentro dele não vira uma
 * linha de log falsa nem se confunde com o par seguinte. Um número e um booleano vão como são.
 *
 * @param valor - o valor do metadado, que o contexto de log restringe a texto, número ou booleano
 * @returns o valor em texto, com aspas quando era um texto
 */
export function formatarValorDoContexto(valor: string | number | boolean): string {
	return typeof valor === 'string' ? JSON.stringify(valor) : String(valor);
}
