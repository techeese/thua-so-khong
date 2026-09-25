// Lẩy Kiều — bộ so khớp offline: mô tả tình huống → các câu Kiều hợp nhất trong kho.
// Dùng chung cho trang web (import) và cho skill (node search.js "…").
// Không cần mạng, không cần AI: chấm điểm theo nhãn, lời "lẩy khi nào", và chính câu thơ.

const STOP = new Set(("và với của là thì mà cho có không được bị các những một cái con người này kia đó ấy " +
  "rồi đã đang sẽ vẫn cũng lại nữa rất quá lắm hơn nhất như để vì nên nhưng hay hoặc tôi mình em anh chị " +
  "bạn nó họ ta chúng tui tao mày thế sao gì nào đâu ai khi lúc ở trong ngoài trên dưới ra vào đi về đến " +
  "từ tới làm việc chuyện điều cảm thấy muốn cần phải biết nói bảo hôm nay giờ vừa mới cứ ơi nhé nha ạ à ừ " +
  "thôi luôn hết nhiều ít chỉ mỗi còn sau trước kiểu gặp").split(/\s+/));

// Đồng nghĩa hay gặp trong cách nói hằng ngày → từ khóa trong kho.
const ALIAS = {
  "sếp": ["cấp trên", "không có sếp"], "công ty": ["văn phòng", "đồng nghiệp"], "nghỉ việc": ["nhảy việc", "bàn giao"],
  "ex": ["người yêu cũ"], "bồ cũ": ["người yêu cũ"], "người yêu": ["tình yêu"], "ny": ["tình yêu"],
  "tiền": ["tiền"], "lương": ["deal lương", "đàm phán"], "mua": ["mặc cả", "trả giá"], "giá": ["mặc cả", "trả giá"],
  "tán": ["thả thính", "crush"], "thích": ["crush", "thích nhau"], "yêu": ["tình yêu"], "cưới": ["đám cưới", "cưới"],
  "buồn": ["buồn", "tâm trạng"], "chán": ["chán", "nhàm chán"], "xui": ["xui xẻo", "số xui"], "đen": ["xui xẻo"],
  "ghen": ["ghen", "ghen tuông"], "nhậu": ["nhậu", "say", "tỉnh rượu"], "say": ["say", "tỉnh rượu"],
  "tết": ["tết", "sang xuân"], "thi": ["thi cử", "kiểm tra"], "phỏng": ["phỏng vấn"], "đẹp": ["khen", "xinh đẹp"],
  "xinh": ["khen", "xinh đẹp"], "đẹp trai": ["đẹp trai", "phong độ"], "nhớ": ["nhớ", "tương tư"],
  "bố": ["bố mẹ"], "mẹ": ["bố mẹ"], "quê": ["về quê", "nhớ nhà", "xa quê"],
  "cô đơn": ["cô đơn", "một mình"], "ế": ["độc thân", "cô đơn"], "độc thân": ["độc thân"],
  "startup": ["khởi nghiệp"], "khởi nghiệp": ["khởi nghiệp"], "deadline": ["deadline", "trôi nhanh"],
  "chia tay": ["chia tay", "tạm biệt"], "tiễn": ["tiễn", "chia tay"], "gặp lại": ["gặp lại", "đoàn tụ"],
  "cảm ơn": ["cảm ơn", "tri ân"], "xin lỗi": ["xin lỗi", "phụ lòng"], "khen": ["khen"], "góp ý": ["góp ý", "nhận xét"],
  "thuyết trình": ["thuyết trình", "kết thúc"], "phát biểu": ["phát biểu", "kết thúc"],
};

export function strip(s) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").replace(/Đ/g, "D");
}
export function words(s) {
  return s.toLowerCase().normalize("NFC").replace(/[^\p{L}\p{N}\s-]/gu, " ").split(/\s+/).filter(Boolean);
}
function grams(ws, n) {
  const out = [];
  for (let i = 0; i + n <= ws.length; i++) out.push(ws.slice(i, i + n).join(" "));
  return out;
}
function has(hay, needle) {
  return (" " + hay + " ").includes(" " + needle + " ");
}

// Chuẩn bị sẵn từng mục để khỏi tính lại mỗi lần tìm.
export function index(corpus) {
  return corpus.map(e => {
    const tags = e.tags.map(t => words(t).join(" "));
    const dung = words(e.dung), cau = words(e.cau.join(" ")), canh = words(e.canh);
    return {
      e, tags, tagsBare: tags.map(strip),
      dungSet: new Set(dung.filter(w => !STOP.has(w))), dungBi: new Set(grams(dung, 2)),
      cauSet: new Set(cau.filter(w => !STOP.has(w))), cauBi: new Set(grams(cau, 2)),
      canhSet: new Set(canh.filter(w => !STOP.has(w))),
    };
  });
}

export function search(idx, query, k = 5) {
  const ws = words(query);
  let q = " " + ws.join(" ") + " ";
  for (const [a, xs] of Object.entries(ALIAS)) if (has(q, a)) q += xs.join(" ") + " ";
  const qw = words(q), qBare = strip(q);
  const content = qw.filter(w => !STOP.has(w));
  const bi = new Set(grams(ws, 2));
  if (!content.length) return [];

  const scored = idx.map(it => {
    let s = 0; const why = [];
    it.tags.forEach((t, i) => {
      if (has(q, t)) { s += 3 + 2 * t.split(" ").length; why.push(t); }
      else if (has(qBare, it.tagsBare[i])) { s += 1.5 + t.split(" ").length; why.push(t); }
      else {
        const tw = t.split(" ").filter(w => !STOP.has(w));
        const hit = tw.filter(w => content.includes(w)).length;
        if (hit) s += 0.8 * hit / tw.length;
      }
    });
    for (const w of content) {
      if (it.dungSet.has(w)) s += 0.6;
      if (it.cauSet.has(w)) s += 0.5;
      if (it.canhSet.has(w)) s += 0.2;
    }
    for (const b of bi) {
      if (it.dungBi.has(b)) s += 1.2;
      if (it.cauBi.has(b)) s += 2;   // người dùng gõ đúng một mảnh câu Kiều
    }
    return { entry: it.e, score: Math.round(s * 10) / 10, why };
  });
  return scored.filter(x => x.score >= 1).sort((a, b) => b.score - a.score).slice(0, k);
}
