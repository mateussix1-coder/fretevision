import fs from "node:fs";

const required = [
  "apps/web",
  "apps/api",
  "packages/shared",
  "prisma/schema.prisma",
  "legacy/fretevision-current/auditoria_engine.py",
  "tests/fixtures/ATUA PR.pdf.pdf",
  "tests/fixtures/GW PR.pdf.pdf"
];

const missing = required.filter((item) => !fs.existsSync(item));
if (missing.length > 0) {
  console.error(`Arquivos obrigatorios ausentes:\n${missing.join("\n")}`);
  process.exit(1);
}

console.log("Workspace FreteVision OK.");
