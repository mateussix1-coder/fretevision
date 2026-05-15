import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class TenantsService {
  constructor(private readonly prisma: PrismaService) {}

  findForUser(userId: string) {
    return this.prisma.tenant.findMany({
      where: { active: true, users: { some: { userId } } },
      orderBy: { createdAt: "asc" }
    });
  }

  getScoped(tenantId: string) {
    return this.prisma.tenant.findFirstOrThrow({ where: { id: tenantId, active: true } });
  }
}
