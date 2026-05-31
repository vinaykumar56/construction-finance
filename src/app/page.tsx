import Link from "next/link";
import { ProjectStatusBadge } from "@/components/projects/project-status-badge";
import { ProgressBar } from "@/components/projects/progress-bar";
import { Badge } from "@/components/ui/badge";
import { formatINR } from "@/lib/format";
import {
  getPercentSpent,
  getProjectRemaining,
  getProjectSpent,
  isOverBudget,
} from "@/lib/finance";
import { getProjectsWithStats } from "@/lib/queries";

export default async function HomePage() {
  const projects = await getProjectsWithStats();

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-stone-900">Projects</h1>
          <p className="mt-1 text-sm text-stone-600">
            Track budget, vendor payments, purchased items, and spending in INR.
          </p>
        </div>
        <Link
          href="/projects/new"
          className="inline-flex items-center justify-center rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-amber-700"
        >
          New project
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="rounded-xl border border-dashed border-stone-300 bg-white p-12 text-center">
          <p className="text-lg font-medium text-stone-800">No projects yet</p>
          <p className="mt-2 text-sm text-stone-600">
            Create your first construction project to start tracking finances.
          </p>
          <Link
            href="/projects/new"
            className="mt-6 inline-flex rounded-lg bg-amber-600 px-4 py-2 text-sm font-medium text-white hover:bg-amber-700"
          >
            Create project
          </Link>
        </div>
      ) : (
        <div className="grid gap-4">
          {projects.map((project) => {
            const spent = getProjectSpent(project.assignments);
            const remaining = getProjectRemaining(
              project.totalBudget,
              spent,
            );
            const percentSpent = getPercentSpent(project.totalBudget, spent);
            const over = isOverBudget(project.totalBudget, spent);

            return (
              <Link
                key={project.id}
                href={`/projects/${project.id}`}
                className="block rounded-xl border border-stone-200 bg-white p-5 shadow-sm transition hover:border-amber-300 hover:shadow-md"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h2 className="text-lg font-semibold text-stone-900">
                      {project.name}
                    </h2>
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <ProjectStatusBadge status={project.status} />
                      {over ? <Badge variant="danger">Over budget</Badge> : null}
                    </div>
                  </div>
                  <div className="text-right text-sm">
                    <p className="text-stone-500">Remaining</p>
                    <p
                      className={`text-lg font-semibold ${remaining < 0 ? "text-red-700" : "text-stone-900"}`}
                    >
                      {formatINR(remaining)}
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-3 sm:grid-cols-3">
                  <div>
                    <p className="text-xs text-stone-500">Budget</p>
                    <p className="font-medium">{formatINR(project.totalBudget)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-stone-500">Spent</p>
                    <p className="font-medium">{formatINR(spent)}</p>
                  </div>
                  <div>
                    <p className="text-xs text-stone-500">Vendors</p>
                    <p className="font-medium">{project.assignments.length}</p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="mb-1 flex justify-between text-xs text-stone-500">
                    <span>Budget used</span>
                    <span>{Math.round(percentSpent)}%</span>
                  </div>
                  <ProgressBar
                    percent={percentSpent}
                    tone={over ? "amber" : "emerald"}
                  />
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
