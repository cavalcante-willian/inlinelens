import type { Disposable, Uri } from 'vscode';

/**
 * Uma escuta dos eventos de mudança de diagnósticos: o que chegou até agora e o ouvinte que a mantém.
 *
 * Quem a criou a descarta, chamando `dispose` no `ouvinte`, quando o cenário acaba.
 */
export interface EscutaDeDiagnosticos {
	/** Os endereços de cada evento recebido, na ordem em que chegaram. */
	readonly eventos: Uri[][];
	/** O ouvinte registrado no editor, que o teste descarta ao final. */
	readonly ouvinte: Disposable;
}
