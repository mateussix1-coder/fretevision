import { BadRequestException, Injectable, NotFoundException } from "@nestjs/common";
import { AuditItemStatus, AuditStatus, FileKind, Prisma } from "@prisma/client";
import { AuditEngineService } from "../audit-engine/audit-engine.service";
import { FilesService } from "../files/files.service";
import { LogsService } from "../logs/logs.service";
import { PrismaService } from "../prisma/prisma.service";
import { CreateAuditDto, ListAuditItemsQuery } from "./dto";

@Injectable()
export class AuditsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly files: FilesService,
    private readonly engine: AuditEngineService,
    private readonly logs: LogsService
  ) {}

  async create(tenantId: string, userId: string, dto: CreateAuditDto) {
    if (dto.companyId) {
      const company = await this.prisma.company.findFirst({ where: { id: dto.companyId, tenantId, active: true } });
      if (!company) throw new BadRequestException("Empresa invalida para este tenant.");
    }
    const audit = await this.prisma.audit.create({
      data: {
        tenantId,
        userId,
        companyId: dto.companyId,
        title: dto.title,
        description: dto.description,
        toleranceCents: dto.toleranceCents ?? 50
      }
    });
    await this.logs.create({ tenantId, userId, auditId: audit.id, action: "audit.created", message: audit.title });
    return audit;
  }

  findAll(tenantId: string) {
    return this.prisma.audit.findMany({
      where: { tenantId },
      include: { company: true, files: true },
      orderBy: { createdAt: "desc" },
      take: 100
    });
  }

  async findOne(tenantId: string, id: string) {
    const audit = await this.prisma.audit.findFirst({
      where: { tenantId, id },
      include: { company: true, files: true, exports: true }
    });
    if (!audit) throw new NotFoundException("Auditoria nao encontrada.");
    return audit;
  }

  async uploadFile(tenantId: string, auditId: string, kind: FileKind, file: Express.Multer.File) {
    const audit = await this.findOne(tenantId, auditId);
    if (kind !== FileKind.REPORT_A && kind !== FileKind.REPORT_B) throw new BadRequestException("Tipo de arquivo invalido.");
    const stored = await this.files.storeAuditFile({ tenantId, auditId, kind, file });
    const result = await this.prisma.$transaction(async (tx) => {
      await tx.auditFile.deleteMany({ where: { auditId, kind } });
      const auditFile = await tx.auditFile.create({ data: { auditId, ...stored } });
      await tx.audit.update({ where: { id: audit.id }, data: { status: AuditStatus.UPLOADING } });
      return auditFile;
    });
    await this.logs.create({ tenantId, auditId, action: "audit.file.uploaded", message: `${kind}: ${stored.originalName}` });
    return result;
  }

  async process(tenantId: string, userId: string, auditId: string) {
    const audit = await this.findOne(tenantId, auditId);
    const reportA = audit.files.find((file) => file.kind === FileKind.REPORT_A);
    const reportB = audit.files.find((file) => file.kind === FileKind.REPORT_B);
    if (!reportA || !reportB) throw new BadRequestException("Envie os relatorios A e B antes de processar.");

    await this.prisma.audit.update({ where: { id: auditId }, data: { status: AuditStatus.PROCESSING, startedAt: new Date(), failedReason: null } });
    try {
      const result = await this.engine.process({
        auditId,
        tenantId,
        companyId: audit.companyId,
        toleranceCents: audit.toleranceCents,
        reportAPath: reportA.storagePath,
        reportBPath: reportB.storagePath
      });

      await this.prisma.$transaction(async (tx) => {
        await tx.auditItem.deleteMany({ where: { auditId } });
        if (result.items.length > 0) {
          await tx.auditItem.createMany({
            data: result.items.map((item) => ({
              auditId,
              cte: item.cte,
              status: item.status as AuditItemStatus,
              companyAValueCents: item.companyAValueCents,
              driverAValueCents: item.driverAValueCents,
              companyBValueCents: item.companyBValueCents,
              driverBValueCents: item.driverBValueCents,
              companyDifferenceCents: item.companyDifferenceCents,
              driverDifferenceCents: item.driverDifferenceCents,
              sourceA: item.sourceA as Prisma.InputJsonValue,
              sourceB: item.sourceB as Prisma.InputJsonValue,
              notes: item.notes
            }))
          });
        }
        await tx.audit.update({
          where: { id: auditId },
          data: {
            status: AuditStatus.COMPLETED,
            completedAt: new Date(),
            totalItems: result.summary.totalItems,
            matchedItems: result.summary.matchedItems,
            okItems: result.summary.okItems,
            okRoundingItems: result.summary.okRoundingItems,
            divergentItems: result.summary.divergentItems,
            missingInAItems: result.summary.missingInAItems,
            missingInBItems: result.summary.missingInBItems,
            warningItems: result.summary.warningItems,
            errorItems: result.summary.errorItems,
            totalDifferenceCents: result.summary.totalDifferenceCents
          }
        });
      });
      await this.logs.create({ tenantId, userId, auditId, action: "audit.processed", metadata: result.summary as unknown as Prisma.InputJsonValue });
      return this.findOne(tenantId, auditId);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      await this.prisma.audit.update({ where: { id: auditId }, data: { status: AuditStatus.FAILED, failedReason: message } });
      await this.logs.create({ tenantId, userId, auditId, action: "audit.failed", message });
      throw error;
    }
  }

  summary(tenantId: string, auditId: string) {
    return this.prisma.audit.findFirstOrThrow({
      where: { tenantId, id: auditId },
      select: {
        id: true,
        title: true,
        status: true,
        toleranceCents: true,
        totalItems: true,
        matchedItems: true,
        okItems: true,
        okRoundingItems: true,
        divergentItems: true,
        missingInAItems: true,
        missingInBItems: true,
        warningItems: true,
        errorItems: true,
        totalDifferenceCents: true
      }
    });
  }

  async items(tenantId: string, auditId: string, query: ListAuditItemsQuery) {
    await this.findOne(tenantId, auditId);
    return this.prisma.auditItem.findMany({
      where: {
        auditId,
        status: query.status ? (query.status as AuditItemStatus) : undefined,
        cte: query.search ? { contains: query.search } : undefined
      },
      orderBy: { cte: "asc" },
      take: 1000
    });
  }

  async remove(tenantId: string, auditId: string) {
    await this.findOne(tenantId, auditId);
    return this.prisma.audit.delete({ where: { id: auditId } });
  }
}
