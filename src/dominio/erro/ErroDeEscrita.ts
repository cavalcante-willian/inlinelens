import type { ConfiguracaoRecusadaPeloEditor } from './ConfiguracaoRecusadaPeloEditor';

/**
 * Tudo o que pode dar errado ao gravar a configuração, como uma união de dados.
 *
 * Quem consome decide pela variante (`tipo`) com um `switch` exaustivo, então acrescentar uma variante aqui obriga a
 * tratá-la onde o erro vira texto.
 */
export type ErroDeEscrita = ConfiguracaoRecusadaPeloEditor;
