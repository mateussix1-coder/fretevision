# FreteVision

FreteVision e uma plataforma SaaS para auditoria de frete. O sistema compara dois relatorios por CTE, preserva a regra legado ATUA x GW e salva os resultados em uma arquitetura moderna com Next.js, NestJS, PostgreSQL e Prisma.

## Stack

- Frontend: Next.js, React, TypeScript, Tailwind CSS, Framer Motion, Recharts
- Backend: NestJS, Prisma, PostgreSQL, JWT, upload seguro, exportacao XLSX/PDF
- Shared: contratos e regras puras de auditoria em TypeScript
- Legado: motor Python preservado em `legacy/fretevision-current`

## Requisitos

- Node.js 20+
- Corepack ou pnpm
- Python 3.11+ para o motor legado
- Docker Desktop para PostgreSQL local

## Configuracao

```bash
corepack pnpm install
copy .env.example .env
docker compose up -d
corepack pnpm prisma generate
corepack pnpm prisma migrate dev
corepack pnpm prisma db seed
```

Crie o ambiente Python legado quando for processar PDFs reais:

```bash
py -m venv .venv-legacy
.venv-legacy\Scripts\python.exe -m pip install -r legacy\fretevision-current\requirements.txt
```

## Rodar

```bash
corepack pnpm dev
```

- Web: `http://localhost:3000`
- API: `http://localhost:3001`
- Swagger: `http://localhost:3001/docs`

## Login demo

- Email: `admin@fretevision.com`
- Senha: `Admin@123456`

## Comandos

```bash
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
corepack pnpm test:e2e
corepack pnpm build
```

## Estrutura

```text
apps/web       Next.js
apps/api       NestJS
packages/shared contratos e regras puras
prisma         schema, migration e seed
legacy         backup preservado
tests          fixtures, expected e regressao
docs           documentacao tecnica
storage        uploads e exports locais
```

## Motor de auditoria

O modo padrao e `AUDIT_ENGINE_MODE=legacy`. Ele chama o motor Python preservado e converte valores monetarios para centavos antes de gravar no banco. O modo `typescript` existe para regras puras e comparacao controlada, mas so deve virar padrao quando bater 100% com o resultado legado nos PDFs reais.
