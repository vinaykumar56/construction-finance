import type {
  Payment,
  ProjectStatus,
  PurchaseItem,
  VendorAssignment,
} from "@/generated/prisma/client";

export type AssignmentWithFinances = VendorAssignment & {
  payments: Payment[];
  purchaseItems: PurchaseItem[];
  vendor: { id: string; name: string; phone: string | null };
};

/** @deprecated Use AssignmentWithFinances */
export type AssignmentWithPayments = AssignmentWithFinances;

export function sumPayments(payments: { amount: number }[]): number {
  return payments.reduce((sum, p) => sum + p.amount, 0);
}

export function getItemLineTotal(item: {
  quantity: number;
  unitCost: number;
}): number {
  return item.quantity * item.unitCost;
}

export function sumPurchaseItems(
  items: { quantity: number; unitCost: number }[],
): number {
  return items.reduce((sum, item) => sum + getItemLineTotal(item), 0);
}

export function getAssignmentPaid(assignment: AssignmentWithFinances): number {
  return sumPayments(assignment.payments);
}

export function getAssignmentItemsCost(
  assignment: AssignmentWithFinances,
): number {
  return sumPurchaseItems(assignment.purchaseItems);
}

/** Payments to vendor + materials/items purchased for their work */
export function getAssignmentSpend(assignment: AssignmentWithFinances): number {
  return getAssignmentPaid(assignment) + getAssignmentItemsCost(assignment);
}

export function getAssignmentOwed(assignment: AssignmentWithFinances): number {
  return Math.max(0, assignment.agreedAmount - getAssignmentPaid(assignment));
}

export function getWorkPercent(
  workCompleted: number,
  workTotal: number,
): number {
  if (workTotal <= 0) return 0;
  return Math.min(100, Math.max(0, (workCompleted / workTotal) * 100));
}

export function getAssignmentStatus(assignment: AssignmentWithFinances): string {
  const paid = getAssignmentPaid(assignment);
  const workPercent = getWorkPercent(
    assignment.workCompleted,
    assignment.workTotal,
  );

  if (assignment.finishedOn || workPercent >= 100) {
    return paid >= assignment.agreedAmount ? "Completed & paid" : "Work done";
  }
  if (
    assignment.startedOn ||
    paid > 0 ||
    assignment.workCompleted > 0 ||
    assignment.purchaseItems.length > 0
  ) {
    return "Active";
  }
  return "Not started";
}

export function getProjectSpent(assignments: AssignmentWithFinances[]): number {
  return assignments.reduce((sum, a) => sum + getAssignmentSpend(a), 0);
}

export function getProjectPaymentsTotal(
  assignments: AssignmentWithFinances[],
): number {
  return assignments.reduce((sum, a) => sum + getAssignmentPaid(a), 0);
}

export function getProjectItemsTotal(
  assignments: AssignmentWithFinances[],
): number {
  return assignments.reduce((sum, a) => sum + getAssignmentItemsCost(a), 0);
}

export function getProjectRemaining(
  totalBudget: number,
  spent: number,
): number {
  return totalBudget - spent;
}

export function getPercentSpent(totalBudget: number, spent: number): number {
  if (totalBudget <= 0) return spent > 0 ? 100 : 0;
  return Math.min(100, Math.max(0, (spent / totalBudget) * 100));
}

export function isOverBudget(totalBudget: number, spent: number): boolean {
  return spent > totalBudget;
}

export function getVendorAgreedTotal(
  assignments: AssignmentWithFinances[],
): number {
  return assignments.reduce((sum, a) => sum + a.agreedAmount, 0);
}

export function getAverageWorkPercent(
  assignments: AssignmentWithFinances[],
): number {
  if (assignments.length === 0) return 0;
  const total = assignments.reduce(
    (sum, a) => sum + getWorkPercent(a.workCompleted, a.workTotal),
    0,
  );
  return total / assignments.length;
}

export const PROJECT_STATUS_LABELS: Record<ProjectStatus, string> = {
  NOT_STARTED: "Not started",
  IN_PROGRESS: "In progress",
  COMPLETED: "Completed",
  ON_HOLD: "On hold",
};
