import "dotenv/config";
import { ProjectStatus } from "../src/generated/prisma/client";
import { createDbClient } from "../src/lib/db";

async function main() {
  const { prisma, pool } = createDbClient();

  await prisma.purchaseItem.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.vendorAssignment.deleteMany();
  await prisma.project.deleteMany();
  await prisma.vendor.deleteMany();

  const project = await prisma.project.create({
    data: {
      name: "Villa Renovation — Phase 1",
      totalBudget: 2_000_000,
      status: ProjectStatus.IN_PROGRESS,
      startDate: new Date("2026-01-01"),
      notes: "Sample project with demo vendors and payments.",
    },
  });

  const plumber = await prisma.vendor.create({
    data: { name: "Rao Plumbing", phone: "+91 98765 43210" },
  });
  const electrical = await prisma.vendor.create({
    data: { name: "Sharma Electricals" },
  });

  const plumbingAssignment = await prisma.vendorAssignment.create({
    data: {
      projectId: project.id,
      vendorId: plumber.id,
      agreedAmount: 300_000,
      workTotal: 100,
      workCompleted: 60,
      workUnit: "%",
      startedOn: new Date("2026-01-10"),
    },
  });

  const electricalAssignment = await prisma.vendorAssignment.create({
    data: {
      projectId: project.id,
      vendorId: electrical.id,
      agreedAmount: 450_000,
      workTotal: 100,
      workCompleted: 25,
      workUnit: "%",
      startedOn: new Date("2026-02-01"),
    },
  });

  await prisma.payment.createMany({
    data: [
      {
        vendorAssignmentId: plumbingAssignment.id,
        amount: 100_000,
        paidOn: new Date("2026-01-15"),
        note: "Advance",
      },
      {
        vendorAssignmentId: plumbingAssignment.id,
        amount: 50_000,
        paidOn: new Date("2026-02-20"),
      },
      {
        vendorAssignmentId: electricalAssignment.id,
        amount: 150_000,
        paidOn: new Date("2026-02-10"),
        note: "Mobilization",
      },
    ],
  });

  await prisma.purchaseItem.createMany({
    data: [
      {
        vendorAssignmentId: plumbingAssignment.id,
        name: "PVC pipes (2 inch)",
        quantity: 50,
        unitCost: 420,
        purchasedOn: new Date("2026-01-12"),
      },
      {
        vendorAssignmentId: plumbingAssignment.id,
        name: "CPVC fittings kit",
        quantity: 1,
        unitCost: 8_500,
        purchasedOn: new Date("2026-01-18"),
        note: "Bathroom line",
      },
      {
        vendorAssignmentId: electricalAssignment.id,
        name: "Copper wire 2.5 sqmm",
        quantity: 200,
        unitCost: 95,
        purchasedOn: new Date("2026-02-05"),
      },
      {
        vendorAssignmentId: electricalAssignment.id,
        name: "MCB distribution box",
        quantity: 2,
        unitCost: 3_200,
        purchasedOn: new Date("2026-02-08"),
      },
    ],
  });

  console.log("Seeded demo project:", project.name);
  await pool.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
