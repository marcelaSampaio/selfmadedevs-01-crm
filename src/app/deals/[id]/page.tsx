import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { addNote } from "@/app/actions";
import { getDeal, listNotes } from "@/lib/db";

async function DealView({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id);
  if (!Number.isInteger(id)) notFound();
  const [deal, notes] = await Promise.all([getDeal(id), listNotes(id)]);
  if (!deal) notFound();
  return (
    <article className="max-w-2xl">
      <Link href="/" className="text-sm text-[#00f0ff]">← Pipeline</Link>
      <h1 className="mt-2 text-2xl font-bold">{deal.title}</h1>
      <p className="text-white/70">
        {deal.contact_name} · <span className="text-[#00f0ff]">${deal.value.toLocaleString("en-US")}</span> ·{" "}
        <span className="text-[#ff2bd6]">{deal.stage}</span>
      </p>
      <form action={addNote} className="mt-6 flex gap-2">
        <input type="hidden" name="deal_id" value={deal.id} />
        <input name="body" required placeholder="Called, they want a proposal by Friday" className="flex-1 rounded bg-[#241452] px-3 py-2" />
        <button className="rounded bg-[#ff2bd6] px-4 py-2 font-bold text-[#1a0b3d]">Add note</button>
      </form>
      <ul className="mt-6 space-y-3">
        {notes.map((n) => (
          <li key={n.id} className="rounded-lg border border-[#00f0ff]/20 p-3">
            <p>{n.body}</p>
            <p className="mt-1 text-xs text-white/50">{n.created_at} UTC</p>
          </li>
        ))}
        {notes.length === 0 && <li className="text-white/50">No notes yet.</li>}
      </ul>
    </article>
  );
}

export default function Page({ params }: PageProps<"/deals/[id]">) {
  return (
    <Suspense fallback={<p className="text-white/60">Loading deal…</p>}>
      <DealView params={params} />
    </Suspense>
  );
}
