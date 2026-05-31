import Link from "next/link";
import { notFound } from "next/navigation";
import { ProgressBar } from "@/components/projects/progress-bar";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import {
  createPayment,
  createPurchaseItem,
  deleteAssignment,
  deletePayment,
  deletePurchaseItem,
  updateAssignment,
} from "@/app/actions";
import {
  Field,
  SubmitButton,
  inputClassName,
  textareaClassName,
} from "@/components/ui/form-fields";
import { formatDate, formatINR, formatPercent, toInputDate } from "@/lib/format";
import {
  getAssignmentItemsCost,
  getAssignmentOwed,
  getAssignmentPaid,
  getAssignmentSpend,
  getAssignmentStatus,
  getItemLineTotal,
  getWorkPercent,
} from "@/lib/finance";
import { getAssignmentById } from "@/lib/queries";

export default async function AssignmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const assignment = await getAssignmentById(id);
  if (!assignment) notFound();

  const paid = getAssignmentPaid(assignment);
  const itemsCost = getAssignmentItemsCost(assignment);
  const totalSpend = getAssignmentSpend(assignment);
  const owed = getAssignmentOwed(assignment);
  const workPercent = getWorkPercent(
    assignment.workCompleted,
    assignment.workTotal,
  );
  const status = getAssignmentStatus(assignment);

  const updateWithId = updateAssignment.bind(null, id);
  const deleteWithId = deleteAssignment.bind(null, id);
  const addPayment = createPayment.bind(null, id);
  const addPurchaseItem = createPurchaseItem.bind(null, id);

  return (
    <div className="space-y-8">
      <div>
        <Link
          href={`/projects/${assignment.projectId}`}
          className="text-sm text-stone-500 transition hover:text-stone-800"
        >
          ← {assignment.project.name}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">{assignment.vendor.name}</h1>
        {assignment.vendor.phone ? (
          <p className="text-sm text-stone-600">{assignment.vendor.phone}</p>
        ) : null}
        <div className="mt-2">
          <Badge variant="info">{status}</Badge>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
        <StatCard label="Agreed (labour/contract)" value={formatINR(assignment.agreedAmount)} />
        <StatCard label="Paid to vendor" value={formatINR(paid)} tone="success" />
        <StatCard label="Items purchased" value={formatINR(itemsCost)} tone="warning" />
        <StatCard
          label="Total spend"
          value={formatINR(totalSpend)}
          hint="Payments + item costs"
        />
        <StatCard
          label="Owed to vendor"
          value={formatINR(owed)}
          tone={owed > 0 ? "warning" : "success"}
        />
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
        <p className="mb-2 text-sm font-medium text-stone-700">Work progress</p>
        <ProgressBar percent={workPercent} tone="sky" />
        <p className="mt-2 text-xs text-stone-500">
          {formatPercent(workPercent)} — {assignment.workCompleted} /{" "}
          {assignment.workTotal} {assignment.workUnit}
          <span className="mx-2">·</span>
          {formatDate(assignment.startedOn)} → {formatDate(assignment.finishedOn)}
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Record payment</h2>
          <form
            action={addPayment}
            className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm"
          >
            <Field label="Amount (INR)">
              <input
                name="amount"
                type="number"
                min="1"
                step="1"
                required
                className={inputClassName}
              />
            </Field>
            <Field label="Paid on">
              <input
                name="paidOn"
                type="date"
                defaultValue={toInputDate(new Date())}
                className={inputClassName}
              />
            </Field>
            <Field label="Note">
              <input name="note" className={inputClassName} placeholder="Optional" />
            </Field>
            <SubmitButton>Add payment</SubmitButton>
          </form>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Add purchased item</h2>
          <form
            action={addPurchaseItem}
            className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm"
          >
            <Field label="Item name">
              <input
                name="name"
                required
                className={inputClassName}
                placeholder="e.g. PVC pipes, cement bags"
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Quantity">
                <input
                  name="quantity"
                  type="number"
                  min="0.01"
                  step="0.01"
                  defaultValue={1}
                  required
                  className={inputClassName}
                />
              </Field>
              <Field label="Unit cost (INR)">
                <input
                  name="unitCost"
                  type="number"
                  min="0"
                  step="1"
                  required
                  className={inputClassName}
                />
              </Field>
            </div>
            <Field label="Purchased on">
              <input
                name="purchasedOn"
                type="date"
                defaultValue={toInputDate(new Date())}
                className={inputClassName}
              />
            </Field>
            <Field label="Note">
              <input name="note" className={inputClassName} placeholder="Optional" />
            </Field>
            <SubmitButton>Add item</SubmitButton>
          </form>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold">Update vendor details</h2>
          <form
            action={updateWithId}
            className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm"
          >
            <Field label="Agreed amount (INR)">
              <input
                name="agreedAmount"
                type="number"
                min="0"
                step="1"
                required
                defaultValue={assignment.agreedAmount}
                className={inputClassName}
              />
            </Field>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Work total">
                <input
                  name="workTotal"
                  type="number"
                  min="0"
                  step="0.01"
                  defaultValue={assignment.workTotal}
                  className={inputClassName}
                />
              </Field>
              <Field label="Completed">
                <input
                  name="workCompleted"
                  type="number"
                  min="0"
                  step="0.01"
                  defaultValue={assignment.workCompleted}
                  className={inputClassName}
                />
              </Field>
              <Field label="Unit">
                <input
                  name="workUnit"
                  defaultValue={assignment.workUnit}
                  className={inputClassName}
                />
              </Field>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Started on">
                <input
                  name="startedOn"
                  type="date"
                  defaultValue={toInputDate(assignment.startedOn)}
                  className={inputClassName}
                />
              </Field>
              <Field label="Finished on">
                <input
                  name="finishedOn"
                  type="date"
                  defaultValue={toInputDate(assignment.finishedOn)}
                  className={inputClassName}
                />
              </Field>
            </div>
            <Field label="Notes">
              <textarea
                name="notes"
                defaultValue={assignment.notes ?? ""}
                className={textareaClassName}
              />
            </Field>
            <SubmitButton>Save changes</SubmitButton>
          </form>
        </section>
      </div>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Purchased items</h2>
        {assignment.purchaseItems.length === 0 ? (
          <p className="text-sm text-stone-600">
            No items recorded yet. Add materials or supplies bought for this
            vendor&apos;s work.
          </p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Qty</th>
                  <th className="px-4 py-3">Unit cost</th>
                  <th className="px-4 py-3">Line total</th>
                  <th className="px-4 py-3">Note</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {assignment.purchaseItems.map((item) => {
                  const removeItem = deletePurchaseItem.bind(null, item.id, id);
                  const lineTotal = getItemLineTotal(item);
                  return (
                    <tr
                      key={item.id}
                      className="border-b border-stone-100 last:border-0"
                    >
                      <td className="px-4 py-3">{formatDate(item.purchasedOn)}</td>
                      <td className="px-4 py-3 font-medium">{item.name}</td>
                      <td className="px-4 py-3">{item.quantity}</td>
                      <td className="px-4 py-3">{formatINR(item.unitCost)}</td>
                      <td className="px-4 py-3 font-medium">
                        {formatINR(lineTotal)}
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {item.note ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <form action={removeItem}>
                          <button
                            type="submit"
                            className="text-xs text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        </form>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="border-t border-stone-200 bg-stone-50">
                <tr>
                  <td colSpan={4} className="px-4 py-3 text-right font-medium">
                    Items total
                  </td>
                  <td className="px-4 py-3 font-semibold">
                    {formatINR(itemsCost)}
                  </td>
                  <td colSpan={2} />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Payment history</h2>
        {assignment.payments.length === 0 ? (
          <p className="text-sm text-stone-600">No payments recorded yet.</p>
        ) : (
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="px-4 py-3">Date</th>
                  <th className="px-4 py-3">Amount</th>
                  <th className="px-4 py-3">Note</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody>
                {assignment.payments.map((payment) => {
                  const removePayment = deletePayment.bind(
                    null,
                    payment.id,
                    id,
                  );
                  return (
                    <tr
                      key={payment.id}
                      className="border-b border-stone-100 last:border-0"
                    >
                      <td className="px-4 py-3">{formatDate(payment.paidOn)}</td>
                      <td className="px-4 py-3 font-medium">
                        {formatINR(payment.amount)}
                      </td>
                      <td className="px-4 py-3 text-stone-600">
                        {payment.note ?? "—"}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <form action={removePayment}>
                          <button
                            type="submit"
                            className="text-xs text-red-600 hover:underline"
                          >
                            Remove
                          </button>
                        </form>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <form
        action={deleteWithId}
        className="rounded-xl border border-red-200 bg-red-50 p-5"
      >
        <p className="text-sm font-medium text-red-900">Remove vendor from project</p>
        <p className="mt-1 text-sm text-red-700">
          Deletes this assignment, all payments, and purchased items.
        </p>
        <button
          type="submit"
          className="mt-3 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          Remove vendor
        </button>
      </form>
    </div>
  );
}
