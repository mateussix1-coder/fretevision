import { Body, Controller, Delete, Get, Param, Post, Query, Res, UploadedFile, UseGuards, UseInterceptors } from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { ApiBearerAuth, ApiConsumes, ApiTags } from "@nestjs/swagger";
import { FileKind } from "@prisma/client";
import { Response } from "express";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { CurrentUser, AuthenticatedUser } from "../common/current-user.decorator";
import { ExportsService } from "../exports/exports.service";
import { AuditsService } from "./audits.service";
import { CreateAuditDto, ListAuditItemsQuery } from "./dto";

@ApiTags("audits")
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller("audits")
export class AuditsController {
  constructor(
    private readonly audits: AuditsService,
    private readonly exports: ExportsService
  ) {}

  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateAuditDto) {
    return this.audits.create(user.tenantId, user.userId, dto);
  }

  @Get()
  findAll(@CurrentUser() user: AuthenticatedUser) {
    return this.audits.findAll(user.tenantId);
  }

  @Get(":id")
  findOne(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.audits.findOne(user.tenantId, id);
  }

  @ApiConsumes("multipart/form-data")
  @Post(":id/files")
  @UseInterceptors(FileInterceptor("file", { limits: { files: 1 } }))
  upload(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Query("kind") kind: FileKind,
    @UploadedFile() file: Express.Multer.File
  ) {
    return this.audits.uploadFile(user.tenantId, id, kind, file);
  }

  @Post(":id/process")
  process(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.audits.process(user.tenantId, user.userId, id);
  }

  @Post(":id/reprocess")
  reprocess(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.audits.process(user.tenantId, user.userId, id);
  }

  @Get(":id/summary")
  summary(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.audits.summary(user.tenantId, id);
  }

  @Get(":id/items")
  items(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string, @Query() query: ListAuditItemsQuery) {
    return this.audits.items(user.tenantId, id, query);
  }

  @Get(":id/export/xlsx")
  async exportXlsx(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string, @Res() res: Response) {
    const file = await this.exports.xlsx(user.tenantId, id);
    res.download(file.path, file.name);
  }

  @Get(":id/export/pdf")
  async exportPdf(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string, @Res() res: Response) {
    const file = await this.exports.pdf(user.tenantId, id);
    res.download(file.path, file.name);
  }

  @Delete(":id")
  remove(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.audits.remove(user.tenantId, id);
  }
}
