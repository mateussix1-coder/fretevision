# Testes

Comandos principais:

```bash
corepack pnpm lint
corepack pnpm typecheck
corepack pnpm test
corepack pnpm test:e2e
corepack pnpm build
```

Regressao legado:

```bash
py -m venv .venv-legacy
.venv-legacy\Scripts\python.exe -m pip install -r legacy\fretevision-current\requirements.txt
node scripts/run-regression.mjs
```

O E2E completo precisa de API, web e banco ativos:

```bash
$env:RUN_E2E="1"
corepack pnpm test:e2e
```
