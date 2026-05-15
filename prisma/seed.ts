import { PrismaClient, UserRole } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const passwordHash = await bcrypt.hash("Admin@123456", 12);

  const tenant = await prisma.tenant.upsert({
    where: { slug: "fretevision-demo" },
    update: {},
    create: {
      name: "FreteVision Logistica",
      slug: "fretevision-demo",
      document: "00.000.000/0001-00"
    }
  });

  const user = await prisma.user.upsert({
    where: { email: "admin@fretevision.com" },
    update: { passwordHash, active: true },
    create: {
      name: "Mateus Santos",
      email: "admin@fretevision.com",
      passwordHash,
      avatarUrl: "https://api.dicebear.com/8.x/initials/svg?seed=Mateus%20Santos"
    }
  });

  await prisma.membership.upsert({
    where: { tenantId_userId: { tenantId: tenant.id, userId: user.id } },
    update: { role: UserRole.OWNER },
    create: { tenantId: tenant.id, userId: user.id, role: UserRole.OWNER }
  });

  await prisma.company.upsert({
    where: { id: "demo-company-fretevision" },
    update: {},
    create: {
      id: "demo-company-fretevision",
      tenantId: tenant.id,
      name: "Cliente Demo",
      code: "DEMO",
      document: "11.111.111/0001-11"
    }
  });

  await prisma.auditSetting.upsert({
    where: { tenantId: tenant.id },
    update: {},
    create: {
      tenantId: tenant.id,
      defaultToleranceCents: 50,
      roundingToleranceCents: 50,
      useFallbackFields: true
    }
  });
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
