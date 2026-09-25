#!/usr/bin/env node
// node search.js "mô tả tình huống" [số kết quả]  → các câu Kiều ứng viên, lấy từ kieu.json
import { readFileSync } from "node:fs";
import { index, search } from "./matcher.js";

const corpus = JSON.parse(readFileSync(new URL("./kieu.json", import.meta.url), "utf8"));
const [query, k = "8"] = process.argv.slice(2);
if (!query) { console.error('Dùng: node search.js "mô tả tình huống" [k]'); process.exit(1); }
const hits = search(index(corpus), query, Number(k));
if (!hits.length) console.log("(không khớp từ khóa nào — hãy tự đọc kieu.json)");
for (const h of hits) {
  console.log(`[${h.entry.id}] điểm ${h.score}${h.why.length ? " · " + h.why.join(", ") : ""}`);
  for (const l of h.entry.cau) console.log("   " + l);
  console.log(`   ↳ ${h.entry.canh} Lẩy khi: ${h.entry.dung}\n`);
}
