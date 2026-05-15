import { Injectable, InternalServerErrorException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { AuditInput, AuditResult } from "@fretevision/shared";
import { execFile } from "node:child_process";
import path from "node:path";
import { promisify } from "node:util";

const execFileAsync = promisify(execFile);

@Injectable()
export class AuditEngineService {
  constructor(private readonly config: ConfigService) {}

  async process(input: AuditInput): Promise<AuditResult> {
    const mode = this.config.get<string>("AUDIT_ENGINE_MODE") ?? "legacy";
    if (mode === "typescript") {
      throw new InternalServerErrorException("Motor TypeScript ainda nao substitui parser PDF legado com seguranca.");
    }
    return this.runLegacy(input);
  }

  private async runLegacy(input: AuditInput): Promise<AuditResult> {
    const root = this.resolveRoot();
    const preferred = path.join(root, ".venv-legacy", "Scripts", "python.exe");
    const python = this.config.get<string>("LEGACY_PYTHON_BIN") ?? preferred;
    const executable = python;
    const script = path.join(root, "scripts", "legacy_audit.py");

    try {
      const { stdout } = await execFileAsync(
        executable,
        [
          script,
          "--audit-id",
          input.auditId,
          "--tenant-id",
          input.tenantId,
          "--report-a",
          input.reportAPath,
          "--report-b",
          input.reportBPath,
          "--tolerance-cents",
          String(input.toleranceCents)
        ],
        { cwd: root, maxBuffer: 1024 * 1024 * 50 }
      );
      return JSON.parse(stdout) as AuditResult;
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new InternalServerErrorException(`Falha no motor legado: ${detail}`);
    }
  }

  private resolveRoot() {
    return this.config.get<string>("FRETEVISION_ROOT") ?? path.resolve(__dirname, "../../../..");
  }
}
