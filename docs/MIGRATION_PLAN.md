# Plano de Migracao FreteVision

## Sistema atual

O backup recebido e uma pasta chamada `fretevision-backup-atual.zip`, nao um arquivo ZIP compactado. Ele contem um app Streamlit em Python com:

- `app.py`: interface Streamlit, upload, filtros, exportacoes visuais e historico.
- `auditoria_engine.py`: motor de auditoria e parsers ATUA x GW.
- `ATUA PR.pdf.pdf` e `GW PR.pdf.pdf`: fixtures reais obrigatorias.
- `historico_auditoria.json`: historico com auditorias de referencia.

## Tecnologias encontradas

- Python, Streamlit, pdfplumber, PyMuPDF, pandas, openpyxl, reportlab e plotly.
- Historico local em JSON.
- Exportacao CSV, Excel e PDF.

## Regras detectadas

- Cruzamento principal por CTE.
- CTE e string normalizada, removendo zeros a esquerda.
- Diferenca = Relatorio A - Relatorio B.
- Dinheiro usa `Decimal` no legado e centavos no SaaS.
- Status legado: `OK`, `OK por arredondamento`, `Divergente`, `Faltante no A`, `Faltante no B`.
- Empresa B no GW usa `Valor frete`; Motorista B usa `Vl Carreteiro Liquido`.
- Validacoes de integridade bloqueiam parsers com poucos CTEs, valores zerados em massa, valores absurdos no motorista B ou nenhum CTE cruzado.

## Plano aplicado

- Preservar o legado em `legacy/fretevision-current`.
- Criar fixtures em `tests/fixtures`.
- Criar monorepo TypeScript com `apps/web`, `apps/api`, `packages/shared`, Prisma e docs.
- Manter `AUDIT_ENGINE_MODE=legacy` como padrao.
- Implementar adaptador Python em `scripts/legacy_audit.py`.
- Implementar regras puras em TypeScript para normalizacao, dinheiro e classificacao.
- Persistir auditorias e itens em PostgreSQL via Prisma.

## Riscos

- O motor legado depende de libs Python pesadas para PDF. O venv precisa ser instalado antes do processamento real.
- O motor TypeScript ainda nao deve substituir o legado ate passar regressao completa por CTE.
- PostgreSQL local depende do Docker estar disponivel.

## Estrategia de testes

- Gerar `tests/expected/legacy-result.json` com os PDFs reais.
- Comparar contagens, status e centavos por CTE entre legado e qualquer novo motor.
- Rodar unitarios de regras puras, API, UI e E2E quando ambiente completo estiver ativo.
