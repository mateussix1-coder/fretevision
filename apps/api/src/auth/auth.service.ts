import { Injectable, UnauthorizedException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import bcrypt from "bcryptjs";
import { PrismaService } from "../prisma/prisma.service";
import { LoginDto } from "./dto";

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService
  ) {}

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase() },
      include: { memberships: { include: { tenant: true }, orderBy: { createdAt: "asc" } } }
    });
    if (!user?.passwordHash || !user.active) throw new UnauthorizedException("Credenciais invalidas.");
    const valid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!valid) throw new UnauthorizedException("Credenciais invalidas.");

    const membership = user.memberships.find((item) => item.tenant.active);
    if (!membership) throw new UnauthorizedException("Usuario sem tenant ativo.");

    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      tenantId: membership.tenantId,
      role: membership.role,
      email: user.email
    });

    return {
      accessToken,
      user: { id: user.id, name: user.name, email: user.email, avatarUrl: user.avatarUrl },
      tenant: membership.tenant,
      role: membership.role
    };
  }

  async me(userId: string, tenantId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, name: true, email: true, avatarUrl: true, memberships: { where: { tenantId }, include: { tenant: true } } }
    });
    return user;
  }
}
