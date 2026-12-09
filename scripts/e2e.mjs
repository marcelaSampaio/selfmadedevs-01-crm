// Teste de ponta a ponta do critério de pronto do build 01, com capturas para o vídeo.
// Uso: node scripts/e2e.mjs [url] [pasta-das-capturas]
import puppeteer from "puppeteer-core";
import fs from "node:fs";

const base = process.argv[2] ?? "http://localhost:3100";
const out = process.argv[3] ?? "e2e-shots";
fs.mkdirSync(out, { recursive: true });
const shot = (page, name) => page.screenshot({ path: `${out}/${name}.png` });
const ok = (cond, msg) => { if (!cond) throw new Error("FALHOU: " + msg); console.log("ok:", msg); };

const browser = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900, deviceScaleFactor: 1 });

// 1. novo contato
await page.goto(`${base}/contacts`, { waitUntil: "networkidle0" });
await page.type('input[name="name"]', "Elif Marsh");
await page.type('input[name="company"]', "Quarry Lane Coffee");
await page.type('input[name="email"]', "elif@quarrylane.example");
await shot(page, "01-contacts-form");
await Promise.all([page.waitForNetworkIdle(), page.click('form button')]);
await page.waitForFunction(() => document.body.innerText.includes("Quarry Lane Coffee"));
ok(true, "contato criado e listado");
await shot(page, "02-contacts-list");

// 2. novo deal para esse contato
await page.goto(base, { waitUntil: "networkidle0" });
await page.waitForSelector('input[name="title"]');
await page.type('input[name="title"]', "Loyalty app");
await page.$eval('input[name="value"]', (el) => (el.value = ""));
await page.type('input[name="value"]', "7500");
await page.select('select[name="contact_id"]', await page.$$eval('select[name="contact_id"] option', (os) => os.find((o) => o.textContent === "Elif Marsh").value));
await Promise.all([page.waitForNavigation({ waitUntil: "networkidle0" }), page.click('form button')]);
ok(/\/deals\/\d+$/.test(page.url()), "deal criado, redirecionou para a página do deal");
const dealId = page.url().split("/").pop();

// 3. nota no deal
await page.waitForSelector('input[name="body"]');
await page.type('input[name="body"]', "Intro call went well. They want a demo on Monday.");
await Promise.all([page.waitForNetworkIdle(), page.click('form button')]);
await page.waitForFunction(() => document.body.innerText.includes("demo on Monday"));
ok(true, "nota registrada");
await shot(page, "03-deal-note");

// 4. arrastar de Lead até Won (drag and drop nativo do HTML5)
await page.goto(base, { waitUntil: "networkidle0" });
await page.waitForSelector(`[data-deal="${dealId}"]`);
await shot(page, "04-pipeline-before");
await page.evaluate((id) => {
  const card = document.querySelector(`[data-deal="${id}"]`);
  const target = document.querySelector('[data-stage="Won"]');
  const dt = new DataTransfer();
  card.dispatchEvent(new DragEvent("dragstart", { bubbles: true, dataTransfer: dt }));
  target.dispatchEvent(new DragEvent("dragover", { bubbles: true, dataTransfer: dt }));
  target.dispatchEvent(new DragEvent("drop", { bubbles: true, dataTransfer: dt }));
}, dealId);
await new Promise((r) => setTimeout(r, 1500));
await shot(page, "05-pipeline-won");

// 5. recarregar e conferir persistência
await page.reload({ waitUntil: "networkidle0" });
await page.waitForSelector(`[data-deal="${dealId}"]`);
const stage = await page.$eval(`[data-deal="${dealId}"]`, (el) => el.closest("[data-stage]").dataset.stage);
ok(stage === "Won", `depois de recarregar, o deal está em ${stage}`);
await page.goto(`${base}/deals/${dealId}`, { waitUntil: "networkidle0" });
await page.waitForSelector('input[name="body"]');
ok((await page.content()).includes("demo on Monday"), "a nota continua lá depois de recarregar");
await shot(page, "06-deal-final");

await browser.close();
console.log("CRITÉRIO DE PRONTO: passou");
