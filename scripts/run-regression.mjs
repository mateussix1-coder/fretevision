import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const skipIfMissing = process.argv.includes("--skip-python-if-missing");
const root = process.cwd();
const python = fs.existsSync(path.join(root, ".venv-legacy", "Scripts", "python.exe"))
  ? path.join(root, ".venv-legacy", "Scripts", "python.exe")
  : "python";

const result = spawnSync(
  python,
  [
    "scripts/legacy_audit.py",
    "--audit-id",
    "regression",
    "--tenant-id",
    "regression",
    "--report-a",
    "tests/fixtures/ATUA PR.pdf.pdf",
    "--report-b",
    "tests/fixtures/GW PR.pdf.pdf",
    "--tolerance-cents",
    "50"
  ],
  { cwd: root, encoding: "utf8", maxBuffer: 1024 * 1024 * 20 }
);

if (result.status !== 0) {
  if (skipIfMissing && /ModuleNotFoundError|No module named|Could not find platform/.test(`${result.stderr}${result.stdout}`)) {
    console.warn("Regressao legado ignorada: dependencias Python ainda nao instaladas.");
    process.exit(0);
  }
  console.error(result.stderr || result.stdout);
  process.exit(result.status ?? 1);
}

const parsed = JSON.parse(result.stdout);
const report = {
  summary: parsed.summary,
  firstItems: parsed.items.slice(0, 10),
  engine: parsed.metadata.engine
};

fs.mkdirSync("tests/expected", { recursive: true });
fs.mkdirSync("tests/regression", { recursive: true });
fs.writeFileSync("tests/expected/legacy-result.json", JSON.stringify(parsed, null, 2));
fs.writeFileSync("tests/regression/regression-report.json", JSON.stringify(report, null, 2));
console.log(`Regressao legado OK: ${parsed.summary.totalItems} itens.`);
