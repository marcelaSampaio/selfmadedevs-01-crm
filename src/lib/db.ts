import Database from "better-sqlite3";
import { connection } from "next/server";
import path from "node:path";
import fs from "node:fs";

export const STAGES = ["Lead", "Qualified", "Proposal", "Won", "Lost"] as const;
export type Stage = (typeof STAGES)[number];

export type Contact = { id: number; name: string; company: string; email: string };
export type Deal = { id: number; title: string; value: number; stage: Stage; contact_id: number; contact_name: string };
export type Note = { id: number; deal_id: number; body: string; created_at: string };

const dir = path.join(process.cwd(), "data");
fs.mkdirSync(dir, { recursive: true });

const globalForDb = globalThis as unknown as { crmDb?: Database.Database };

function open(): Database.Database {
  const db = new Database(path.join(dir, "crm.db"));
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(`
    CREATE TABLE IF NOT EXISTS contacts (
      id INTEGER PRIMARY KEY, name TEXT NOT NULL, company TEXT NOT NULL DEFAULT '', email TEXT NOT NULL DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS deals (
      id INTEGER PRIMARY KEY, title TEXT NOT NULL, value INTEGER NOT NULL DEFAULT 0,
      stage TEXT NOT NULL DEFAULT 'Lead' CHECK (stage IN ('Lead','Qualified','Proposal','Won','Lost')),
      contact_id INTEGER NOT NULL REFERENCES contacts(id) ON DELETE CASCADE
    );
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY, deal_id INTEGER NOT NULL REFERENCES deals(id) ON DELETE CASCADE,
      body TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);
  const { n } = db.prepare("SELECT count(*) AS n FROM contacts").get() as { n: number };
  if (n === 0) seed(db);
  return db;
}

// Dados fictícios para a demo; nenhuma pessoa ou empresa real.
function seed(db: Database.Database) {
  const addContact = db.prepare("INSERT INTO contacts (name, company, email) VALUES (?, ?, ?)");
  const addDeal = db.prepare("INSERT INTO deals (title, value, stage, contact_id) VALUES (?, ?, ?, ?)");
  const people: [string, string, string][] = [
    ["Ada Fernandes", "Northwind Bakery", "ada@northwind.example"],
    ["Bruno Okafor", "Tidewater Supplies", "bruno@tidewater.example"],
    ["Chen Ruiz", "Lumen Dental", "chen@lumen.example"],
    ["Dara Novak", "Pinecrest Studio", "dara@pinecrest.example"],
  ];
  db.transaction(() => {
    const ids = people.map((p) => addContact.run(...p).lastInsertRowid as number);
    addDeal.run("Website redesign", 4800, "Lead", ids[0]);
    addDeal.run("Annual supply contract", 12000, "Qualified", ids[1]);
    addDeal.run("Booking system", 3200, "Proposal", ids[2]);
    addDeal.run("Brand refresh", 2500, "Lead", ids[3]);
  })();
}

export const db = globalForDb.crmDb ?? (globalForDb.crmDb = open());

// Leituras esperam a requisição: o better-sqlite3 é síncrono e, sem isso,
// a consulta rodaria no prerender (docs do Next 16, função connection).
export async function listDeals(): Promise<Deal[]> {
  await connection();
  return db
    .prepare(
      `SELECT d.id, d.title, d.value, d.stage, d.contact_id, c.name AS contact_name
       FROM deals d JOIN contacts c ON c.id = d.contact_id ORDER BY d.id`,
    )
    .all() as Deal[];
}

export async function getDeal(id: number): Promise<Deal | undefined> {
  await connection();
  return db
    .prepare(
      `SELECT d.id, d.title, d.value, d.stage, d.contact_id, c.name AS contact_name
       FROM deals d JOIN contacts c ON c.id = d.contact_id WHERE d.id = ?`,
    )
    .get(id) as Deal | undefined;
}

export async function listNotes(dealId: number): Promise<Note[]> {
  await connection();
  return db.prepare("SELECT * FROM notes WHERE deal_id = ? ORDER BY id DESC").all(dealId) as Note[];
}

export async function listContacts(q = ""): Promise<Contact[]> {
  await connection();
  const like = `%${q}%`;
  return db
    .prepare("SELECT * FROM contacts WHERE name LIKE ? OR company LIKE ? OR email LIKE ? ORDER BY name")
    .all(like, like, like) as Contact[];
}

export function isStage(s: unknown): s is Stage {
  return typeof s === "string" && (STAGES as readonly string[]).includes(s);
}
