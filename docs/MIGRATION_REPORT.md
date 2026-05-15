# Relatorio de Migracao

## Encontrado no backup

- App Streamlit funcional.
- Motor Python em `auditoria_engine.py`.
- PDFs reais `ATUA PR.pdf.pdf` e `GW PR.pdf.pdf`.
- Historico local com referencia de auditoria de abril: 1715 itens, 496 OK, 747 OK por arredondamento, 430 divergentes, 26 faltantes no A e 16 faltantes no B.

## Preservado

- Backup completo em `legacy/fretevision-current`.
- Fixtures reais em `tests/fixtures`.
- Regras de CTE, dinheiro, tolerancia e status.
- Motor legado como fonte da verdade.

## Criado

- Monorepo `pnpm`.
- API NestJS com auth, tenants, empresas, auditorias, upload, processamento e exportacao.
- Web Next.js com visual SaaS premium inspirado na imagem enviada.
- Prisma schema, migration e seed demo.
- Scripts de regressao e adaptador legado.
- Documentacao tecnica e LGPD.

## Validacao

Com os PDFs reais do backup (`ATUA PR.pdf.pdf` e `GW PR.pdf.pdf`), a regressao legado gerou:

- Total: 62 itens
- Cruzados: 55
- OK: 0
- OK por arredondamento: 15
- Divergentes: 40
- Faltantes no A: 6
- Faltantes no B: 1
- Impacto: 6879382 centavos

Arquivos gerados:

- `tests/expected/legacy-result.json`
- `tests/regression/regression-report.json`

Comandos executados:

- `corepack pnpm install`: passou.
- `corepack pnpm prisma format`: passou.
- `corepack pnpm prisma validate`: passou.
- `corepack pnpm lint`: passou.
- `corepack pnpm typecheck`: passou.
- `corepack pnpm test`: passou, incluindo regressao legado.
- `corepack pnpm build`: passou.
- `corepack pnpm test:e2e`: passou com 1 teste pulado por exigir `RUN_E2E=1` e ambiente web/API/banco ativo.
- `corepack pnpm prisma migrate dev --name validate-local`: falhou porque nao ha PostgreSQL ativo em `localhost:5432`.
- `corepack pnpm prisma db seed`: falhou pelo mesmo motivo de conexao com banco.

## Pendencias tecnicas conhecidas

- Promover motor TypeScript para parser PDF completo apenas depois de regressao 100% compativel.
- Rodar E2E com `RUN_E2E=1` quando API, web e banco estiverem ativos.
- Docker nao esta instalado ou nao esta no PATH desta maquina, entao `docker compose up -d` e `prisma migrate dev` nao conseguiram conectar ao PostgreSQL local aqui.
