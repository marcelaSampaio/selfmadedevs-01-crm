"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { db, isStage } from "@/lib/db";

export async function createContact(form: FormData) {
  const name = String(form.get("name") ?? "").trim();
  if (!name) return;
  db.prepare("INSERT INTO contacts (name, company, email) VALUES (?, ?, ?)").run(
    name,
    String(form.get("company") ?? "").trim(),
    String(form.get("email") ?? "").trim(),
  );
  revalidatePath("/contacts");
}

export async function createDeal(form: FormData) {
  const title = String(form.get("title") ?? "").trim();
  const contactId = Number(form.get("contact_id"));
  const value = Math.max(0, Math.round(Number(form.get("value") ?? 0)));
  if (!title || !Number.isInteger(contactId)) return;
  const r = db
    .prepare("INSERT INTO deals (title, value, stage, contact_id) VALUES (?, ?, 'Lead', ?)")
    .run(title, value, contactId);
  revalidatePath("/");
  redirect(`/deals/${r.lastInsertRowid}`);
}

export async function moveDeal(id: number, stage: string) {
  if (!Number.isInteger(id) || !isStage(stage)) return;
  db.prepare("UPDATE deals SET stage = ? WHERE id = ?").run(stage, id);
  revalidatePath("/");
  revalidatePath(`/deals/${id}`);
}

export async function addNote(form: FormData) {
  const dealId = Number(form.get("deal_id"));
  const body = String(form.get("body") ?? "").trim();
  if (!body || !Number.isInteger(dealId)) return;
  db.prepare("INSERT INTO notes (deal_id, body) VALUES (?, ?)").run(dealId, body);
  revalidatePath(`/deals/${dealId}`);
}
