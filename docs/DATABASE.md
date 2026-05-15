# Banco de Dados

O banco usa PostgreSQL e Prisma.

Principais entidades:

- `Tenant`: cliente SaaS isolado.
- `User` e `Membership`: usuarios e papeis por tenant.
- `Company`: empresas/clientes auditados por tenant.
- `Audit`: cabecalho da auditoria.
- `AuditFile`: arquivos de entrada e exportacao.
- `AuditItem`: resultado por CTE.
- `AuditLog`: trilha de auditoria.
- `AuditSetting`: tolerancia e configuracoes por tenant.

Valores monetarios sao sempre salvos em centavos (`Int`). CTE e sempre `String`.

Comandos:

```bash
corepack pnpm prisma format
corepack pnpm prisma migrate dev
corepack pnpm prisma db seed
```
