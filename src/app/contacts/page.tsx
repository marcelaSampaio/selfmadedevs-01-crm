import { Suspense } from "react";
import { createContact } from "@/app/actions";
import { listContacts } from "@/lib/db";

async function ContactList({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const raw = (await searchParams).q;
  const q = (Array.isArray(raw) ? raw[0] : raw) ?? "";
  const contacts = await listContacts(q);
  return (
    <>
      <form className="mb-4">
        <input name="q" defaultValue={q} placeholder="Search name, company or email" className="w-80 rounded bg-[#241452] px-3 py-2" />
      </form>
      <table className="w-full max-w-3xl text-left">
        <thead className="text-[#00f0ff]">
          <tr><th className="py-2">Name</th><th>Company</th><th>Email</th></tr>
        </thead>
        <tbody>
          {contacts.map((c) => (
            <tr key={c.id} className="border-t border-[#00f0ff]/15">
              <td className="py-2">{c.name}</td><td>{c.company}</td><td className="text-white/70">{c.email}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </>
  );
}

export default function Page({ searchParams }: PageProps<"/contacts">) {
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold text-[#00f0ff]">Contacts</h1>
      <form action={createContact} className="mb-6 flex flex-wrap gap-2">
        <input name="name" required placeholder="Name" className="rounded bg-[#241452] px-3 py-2" />
        <input name="company" placeholder="Company" className="rounded bg-[#241452] px-3 py-2" />
        <input name="email" type="email" placeholder="email@example.com" className="rounded bg-[#241452] px-3 py-2" />
        <button className="rounded bg-[#ff2bd6] px-4 py-2 font-bold text-[#1a0b3d]">Add contact</button>
      </form>
      <Suspense fallback={<p className="text-white/60">Loading contacts…</p>}>
        <ContactList searchParams={searchParams} />
      </Suspense>
    </>
  );
}
