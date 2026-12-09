/**
 * Um recurso que precisa ser liberado: temporizador, observador, tipo de decoração, canal de saída.
 *
 * É a interface própria da extensão para o que o editor chama de `Disposable`. Tem o mesmo formato (um `dispose()`
 * sem argumentos), então um objeto do editor serve onde um `Descartavel` é pedido, sem que `aplicacao` importe
 * `vscode`.
 */
export interface Descartavel {
	/** Libera o recurso. Quem o criou, ou quem o guarda, é o dono e responde por chamá-lo. */
	dispose(): void;
}
