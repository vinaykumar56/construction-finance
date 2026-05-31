import { prisma } from "@/lib/prisma";
import type { AssignmentWithFinances } from "@/lib/finance";

const assignmentInclude = {
  payments: true,
  purchaseItems: { orderBy: { purchasedOn: "desc" as const } },
  vendor: { select: { id: true, name: true, phone: true } },
};

export async function getProjectsWithStats() {
  const projects = await prisma.project.findMany({
    orderBy: { updatedAt: "desc" },
    include: {
      assignments: { include: assignmentInclude },
    },
  });

  return projects.map((project) => ({
    ...project,
    assignments: project.assignments as AssignmentWithFinances[],
  }));
}

export async function getProjectById(id: string) {
  const project = await prisma.project.findUnique({
    where: { id },
    include: {
      assignments: {
        include: {
          ...assignmentInclude,
          payments: { orderBy: { paidOn: "desc" } },
        },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!project) return null;

  return {
    ...project,
    assignments: project.assignments as AssignmentWithFinances[],
  };
}

export async function getAssignmentById(id: string) {
  const assignment = await prisma.vendorAssignment.findUnique({
    where: { id },
    include: {
      project: true,
      vendor: true,
      payments: { orderBy: { paidOn: "desc" } },
      purchaseItems: { orderBy: { purchasedOn: "desc" } },
    },
  });

  if (!assignment) return null;

  return assignment as AssignmentWithFinances & {
    project: { id: string; name: string };
    vendor: { id: string; name: string; phone: string | null };
  };
}

export async function getAllVendors() {
  return prisma.vendor.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { assignments: true } },
    },
  });
}
