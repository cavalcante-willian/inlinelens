# InlineLens

Extensão do VS Code que mostra erros, avisos e demais diagnósticos do editor na própria linha do código.

> **Estado:** em construção. Ainda não há funcionalidade publicada.

## Desenvolvimento

Requisitos: Node.js 26 (versão em `.nvmrc`) e pnpm 12.24.0 (versão em `packageManager`).

```bash
pnpm install --frozen-lockfile # instala as dependências travadas
pnpm run compilar              # verifica os tipos (modo estrito)
pnpm run lint                  # ESLint: estilo, camadas, documentação, segurança
pnpm run verificar:formato     # Prettier
pnpm run testar:cobertura      # testes unitários, com gate de 100% em dominio e aplicacao
pnpm run testar:integracao     # testes dentro do editor real (aceita a versão: 1.142.0)
pnpm run construir             # empacota os dois destinos (computador e web)
pnpm run empacotar             # gera o .vsix em artefatos/
```

Para depurar, abra a pasta no VS Code e use a configuração **Executar extensão** (F5).

## Padronização

As regras de código, estrutura, testes, segurança e fluxo de commits estão em
[`docs/padronizacao/`](docs/padronizacao/).

## Licença

[GPL-3.0-or-later](LICENSE).

Os catálogos de tradução de `catalogos/typescript/` são derivados das mensagens do compilador TypeScript, de Microsoft
Corporation, sob a licença Apache-2.0. A origem, as alterações e o texto da licença estão em
[`catalogos/typescript/`](catalogos/typescript/AVISO.md).
