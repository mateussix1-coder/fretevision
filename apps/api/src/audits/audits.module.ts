import { Module } from "@nestjs/common";
import { AuditEngineModule } from "../audit-engine/audit-engine.module";
import { ExportsModule } from "../exports/exports.module";
import { FilesModule } from "../files/files.module";
import { LogsModule } from "../logs/logs.module";
import { AuditsController } from "./audits.controller";
import { AuditsService } from "./audits.service";

@Module({
  imports: [AuditEngineModule, FilesModule, ExportsModule, LogsModule],
  controllers: [AuditsController],
  providers: [AuditsService],
  exports: [AuditsService]
})
export class AuditsModule {}
