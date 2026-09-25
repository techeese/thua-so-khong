#!/usr/bin/env node
// Soát kho câu Kiều: cấu trúc, id trùng, luật lục bát (dòng lẻ 6 chữ, dòng chẵn 8 chữ).
// Nếu có file nguyên văn (mỗi dòng một câu thơ) ở lay-kieu/truyen-kieu.txt, đối chiếu từng câu với nguyên văn.
const fs = require("node:fs"), path = require("node:path");
const kho = JSON.parse(fs.readFileSync(path.join(__dirname, "skill/lay-kieu/kieu.json"), "utf8"));
const bad = [];
const seen = new Set();
const norm = s => s.normalize("NFC").toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, " ").replace(/\s+/g, " ").trim();

for (const e of kho) {
  if (!/^[a-z0-9-]+$/.test(e.id || "")) bad.push(`${e.id}: id phải là chữ thường không dấu, nối bằng -`);
  if (seen.has(e.id)) bad.push(`${e.id}: id trùng`);
  seen.add(e.id);
  for (const k of ["canh", "dung"]) if (!e[k]?.trim()) bad.push(`${e.id}: thiếu "${k}"`);
  if (!Array.isArray(e.tags) || !e.tags.length) bad.push(`${e.id}: thiếu tags`);
  if (!Array.isArray(e.cau) || e.cau.length < 2 || e.cau.length % 2) bad.push(`${e.id}: "cau" phải có số dòng chẵn (cặp lục bát)`);
  (e.cau || []).forEach((l, i) => {
    const n = norm(l).split(" ").length, want = i % 2 ? 8 : 6;
    if (n !== want) bad.push(`${e.id}: dòng ${i + 1} có ${n} chữ, lục bát cần ${want} — "${l}"`);
  });
}

const full = path.join(__dirname, "truyen-kieu.txt");
if (fs.existsSync(full)) {
  const text = new Set(fs.readFileSync(full, "utf8").split("\n").map(norm).filter(Boolean));
  for (const e of kho) for (const l of e.cau) if (!text.has(norm(l))) bad.push(`${e.id}: không thấy trong nguyên văn — "${l}"`);
  console.log(`đã đối chiếu với ${path.basename(full)}`);
}

if (bad.length) { console.error(bad.join("\n")); console.error(`\n✗ ${bad.length} lỗi`); process.exit(1); }
console.log(`✓ ${kho.length} mục, ${kho.reduce((a, e) => a + e.cau.length, 0)} dòng thơ — hợp lệ`);
