import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectStatusBadge } from "@/components/projects/project-status-badge";
import { ProgressBar } from "@/components/projects/progress-bar";
import { Badge } from "@/components/ui/badge";
import { StatCard } from "@/components/ui/stat-card";
import { formatDate, formatINR, formatPercent } from "@/lib/format";
import {
  getAssignmentItemsCost,
  getAssignmentOwed,
  getAssignmentPaid,
  getAssignmentSpend,
  getAssignmentStatus,
  getAverageWorkPercent,
  getPercentSpent,
  getProjectItemsTotal,
  getProjectPaymentsTotal,
  getProjectRemaining,
  getProjectSpent,
  getVendorAgreedTotal,
  getWorkPercent,
  isOverBudget,
} from "@/lib/finance";
import { getProjectById } from "@/lib/queries";

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getProjectById(id);
  if (!project) notFound();

  const spent = getProjectSpent(project.assignments);
  const paymentsTotal = getProjectPaymentsTotal(project.assignments);
  const itemsTotal = getProjectItemsTotal(project.assignments);
  const remaining = getProjectRemaining(project.totalBudget, spent);
  const percentSpent = getPercentSpent(project.totalBudget, spent);
  const over = isOverBudget(project.totalBudget, spent);
  const vendorAgreed = getVendorAgreedTotal(project.assignments);
  const avgWork = getAverageWorkPercent(project.assignments);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <Link
            href="/"
            className="text-sm text-stone-500 transition hover:text-stone-800"
          >
            ← All projects
          </Link>
          <h1 className="mt-2 text-2xl font-semibold">{project.name}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <ProjectStatusBadge status={project.status} />
            {over ? <Badge variant="danger">Over budget</Badge> : null}
            {vendorAgreed > project.totalBudget ? (
              <Badge variant="warning">Vendor commitments exceed budget</Badge>
            ) : null}
          </div>
          <p className="mt-2 text-sm text-stone-600">
            {formatDate(project.startDate)} → {formatDate(project.endDate)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href={`/projects/${id}/edit`}
            className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-sm font-medium hover:bg-stone-50"
          >
            Edit
          </Link>
          <Link
            href={`/projects/${id}/vendors/new`}
            className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
          >
            Add vendor
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <StatCard label="Total budget" value={formatINR(project.totalBudget)} />
        <StatCard
          label="Spent"
          value={formatINR(spent)}
          hint={`Payments ${formatINR(paymentsTotal)} + items ${formatINR(itemsTotal)}`}
        />
        <StatCard
          label="Remaining"
          value={formatINR(remaining)}
          tone={remaining < 0 ? "danger" : "success"}
        />
        <StatCard label="Vendor payments" value={formatINR(paymentsTotal)} />
        <StatCard label="Purchased items" value={formatINR(itemsTotal)} />
        <StatCard
          label="Avg. work done"
          value={formatPercent(avgWork)}
          hint={`${project.assignments.length} vendor(s)`}
        />
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="mb-2 flex justify-between text-sm">
          <span className="font-medium text-stone-700">Budget utilization</span>
          <span className="text-stone-500">{Math.round(percentSpent)}% spent</span>
        </div>
        <ProgressBar percent={percentSpent} tone={over ? "amber" : "emerald"} />
        <p className="mt-3 text-sm text-stone-600">
          Vendor commitments: {formatINR(vendorAgreed)} (agreed across all vendors)
        </p>
      </div>

      {project.notes ? (
        <div className="rounded-xl border border-stone-200 bg-white p-5 text-sm text-stone-700 shadow-sm">
          <p className="font-medium text-stone-900">Notes</p>
          <p className="mt-2 whitespace-pre-wrap">{project.notes}</p>
        </div>
      ) : null}

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Vendors on this project</h2>

        {project.assignments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-stone-300 bg-white p-8 text-center text-sm text-stone-600">
            No vendors linked yet. Add a vendor to track agreed cost, payments,
            purchased items, and work progress.
          </div>
        ) : (
          <div className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
            <table className="min-w-full text-left text-sm">
              <thead className="border-b border-stone-200 bg-stone-50 text-xs uppercase tracking-wide text-stone-500">
                <tr>
                  <th className="px-4 py-3">Vendor</th>
                  <th className="px-4 py-3">Agreed</th>
                  <th className="px-4 py-3">Paid</th>
                  <th className="px-4 py-3">Items</th>
                  <th className="px-4 py-3">Total spend</th>
                  <th className="px-4 py-3">Owed</th>
                  <th className="px-4 py-3">Work</th>
                  <th className="px-4 py-3">Dates</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody>
                {project.assignments.map((assignment) => {
                  const paid = getAssignmentPaid(assignment);
                  const itemsCost = getAssignmentItemsCost(assignment);
                  const totalSpend = getAssignmentSpend(assignment);
                  const owed = getAssignmentOwed(assignment);
                  const workPercent = getWorkPercent(
                    assignment.workCompleted,
                    assignment.workTotal,
                  );

                  return (
                    <tr
                      key={assignment.id}
                      className="border-b border-stone-100 last:border-0"
                    >
                      <td className="px-4 py-3">
                        <Link
                          href={`/assignments/${assignment.id}`}
                          className="font-medium text-amber-800 hover:underline"
                        >
                          {assignment.vendor.name}
                        </Link>
                      </td>
                      <td className="px-4 py-3">{formatINR(assignment.agreedAmount)}</td>
                      <td className="px-4 py-3">{formatINR(paid)}</td>
                      <td className="px-4 py-3">{formatINR(itemsCost)}</td>
                      <td className="px-4 py-3 font-medium">
                        {formatINR(totalSpend)}
                      </td>
                      <td className="px-4 py-3">{formatINR(owed)}</td>
                      <td className="px-4 py-3">
                        <div className="w-28">
                          <p>{formatPercent(workPercent)}</p>
                          <ProgressBar percent={workPercent} tone="sky" />
                        </div>
                      </td>
                      <td className="px-4 py-3 text-xs text-stone-600">
                        {formatDate(assignment.startedOn)}
                        <br />
                        {formatDate(assignment.finishedOn)}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="info">
                          {getAssignmentStatus(assignment)}
                        </Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
