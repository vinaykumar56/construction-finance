import Link from "next/link";
import { ProjectStatus } from "@/generated/prisma/client";
import { createProject } from "@/app/actions";
import {
  Field,
  SubmitButton,
  inputClassName,
  textareaClassName,
} from "@/components/ui/form-fields";
import { PROJECT_STATUS_LABELS } from "@/lib/finance";

export default function NewProjectPage() {
  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <Link
          href="/"
          className="text-sm text-stone-500 transition hover:text-stone-800"
        >
          ← Back to projects
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">New project</h1>
      </div>

      <form
        action={createProject}
        className="space-y-5 rounded-xl border border-stone-200 bg-white p-6 shadow-sm"
      >
        <Field label="Project name">
          <input
            name="name"
            required
            className={inputClassName}
            placeholder="e.g. Villa renovation — Phase 1"
          />
        </Field>

        <Field label="Total budget (INR)">
          <input
            name="totalBudget"
            type="number"
            min="0"
            step="1"
            required
            className={inputClassName}
            placeholder="2000000"
          />
        </Field>

        <Field label="Status">
          <select name="status" className={inputClassName} defaultValue="NOT_STARTED">
            {Object.values(ProjectStatus).map((status) => (
              <option key={status} value={status}>
                {PROJECT_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Start date">
            <input name="startDate" type="date" className={inputClassName} />
          </Field>
          <Field label="End date">
            <input name="endDate" type="date" className={inputClassName} />
          </Field>
        </div>

        <Field label="Notes">
          <textarea
            name="notes"
            className={textareaClassName}
            placeholder="Optional project notes"
          />
        </Field>

        <div className="flex gap-3 pt-2">
          <SubmitButton>Create project</SubmitButton>
          <Link
            href="/"
            className="rounded-lg border border-stone-300 px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
          >
            Cancel
          </Link>
        </div>
      </form>
    </div>
  );
}
