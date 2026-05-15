import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { PrismaService } from "../prisma/prisma.service";

type JwtPayload = {
  sub: string;
  tenantId: string;
  role: string;
  email: string;
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly prisma: PrismaService
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.get<string>("JWT_SECRET") ?? "change-me"
    });
  }

  async validate(payload: JwtPayload) {
    const membership = await this.prisma.membership.findFirst({
      where: { tenantId: payload.tenantId, userId: payload.sub, user: { active: true }, tenant: { active: true } }
    });
    if (!membership) throw new UnauthorizedException("Usuario sem acesso ao tenant.");
    return { userId: payload.sub, tenantId: payload.tenantId, role: payload.role, email: payload.email };
  }
}
