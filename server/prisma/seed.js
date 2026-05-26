// prisma/seed.js
// Run: node prisma/seed.js  (after migration)

const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Users
  const adminHash = await bcrypt.hash('admin1234', 10);
  const techHash  = await bcrypt.hash('tech1234', 10);

  const admin = await prisma.user.upsert({
    where: { email: 'admin@usa.edu.ph' },
    update: {},
    create: {
      name: 'System Admin',
      email: 'admin@usa.edu.ph',
      passwordHash: adminHash,
      role: 'ADMIN',
      department: 'IT Department',
    },
  });

  const tech = await prisma.user.upsert({
    where: { email: 'tech.juan@usa.edu.ph' },
    update: {},
    create: {
      name: 'Juan Dela Cruz',
      email: 'tech.juan@usa.edu.ph',
      passwordHash: techHash,
      role: 'TECHNICIAN',
      department: 'IT Department',
    },
  });

  // Labs
  const lab1 = await prisma.laboratory.upsert({
    where: { id: 'lab-cy01' },
    update: {},
    create: {
      id: 'lab-cy01',
      name: 'Computer Lab 1',
      building: 'CY Building',
      floor: 1,
      room: 'CY-101',
      capacity: 40,
    },
  });

  const lab2 = await prisma.laboratory.upsert({
    where: { id: 'lab-cy02' },
    update: {},
    create: {
      id: 'lab-cy02',
      name: 'Computer Lab 2',
      building: 'CY Building',
      floor: 2,
      room: 'CY-201',
      capacity: 40,
    },
  });

  // Sample assets
  const sampleAssets = [
    { assetTag: 'PC-CY01-001', name: 'Desktop PC', type: 'DESKTOP_PC', brand: 'HP', model: 'EliteDesk 800', status: 'OPERATIONAL', laboratoryId: lab1.id },
    { assetTag: 'PC-CY01-034', name: 'Desktop PC', type: 'DESKTOP_PC', brand: 'HP', model: 'EliteDesk 800', status: 'CRITICAL',     laboratoryId: lab1.id },
    { assetTag: 'MON-CY01-001', name: 'Monitor 24"', type: 'MONITOR', brand: 'Dell', model: 'P2422H', status: 'OPERATIONAL', laboratoryId: lab1.id },
    { assetTag: 'PRJ-F301', name: 'Projector', type: 'PROJECTOR', brand: 'Epson', model: 'EB-X51', status: 'UNDER_MAINTENANCE', laboratoryId: lab2.id },
    { assetTag: 'PRT-CY01-001', name: 'Printer', type: 'PRINTER', brand: 'Canon', model: 'PIXMA G3010', status: 'OPERATIONAL', laboratoryId: lab1.id },
  ];

  for (const a of sampleAssets) {
    await prisma.asset.upsert({
      where: { assetTag: a.assetTag },
      update: {},
      create: {
        ...a,
        purchaseDate: new Date('2023-06-01'),
        nextMaintenanceAt: new Date('2026-07-01'),
        assignedPersonnel: 'Lab Custodian',
      },
    });
  }

  // Seed an audit log
  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      action: 'SEED',
      details: { message: 'Database seeded successfully' },
    },
  });

  console.log('✅ Seed complete!');
  console.log('   Admin login:  admin@usa.edu.ph / admin1234');
  console.log('   Tech login:   tech.juan@usa.edu.ph / tech1234');
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
