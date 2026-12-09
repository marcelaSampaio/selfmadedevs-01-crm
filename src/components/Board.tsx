"use client";

import Link from "next/link";
import { useOptimistic, useTransition } from "react";
import { moveDeal } from "@/app/actions";
import type { Deal, Stage } from "@/lib/db";

export default function Board({ deals, stages }: { deals: Deal[]; stages: readonly Stage[] }) {
  const [, start] = useTransition();
  const [view, move] = useOptimistic(deals, (cur: Deal[], m: { id: number; stage: Stage }) =>
    cur.map((d) => (d.id === m.id ? { ...d, stage: m.stage } : d)),
  );

  function drop(e: React.DragEvent, stage: Stage) {
    e.preventDefault();
    const id = Number(e.dataTransfer.getData("text/plain"));
    start(async () => {
      move({ id, stage });
      await moveDeal(id, stage);
    });
  }

  return (
    <div className="grid grid-cols-5 gap-3">
      {stages.map((stage) => {
        const items = view.filter((d) => d.stage === stage);
        const total = items.reduce((s, d) => s + d.value, 0);
        return (
          <section
            key={stage}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => drop(e, stage)}
            className="min-h-[60vh] rounded-xl bg-[#241452] p-3"
            data-stage={stage}
          >
            <header className="mb-3 flex items-baseline justify-between">
              <h2 className="font-bold text-[#00f0ff]">{stage}</h2>
              <span className="text-xs text-[#00f0ff]/70">${total.toLocaleString("en-US")}</span>
            </header>
            <ul className="space-y-2">
              {items.map((d) => (
                <li
                  key={d.id}
                  draggable
                  onDragStart={(e) => e.dataTransfer.setData("text/plain", String(d.id))}
                  className="cursor-grab rounded-lg border border-[#00f0ff]/30 bg-[#1a0b3d] p-3 active:cursor-grabbing"
                  data-deal={d.id}
                >
                  <Link href={`/deals/${d.id}`} className="block font-semibold text-white hover:text-[#ff2bd6]">
                    {d.title}
                  </Link>
                  <p className="text-xs text-white/70">{d.contact_name}</p>
                  <p className="mt-1 text-sm text-[#00f0ff]">${d.value.toLocaleString("en-US")}</p>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
