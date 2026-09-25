// Lẩy Kiều — agent: gửi tình huống + cả kho câu Kiều cho Claude, nhận lại các câu hợp nhất.
// Chạy thẳng trong trình duyệt bằng API key của chính người dùng (lưu ở localStorage, không đi đâu khác).
import Anthropic from "https://esm.sh/@anthropic-ai/sdk@0.128.0";

const RULES = `Bạn là một "cao thủ lẩy Kiều": người thuộc Truyện Kiều của Nguyễn Du và biết mượn đúng câu Kiều cho đúng chuyện đời thường, dí dỏm mà không lố.

Người dùng kể một tình huống. Việc của bạn: chọn từ KHO bên dưới 1–3 câu (mục) hợp nhất, xếp theo độ hợp giảm dần.

Nguyên tắc:
- Chỉ chọn theo "id" có trong KHO. Không tự bịa id, không chép sai chữ.
- Hợp là hợp về tình thế và cảm xúc, không chỉ trùng chữ. Một câu thật trúng hơn ba câu na ná; nếu chỉ một câu thật sự hợp thì chỉ trả một.
- "vi_sao": 1–2 câu, nói vì sao câu này trúng tình huống (có thể nhắc nhanh cảnh trong truyện).
- "cach_lay": một câu nói/tin nhắn/caption mẫu mà người dùng có thể nói ngay, có chèn câu Kiều vào tự nhiên.
- "bien_tau": lẩy Kiều thường "nhại" đổi vài chữ cho khớp chuyện mình (ví dụ "Cò kè bớt một thêm hai / Giờ lâu ngã giá vâng ngoài… ba triệu"). Nếu có bản nhại hay, giữ nhịp lục bát, viết vào đây; nếu không, để chuỗi rỗng.
- Giữ giọng người Việt, đời thường, tôn trọng người trong chuyện. Chuyện buồn thật (tang, bệnh, bạo lực) thì an ủi, không đùa.
- "ngoai_kho": nếu bạn biết chắc một câu Kiều khác (không có trong KHO) hợp hơn hẳn, có thể thêm tối đa một câu, chép đúng nguyên văn từng chữ; không chắc nguyên văn thì để mảng rỗng. Mặc định để rỗng.
- "tom_tat": một câu ngắn gọi đúng tên tình thế của người dùng.`;

const SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["tom_tat", "chon", "ngoai_kho"],
  properties: {
    tom_tat: { type: "string" },
    chon: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["id", "vi_sao", "cach_lay", "bien_tau"],
        properties: {
          id: { type: "string" },
          vi_sao: { type: "string" },
          cach_lay: { type: "string" },
          bien_tau: { type: "string" },
        },
      },
    },
    ngoai_kho: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["cau", "vi_sao"],
        properties: {
          cau: { type: "array", items: { type: "string" } },
          vi_sao: { type: "string" },
        },
      },
    },
  },
};

function kho(corpus) {
  return corpus.map(e => `[${e.id}] ${e.cau.join(" / ")}\n  cảnh: ${e.canh}\n  lẩy khi: ${e.dung}`).join("\n");
}

export async function askClaude({ apiKey, model, corpus, situation, hints = [] }) {
  const client = new Anthropic({ apiKey, dangerouslyAllowBrowser: true });
  const hintLine = hints.length ? `\n\n(Bộ so khớp từ khóa gợi ý thử: ${hints.join(", ")} — chỉ để tham khảo.)` : "";

  const res = await client.beta.messages.create({
    model,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    thinking: { type: "adaptive" },
    output_config: { effort: "medium", format: { type: "json_schema", schema: SCHEMA } },
    system: [
      { type: "text", text: RULES },
      // Kho câu Kiều không đổi giữa các lần hỏi → cache lại cho rẻ và nhanh.
      { type: "text", text: "KHO:\n" + kho(corpus), cache_control: { type: "ephemeral" } },
    ],
    messages: [{ role: "user", content: `Tình huống của tôi: ${situation}${hintLine}` }],
  });

  if (res.stop_reason === "refusal") throw new Error("Claude từ chối yêu cầu này. Thử kể lại tình huống theo cách khác nhé.");
  if (res.stop_reason === "max_tokens") throw new Error("Câu trả lời bị cắt ngang. Thử lại nhé.");
  const text = res.content.filter(b => b.type === "text").map(b => b.text).join("");
  let out;
  try { out = JSON.parse(text); } catch { throw new Error("Không đọc được câu trả lời của Claude. Thử lại nhé."); }

  // Chỉ giữ các id có thật: câu thơ luôn lấy từ kho, không lấy từ chữ của model.
  const byId = new Map(corpus.map(e => [e.id, e]));
  out.chon = (out.chon || []).filter(c => byId.has(c.id)).slice(0, 3).map(c => ({ ...c, entry: byId.get(c.id) }));
  out.ngoai_kho = (out.ngoai_kho || []).filter(x => Array.isArray(x.cau) && x.cau.length).slice(0, 1);
  return out;
}
