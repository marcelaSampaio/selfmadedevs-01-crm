import { Suspense } from "react";
import Board from "@/components/Board";
import { createDeal } from "@/app/actions";
import { listContacts, listDeals, STAGES } from "@/lib/db";

async function Pipeline() {
  const [deals, contacts] = await Promise.all([listDeals(), listContacts()]);
  return (
    <>
      <form action={createDeal} className="mb-6 flex flex-wrap items-end gap-3">
        <label className="flex flex-col text-sm">
          Deal
          <input name="title" required placeholder="New website" className="rounded bg-[#241452] px-3 py-2" />
        </label>
        <label className="flex flex-col text-sm">
          Value ($)
          <input name="value" type="number" min="0" defaultValue="1000" className="w-28 rounded bg-[#241452] px-3 py-2" />
        </label>
        <label className="flex flex-col text-sm">
          Contact
          <select name="contact_id" className="rounded bg-[#241452] px-3 py-2">
            {contacts.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        </label>
        <button className="rounded bg-[#ff2bd6] px-4 py-2 font-bold text-[#1a0b3d]">Add deal</button>
      </form>
      <Board deals={deals} stages={STAGES} />
    </>
  );
}

export default function Page() {
  return (
    <>
      <h1 className="mb-4 text-2xl font-bold text-[#00f0ff]">Pipeline</h1>
      <Suspense fallback={<p className="text-white/60">Loading pipeline…</p>}>
        <Pipeline />
      </Suspense>
    </>
  );
}
