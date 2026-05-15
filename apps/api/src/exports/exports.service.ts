import { Injectable, NotFoundException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { FileKind } from "@prisma/client";
import ExcelJS from "exceljs";
import fs from "node:fs";
import fsp from "node:fs/promises";
import path from "node:path";
import PDFDocument from "pdfkit";
import { centsToMoneyBR } from "@fretevision/shared";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class ExportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService
  ) {}

  async xlsx(tenantId: string, auditId: string) {
    const data = await this.loadAudit(tenantId, auditId);
    const workbook = new ExcelJS.Workbook();
    workbook.creator = "FreteVision";

    const summary = workbook.addWorksheet("Resumo");
    summary.addRows([
      ["FreteVision - Resumo de Auditoria"],
      ["Auditoria", data.title],
      ["Empresa", data.company?.name ?? "-"],
      ["Tolerancia", centsToMoneyBR(data.toleranceCents)],
      ["Total", data.totalItems],
      ["OK", data.okItems],
      ["OK arredondamento", data.okRoundingItems],
      ["Divergentes", data.divergentItems],
      ["Faltantes no A", data.missingInAItems],
      ["Faltantes no B", data.missingInBItems],
      ["Impacto", centsToMoneyBR(data.totalDifferenceCents)]
    ]);
    summary.columns = [{ width: 28 }, { width: 36 }];

    this.writeItems(workbook.addWorksheet("Todos os itens"), data.items);
    this.writeItems(workbook.addWorksheet("Divergentes"), data.items.filter((item) => item.status === "DIVERGENT"));
    this.writeItems(
      workbook.addWorksheet("Faltantes no A"),
      data.items.filter((item) => item.status === "MISSING_IN_A")
    );
    this.writeItems(
      workbook.addWorksheet("Faltantes no B"),
      data.items.filter((item) => item.status === "MISSING_IN_B")
    );

    const target = await this.exportPath(tenantId, auditId, "auditoria.xlsx");
    await workbook.xlsx.writeFile(target);
    await this.prisma.exportFile.create({
      data: {
        auditId,
        kind: FileKind.EXPORT_XLSX,
        fileName: "auditoria.xlsx",
        mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        storagePath: target,
        sizeBytes: (await fsp.stat(target)).size
      }
    });
    return { path: target, name: `fretevision-${auditId}.xlsx` };
  }

  async pdf(tenantId: string, auditId: string) {
    const data = await this.loadAudit(tenantId, auditId);
    const target = await this.exportPath(tenantId, auditId, "auditoria.pdf");

    await new Promise<void>((resolve, reject) => {
      const doc = new PDFDocument({ margin: 42, size: "A4", layout: "landscape" });
      const stream = fs.createWriteStream(target);
      stream.on("finish", resolve);
      stream.on("error", reject);
      doc.pipe(stream);

      doc.fontSize(22).fillColor("#10233a").text("FreteVision - Relatorio de Auditoria");
      doc.moveDown(0.4).fontSize(10).fillColor("#64748b").text(`Auditoria: ${data.title}`);
      doc.text(`Empresa: ${data.company?.name ?? "-"}`);
      doc.text(`Tolerancia: ${centsToMoneyBR(data.toleranceCents)}`);
      doc.text(`Gerado em: ${new Date().toLocaleString("pt-BR")}`);
      doc.moveDown();

      const metrics = [
        ["Total", data.totalItems],
        ["OK", data.okItems],
        ["OK arred.", data.okRoundingItems],
        ["Divergentes", data.divergentItems],
        ["Faltante A", data.missingInAItems],
        ["Faltante B", data.missingInBItems],
        ["Impacto", centsToMoneyBR(data.totalDifferenceCents)]
      ];
      doc.fontSize(11).fillColor("#0f172a");
      metrics.forEach(([label, value]) => doc.text(`${label}: ${value}`));

      doc.moveDown().fontSize(13).text("Principais divergencias");
      doc.fontSize(8).fillColor("#334155");
      const rows = data.items.filter((item) => item.status !== "OK").slice(0, 28);
      rows.forEach((item) => {
        doc.text(
          `${item.cte} | ${item.status} | Empresa ${centsToMoneyBR(item.companyDifferenceCents)} | Motorista ${centsToMoneyBR(item.driverDifferenceCents)}`
        );
      });
      if (rows.length === 0) doc.text("Nenhuma divergencia encontrada.");
      doc.end();
    });

    await this.prisma.exportFile.create({
      data: {
        auditId,
        kind: FileKind.EXPORT_PDF,
        fileName: "auditoria.pdf",
        mimeType: "application/pdf",
        storagePath: target,
        sizeBytes: (await fsp.stat(target)).size
      }
    });
    return { path: target, name: `fretevision-${auditId}.pdf` };
  }

  private writeItems(sheet: ExcelJS.Worksheet, items: Awaited<ReturnType<ExportsService["loadAudit"]>>["items"]) {
    sheet.columns = [
      { header: "CTE", key: "cte", width: 14 },
      { header: "Status", key: "status", width: 18 },
      { header: "Empresa A", key: "empresaA", width: 16 },
      { header: "Empresa B", key: "empresaB", width: 16 },
      { header: "Dif. Empresa", key: "difEmpresa", width: 16 },
      { header: "Motorista A", key: "motoristaA", width: 16 },
      { header: "Motorista B", key: "motoristaB", width: 16 },
      { header: "Dif. Motorista", key: "difMotorista", width: 16 },
      { header: "Obs.", key: "notes", width: 36 }
    ];
    items.forEach((item) =>
      sheet.addRow({
        cte: item.cte,
        status: item.status,
        empresaA: centsToMoneyBR(item.companyAValueCents),
        empresaB: centsToMoneyBR(item.companyBValueCents),
        difEmpresa: centsToMoneyBR(item.companyDifferenceCents),
        motoristaA: centsToMoneyBR(item.driverAValueCents),
        motoristaB: centsToMoneyBR(item.driverBValueCents),
        difMotorista: centsToMoneyBR(item.driverDifferenceCents),
        notes: item.notes ?? ""
      })
    );
    sheet.getRow(1).font = { bold: true, color: { argb: "FFFFFFFF" } };
    sheet.getRow(1).fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF10233A" } };
  }

  private async loadAudit(tenantId: string, auditId: string) {
    const audit = await this.prisma.audit.findFirst({
      where: { id: auditId, tenantId },
      include: { company: true, items: { orderBy: { cte: "asc" } } }
    });
    if (!audit) throw new NotFoundException("Auditoria nao encontrada.");
    return audit;
  }

  private async exportPath(tenantId: string, auditId: string, fileName: string) {
    const root = this.config.get<string>("FRETEVISION_ROOT") ?? path.resolve(__dirname, "../../../..");
    const exportRoot = this.config.get<string>("EXPORT_DIR") ?? "./storage/exports";
    const dir = path.resolve(root, exportRoot, tenantId, auditId);
    await fsp.mkdir(dir, { recursive: true });
    return path.join(dir, fileName);
  }
}
