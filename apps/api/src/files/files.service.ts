import { BadRequestException, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { FileKind } from "@prisma/client";
import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";

@Injectable()
export class FilesService {
  constructor(private readonly config: ConfigService) {}

  async storeAuditFile(input: {
    tenantId: string;
    auditId: string;
    kind: FileKind;
    file: Express.Multer.File;
  }) {
    if (!input.file) throw new BadRequestException("Arquivo nao enviado.");
    const maxMb = Number(this.config.get<string>("MAX_UPLOAD_MB") ?? "50");
    if (input.file.size > maxMb * 1024 * 1024) throw new BadRequestException(`Arquivo excede ${maxMb}MB.`);
    if (!this.isPdf(input.file)) throw new BadRequestException("Somente PDFs sao aceitos.");

    const root = this.config.get<string>("FRETEVISION_ROOT") ?? path.resolve(__dirname, "../../../..");
    const uploadRoot = this.config.get<string>("UPLOAD_DIR") ?? "./storage/uploads";
    const targetDir = path.resolve(root, uploadRoot, input.tenantId, input.auditId);
    await fs.mkdir(targetDir, { recursive: true });

    const safeName = this.safeName(input.file.originalname);
    const fileName = `${input.kind.toLowerCase()}-${Date.now()}-${safeName}`;
    const storagePath = path.join(targetDir, fileName);
    await fs.writeFile(storagePath, input.file.buffer);
    const checksum = crypto.createHash("sha256").update(input.file.buffer).digest("hex");

    return {
      kind: input.kind,
      originalName: path.basename(input.file.originalname),
      mimeType: input.file.mimetype,
      sizeBytes: input.file.size,
      storagePath,
      checksum
    };
  }

  private isPdf(file: Express.Multer.File) {
    return file.mimetype === "application/pdf" || file.originalname.toLowerCase().endsWith(".pdf");
  }

  private safeName(name: string) {
    const parsed = path.parse(name);
    const base = parsed.name.normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-zA-Z0-9_-]+/g, "-");
    return `${base || "arquivo"}.pdf`;
  }
}
