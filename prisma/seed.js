import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Starting database seed...");

  // Clear existing data to avoid conflicts
  await prisma.loan.deleteMany();
  await prisma.asset.deleteMany();
  await prisma.user.deleteMany();
  console.log("Cleared existing data");

  // Create Users
  const users = await Promise.all([
    // Admin
    prisma.user.create({
      data: {
        name: "Sarah Admin",
        role: "ADMIN",
      },
    }),
    // Technicians
    prisma.user.create({
      data: {
        name: "Mike Tech",
        role: "TECHNICIAN",
      },
    }),
    prisma.user.create({
      data: {
        name: "Lisa Support",
        role: "TECHNICIAN",
      },
    }),
    // Staff
    prisma.user.create({
      data: {
        name: "John Staff",
        role: "STAFF",
      },
    }),
    prisma.user.create({
      data: {
        name: "Emma Employee",
        role: "STAFF",
      },
    }),
  ]);
  console.log(`✓ Created ${users.length} users`);

  // Create Assets
  const assets = await Promise.all([
    prisma.asset.create({
      data: {
        name: "MacBook Pro 16-inch",
        status: "READY",
      },
    }),
    prisma.asset.create({
      data: {
        name: "Dell XPS 15",
        status: "LOANED",
      },
    }),
    prisma.asset.create({
      data: {
        name: "Sony A7 III Camera",
        status: "READY",
      },
    }),
    prisma.asset.create({
      data: {
        name: "iPad Pro 12.9",
        status: "IN_REPAIR",
      },
    }),
    prisma.asset.create({
      data: {
        name: "Epson Projector EX3280",
        status: "READY",
      },
    }),
  ]);
  console.log(`✓ Created ${assets.length} assets`);

  // Create Loans
  const loans = await Promise.all([
    // Active loan (Dell XPS - currently loaned out)
    prisma.loan.create({
      data: {
        borrowerId: users[3].id, // John Staff
        approverId: users[1].id, // Mike Tech
        assetId: assets[1].id, // Dell XPS
        status: "ACTIVE",
        dateOut: new Date("2025-01-15"),
        dateDue: new Date("2025-02-15"),
      },
    }),
    // Pending approval
    prisma.loan.create({
      data: {
        borrowerId: users[4].id, // Emma Employee
        assetId: assets[0].id, // MacBook Pro
        status: "REQUESTED",
      },
    }),
    // Overdue loans (ACTIVE but past due date)
    prisma.loan.create({
      data: {
        borrowerId: users[3].id, // John Staff
        approverId: users[2].id, // Lisa Support
        assetId: assets[2].id, // Sony A7 III Camera
        status: "ACTIVE",
        dateOut: new Date("2024-12-01"),
        dateDue: new Date("2024-12-15"),
      },
    }),
    prisma.loan.create({
      data: {
        borrowerId: users[4].id, // Emma Employee
        approverId: users[1].id, // Mike Tech
        assetId: assets[4].id, // Epson Projector
        status: "ACTIVE",
        dateOut: new Date("2024-11-20"),
        dateDue: new Date("2024-12-20"),
      },
    }),
  ]);
  console.log(`✓ Created ${loans.length} loans`);

  console.log("\n🎉 Seed completed successfully!");
  console.log("\n📊 Summary:");
  console.log(`   Users: ${users.length}`);
  console.log(`   - 1 Admin: ${users[0].name}`);
  console.log(`   - 2 Technicians: ${users[1].name}, ${users[2].name}`);
  console.log(`   - 2 Staff: ${users[3].name}, ${users[4].name}`);
  console.log(`\n   Assets: ${assets.length}`);
  console.log(`   - 3 READY (available)`);
  console.log(`   - 1 LOANED (in use)`);
  console.log(`   - 1 IN_REPAIR`);
  console.log(`\n   Loans: ${loans.length}`);
  console.log(`   - 1 ACTIVE (currently loaned)`);
  console.log(`   - 2 ACTIVE (overdue - past due date)`);
  console.log(`   - 1 REQUESTED (pending approval)`);
  console.log("\n💡 Try creating a loan with borrowerId: 4 and assetId: 3");
}

main()
  .catch((e) => {
    console.error("❌ Error seeding database:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });