const { PrismaClient, Prisma } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  const adminEmail = 'admin@example.com';
  const passwordHash = await bcrypt.hash('admin123', 10);
  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: { email: adminEmail, password: passwordHash, role: Prisma.Role.ADMIN },
  });

  await prisma.sweet.createMany({
    data: [
      { name: 'Ladoo', category: 'Traditional', price: 10.0, quantity: 20 },
      { name: 'Barfi', category: 'Milk', price: 15.5, quantity: 10 },
    ],
    skipDuplicates: true,
  });
}

main().catch((e) => { console.error(e); process.exit(1); }).finally(async () => { await prisma.$disconnect(); });
