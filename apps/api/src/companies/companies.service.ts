import { Injectable, NotFoundException } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateCompanyDto, UpdateCompanyDto } from "./dto";

@Injectable()
export class CompaniesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll(tenantId: string) {
    return this.prisma.company.findMany({ where: { tenantId, active: true }, orderBy: { name: "asc" } });
  }

  async findOne(tenantId: string, id: string) {
    const company = await this.prisma.company.findFirst({ where: { tenantId, id, active: true } });
    if (!company) throw new NotFoundException("Empresa nao encontrada.");
    return company;
  }

  create(tenantId: string, dto: CreateCompanyDto) {
    return this.prisma.company.create({ data: { tenantId, ...dto } });
  }

  async update(tenantId: string, id: string, dto: UpdateCompanyDto) {
    await this.findOne(tenantId, id);
    return this.prisma.company.update({ where: { id }, data: dto });
  }

  async remove(tenantId: string, id: string) {
    await this.findOne(tenantId, id);
    return this.prisma.company.update({ where: { id }, data: { active: false } });
  }
}
