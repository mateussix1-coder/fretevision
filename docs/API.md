# API

Base local: `http://localhost:3001`

Autenticacao:

- `POST /auth/login`
- `GET /me`

Empresas:

- `GET /companies`
- `POST /companies`
- `GET /companies/:id`
- `PATCH /companies/:id`
- `DELETE /companies/:id`

Auditorias:

- `POST /audits`
- `GET /audits`
- `GET /audits/:id`
- `POST /audits/:id/files?kind=REPORT_A`
- `POST /audits/:id/files?kind=REPORT_B`
- `POST /audits/:id/process`
- `GET /audits/:id/summary`
- `GET /audits/:id/items`
- `POST /audits/:id/reprocess`
- `GET /audits/:id/export/xlsx`
- `GET /audits/:id/export/pdf`
- `DELETE /audits/:id`

Saude:

- `GET /health`

Swagger fica em `/docs`.
