import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectStatus } from "@/generated/prisma/client";
import { deleteProject, updateProject } from "@/app/actions";
import {
  Field,
  SubmitButton,
  inputClassName,
  textareaClassName,
} from "@/components/ui/form-fields";
import { PROJECT_STATUS_LABELS } from "@/lib/finance";
import { toInputDate } from "@/lib/format";
import { getProjectById } from "@/lib/queries";

export default async function EditProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const project = await getProjectById(id);
  if (!project) notFound();

  const updateWithId = updateProject.bind(null, id);
  const deleteWithId = deleteProject.bind(null, id);

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <Link
          href={`/projects/${id}`}
          className="text-sm text-stone-500 transition hover:text-stone-800"
        >
          ← Back to project
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">Edit project</h1>
      </div>

      <form
        action={updateWithId}
        className="space-y-5 rounded-xl border border-stone-200 bg-white p-6 shadow-sm"
      >
        <Field label="Project name">
          <input
            name="name"
            required
            defaultValue={project.name}
            className={inputClassName}
          />
        </Field>

        <Field label="Total budget (INR)">
          <input
            name="totalBudget"
            type="number"
            min="0"
            step="1"
            required
            defaultValue={project.totalBudget}
            className={inputClassName}
          />
        </Field>

        <Field label="Status">
          <select
            name="status"
            className={inputClassName}
            defaultValue={project.status}
          >
            {Object.values(ProjectStatus).map((status) => (
              <option key={status} value={status}>
                {PROJECT_STATUS_LABELS[status]}
              </option>
            ))}
          </select>
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Start date">
            <input
              name="startDate"
              type="date"
              defaultValue={toInputDate(project.startDate)}
              className={inputClassName}
            />
          </Field>
          <Field label="End date">
            <input
              name="endDate"
              type="date"
              defaultValue={toInputDate(project.endDate)}
              className={inputClassName}
            />
          </Field>
        </div>

        <Field label="Notes">
          <textarea
            name="notes"
            defaultValue={project.notes ?? ""}
            className={textareaClassName}
          />
        </Field>

        <SubmitButton>Save changes</SubmitButton>
      </form>

      <form action={deleteWithId} className="rounded-xl border border-red-200 bg-red-50 p-6">
        <p className="text-sm font-medium text-red-900">Danger zone</p>
        <p className="mt-1 text-sm text-red-700">
          Deletes this project and all vendor assignments and payments.
        </p>
        <button
          type="submit"
          className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          Delete project
        </button>
      </form>
    </div>
  );
}
