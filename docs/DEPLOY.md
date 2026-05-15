# Deploy

## Variaveis

Configure:

- `DATABASE_URL`
- `JWT_SECRET`
- `APP_URL`
- `API_URL`
- `NEXT_PUBLIC_API_URL`
- `UPLOAD_DIR`
- `EXPORT_DIR`
- `AUDIT_ENGINE_MODE=legacy`

## Build

```bash
corepack pnpm install --frozen-lockfile
corepack pnpm prisma generate
corepack pnpm build
```

## Banco

Execute migrations antes de subir a API:

```bash
corepack pnpm prisma migrate deploy
```

## Legado

Em producao, configure um ambiente Python com as dependencias de `legacy/fretevision-current/requirements.txt` e aponte `LEGACY_PYTHON_BIN` para o binario correto.
