import Link from "next/link";
import { notFound } from "next/navigation";
import { createAssignment } from "@/app/actions";
import {
  Field,
  SubmitButton,
  inputClassName,
  textareaClassName,
} from "@/components/ui/form-fields";
import { getAllVendors, getProjectById } from "@/lib/queries";

export default async function AddVendorToProjectPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [project, vendors] = await Promise.all([
    getProjectById(id),
    getAllVendors(),
  ]);
  if (!project) notFound();

  const createForProject = createAssignment.bind(null, id);

  return (
    <div className="mx-auto max-w-xl space-y-6">
      <div>
        <Link
          href={`/projects/${id}`}
          className="text-sm text-stone-500 transition hover:text-stone-800"
        >
          ← {project.name}
        </Link>
        <h1 className="mt-2 text-2xl font-semibold">Add vendor to project</h1>
      </div>

      <form
        action={createForProject}
        className="space-y-5 rounded-xl border border-stone-200 bg-white p-6 shadow-sm"
      >
        <Field label="Existing vendor" hint="Or create a new one below">
          <select name="vendorId" className={inputClassName} defaultValue="">
            <option value="">— Select vendor —</option>
            {vendors.map((vendor) => (
              <option key={vendor.id} value={vendor.id}>
                {vendor.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Or new vendor name">
          <input
            name="newVendorName"
            className={inputClassName}
            placeholder="e.g. Sharma Electricals"
          />
        </Field>

        <Field label="Agreed amount (INR)">
          <input
            name="agreedAmount"
            type="number"
            min="0"
            step="1"
            required
            className={inputClassName}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Work total" hint="e.g. 100 for %">
            <input
              name="workTotal"
              type="number"
              min="0"
              step="0.01"
              defaultValue={100}
              className={inputClassName}
            />
          </Field>
          <Field label="Work completed">
            <input
              name="workCompleted"
              type="number"
              min="0"
              step="0.01"
              defaultValue={0}
              className={inputClassName}
            />
          </Field>
          <Field label="Unit label">
            <input
              name="workUnit"
              defaultValue="%"
              className={inputClassName}
              placeholder="% or sqft"
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Started on">
            <input name="startedOn" type="date" className={inputClassName} />
          </Field>
          <Field label="Finished on">
            <input name="finishedOn" type="date" className={inputClassName} />
          </Field>
        </div>

        <Field label="Notes">
          <textarea name="notes" className={textareaClassName} />
        </Field>

        <SubmitButton>Add vendor</SubmitButton>
      </form>
    </div>
  );
}
