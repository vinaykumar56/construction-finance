"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { ProjectStatus } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

function parseAmount(value: FormDataEntryValue | null): number {
  const n = Number(String(value ?? "").replace(/,/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : NaN;
}

function parseQuantity(value: FormDataEntryValue | null): number {
  const n = Number(String(value ?? "").replace(/,/g, ""));
  return Number.isFinite(n) && n > 0 ? n : NaN;
}

function parseDate(value: FormDataEntryValue | null): Date | null {
  const s = String(value ?? "").trim();
  if (!s) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

function parseStatus(value: FormDataEntryValue | null): ProjectStatus {
  const s = String(value ?? "NOT_STARTED");
  if (Object.values(ProjectStatus).includes(s as ProjectStatus)) {
    return s as ProjectStatus;
  }
  return ProjectStatus.NOT_STARTED;
}

export async function createProject(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const totalBudget = parseAmount(formData.get("totalBudget"));
  const status = parseStatus(formData.get("status"));
  const startDate = parseDate(formData.get("startDate"));
  const endDate = parseDate(formData.get("endDate"));
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (!name || Number.isNaN(totalBudget)) {
    throw new Error("Name and budget are required.");
  }

  const project = await prisma.project.create({
    data: { name, totalBudget, status, startDate, endDate, notes },
  });

  revalidatePath("/");
  redirect(`/projects/${project.id}`);
}

export async function updateProject(id: string, formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const totalBudget = parseAmount(formData.get("totalBudget"));
  const status = parseStatus(formData.get("status"));
  const startDate = parseDate(formData.get("startDate"));
  const endDate = parseDate(formData.get("endDate"));
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (!name || Number.isNaN(totalBudget)) {
    throw new Error("Name and budget are required.");
  }

  await prisma.project.update({
    where: { id },
    data: { name, totalBudget, status, startDate, endDate, notes },
  });

  revalidatePath("/");
  revalidatePath(`/projects/${id}`);
  redirect(`/projects/${id}`);
}

export async function deleteProject(id: string) {
  await prisma.project.delete({ where: { id } });
  revalidatePath("/");
  redirect("/");
}

export async function createVendor(formData: FormData) {
  const name = String(formData.get("name") ?? "").trim();
  const phone = String(formData.get("phone") ?? "").trim() || null;
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (!name) throw new Error("Vendor name is required.");

  await prisma.vendor.create({ data: { name, phone, notes } });
  revalidatePath("/vendors");
}

export async function createAssignment(projectId: string, formData: FormData) {
  const vendorId = String(formData.get("vendorId") ?? "");
  const newVendorName = String(formData.get("newVendorName") ?? "").trim();
  const agreedAmount = parseAmount(formData.get("agreedAmount"));
  const workTotal = parseAmount(formData.get("workTotal")) || 100;
  const workCompleted = parseAmount(formData.get("workCompleted")) || 0;
  const workUnit = String(formData.get("workUnit") ?? "%").trim() || "%";
  const startedOn = parseDate(formData.get("startedOn"));
  const finishedOn = parseDate(formData.get("finishedOn"));
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (Number.isNaN(agreedAmount)) {
    throw new Error("Agreed amount is required.");
  }

  let resolvedVendorId = vendorId;

  if (!resolvedVendorId && newVendorName) {
    const vendor = await prisma.vendor.create({
      data: { name: newVendorName },
    });
    resolvedVendorId = vendor.id;
  }

  if (!resolvedVendorId) {
    throw new Error("Select or create a vendor.");
  }

  const assignment = await prisma.vendorAssignment.create({
    data: {
      projectId,
      vendorId: resolvedVendorId,
      agreedAmount,
      workTotal,
      workCompleted: Math.min(workCompleted, workTotal),
      workUnit,
      startedOn,
      finishedOn,
      notes,
    },
  });

  revalidatePath(`/projects/${projectId}`);
  revalidatePath("/vendors");
  redirect(`/assignments/${assignment.id}`);
}

export async function updateAssignment(id: string, formData: FormData) {
  const agreedAmount = parseAmount(formData.get("agreedAmount"));
  const workTotal = parseAmount(formData.get("workTotal")) || 100;
  let workCompleted = parseAmount(formData.get("workCompleted")) || 0;
  const workUnit = String(formData.get("workUnit") ?? "%").trim() || "%";
  const startedOn = parseDate(formData.get("startedOn"));
  const finishedOn = parseDate(formData.get("finishedOn"));
  const notes = String(formData.get("notes") ?? "").trim() || null;

  if (Number.isNaN(agreedAmount)) {
    throw new Error("Agreed amount is required.");
  }

  workCompleted = Math.min(workCompleted, workTotal);

  const assignment = await prisma.vendorAssignment.update({
    where: { id },
    data: {
      agreedAmount,
      workTotal,
      workCompleted,
      workUnit,
      startedOn,
      finishedOn,
      notes,
    },
  });

  revalidatePath(`/projects/${assignment.projectId}`);
  revalidatePath(`/assignments/${id}`);
  redirect(`/assignments/${id}`);
}

export async function deleteAssignment(id: string) {
  const assignment = await prisma.vendorAssignment.delete({ where: { id } });
  revalidatePath(`/projects/${assignment.projectId}`);
  redirect(`/projects/${assignment.projectId}`);
}

export async function createPayment(assignmentId: string, formData: FormData) {
  const amount = parseAmount(formData.get("amount"));
  const paidOn = parseDate(formData.get("paidOn")) ?? new Date();
  const note = String(formData.get("note") ?? "").trim() || null;

  if (Number.isNaN(amount) || amount <= 0) {
    throw new Error("Payment amount must be greater than zero.");
  }

  const assignment = await prisma.payment.create({
    data: { vendorAssignmentId: assignmentId, amount, paidOn, note },
    include: { assignment: true },
  });

  revalidatePath(`/assignments/${assignmentId}`);
  revalidatePath(`/projects/${assignment.assignment.projectId}`);
  redirect(`/assignments/${assignmentId}`);
}

export async function deletePayment(id: string, assignmentId: string) {
  const payment = await prisma.payment.delete({
    where: { id },
    include: { assignment: true },
  });

  revalidatePath(`/assignments/${assignmentId}`);
  revalidatePath(`/projects/${payment.assignment.projectId}`);
  redirect(`/assignments/${assignmentId}`);
}

export async function createPurchaseItem(
  assignmentId: string,
  formData: FormData,
) {
  const name = String(formData.get("name") ?? "").trim();
  const quantity = parseQuantity(formData.get("quantity"));
  const unitCost = parseAmount(formData.get("unitCost"));
  const purchasedOn = parseDate(formData.get("purchasedOn")) ?? new Date();
  const note = String(formData.get("note") ?? "").trim() || null;

  if (!name || Number.isNaN(quantity) || Number.isNaN(unitCost)) {
    throw new Error("Item name, quantity, and unit cost are required.");
  }

  const item = await prisma.purchaseItem.create({
    data: {
      vendorAssignmentId: assignmentId,
      name,
      quantity,
      unitCost,
      purchasedOn,
      note,
    },
    include: { assignment: true },
  });

  revalidatePath(`/assignments/${assignmentId}`);
  revalidatePath(`/projects/${item.assignment.projectId}`);
  redirect(`/assignments/${assignmentId}`);
}

export async function deletePurchaseItem(id: string, assignmentId: string) {
  const item = await prisma.purchaseItem.delete({
    where: { id },
    include: { assignment: true },
  });

  revalidatePath(`/assignments/${assignmentId}`);
  revalidatePath(`/projects/${item.assignment.projectId}`);
  redirect(`/assignments/${assignmentId}`);
}
