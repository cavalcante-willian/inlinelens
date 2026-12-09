import { executarTestesNoEditor } from '@teste/integracao/suporte/executarTestesNoEditor';

// O ponto de entrada dos testes de integração: `pnpm run testar:integracao 1.142.0` (ou `stable`).
// Só chama o executor e traduz uma falha em código de saída diferente de zero, para o CI reprovar.
executarTestesNoEditor(process.argv.slice(2), process.env).catch((erro: unknown) => {
	process.stderr.write(`Os testes de integração falharam: ${String(erro)}\n`);
	process.exitCode = 1;
});
