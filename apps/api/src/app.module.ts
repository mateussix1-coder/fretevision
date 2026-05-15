import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { AuthModule } from "./auth/auth.module";
import { AuditEngineModule } from "./audit-engine/audit-engine.module";
import { AuditsModule } from "./audits/audits.module";
import { CompaniesModule } from "./companies/companies.module";
import { ExportsModule } from "./exports/exports.module";
import { FilesModule } from "./files/files.module";
import { HealthModule } from "./health/health.module";
import { LogsModule } from "./logs/logs.module";
import { PrismaModule } from "./prisma/prisma.module";
import { TenantsModule } from "./tenants/tenants.module";
import { UsersModule } from "./users/users.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    LogsModule,
    UsersModule,
    TenantsModule,
    AuthModule,
    CompaniesModule,
    FilesModule,
    AuditEngineModule,
    ExportsModule,
    AuditsModule,
    HealthModule
  ]
})
export class AppModule {}
