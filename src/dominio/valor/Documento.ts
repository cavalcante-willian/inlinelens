import type { Marca } from './Marca';

/**
 * A identidade de um documento aberto, como um texto normalizado: o mesmo documento tem sempre o mesmo texto.
 *
 * O editor identifica documentos por objetos que não se comparam por referência, então o que circula no código é a
 * forma textual deles. A marca impede passar no lugar dele um texto qualquer, como a mensagem de um diagnóstico. Quem
 * normaliza (o adaptador, que conhece o objeto do editor) decide o texto; o domínio só garante que há um.
 */
export type Documento = Marca<string, 'documento'>;
