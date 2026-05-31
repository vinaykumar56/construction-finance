import Link from "next/link";
import { createVendor } from "@/app/actions";
import {
  Field,
  SubmitButton,
  inputClassName,
  textareaClassName,
} from "@/components/ui/form-fields";
import { getAllVendors } from "@/lib/queries";

export default async function VendorsPage() {
  const vendors = await getAllVendors();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold">Vendors</h1>
        <p className="mt-1 text-sm text-stone-600">
          Reusable vendor directory. Link vendors to projects when tracking
          finances.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-2">
        <section className="space-y-4">
          <h2 className="text-lg font-semibold">All vendors</h2>
          {vendors.length === 0 ? (
            <p className="text-sm text-stone-600">No vendors yet.</p>
          ) : (
            <ul className="divide-y divide-stone-200 overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
              {vendors.map((vendor) => (
                <li
                  key={vendor.id}
                  className="flex items-center justify-between px-4 py-3 text-sm"
                >
                  <div>
                    <p className="font-medium text-stone-900">{vendor.name}</p>
                    {vendor.phone ? (
                      <p className="text-stone-500">{vendor.phone}</p>
                    ) : null}
                  </div>
                  <span className="text-xs text-stone-500">
                    {vendor._count.assignments} project(s)
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="mb-4 text-lg font-semibold">Add vendor</h2>
          <form
            action={createVendor}
            className="space-y-4 rounded-xl border border-stone-200 bg-white p-5 shadow-sm"
          >
            <Field label="Name">
              <input name="name" required className={inputClassName} />
            </Field>
            <Field label="Phone">
              <input name="phone" className={inputClassName} />
            </Field>
            <Field label="Notes">
              <textarea name="notes" className={textareaClassName} />
            </Field>
            <SubmitButton>Add vendor</SubmitButton>
          </form>
          <p className="mt-4 text-sm text-stone-600">
            <Link href="/" className="text-amber-800 hover:underline">
              Go to projects
            </Link>{" "}
            to assign a vendor and set agreed amounts.
          </p>
        </section>
      </div>
    </div>
  );
}
