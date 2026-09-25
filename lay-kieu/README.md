# Lẩy Kiều

Kể chuyện đang xảy ra với bạn, nhận về một câu Truyện Kiều vừa khít: cảnh câu thơ trong truyện, vì sao hợp, một câu nói mẫu để dùng ngay, và bản nhại nếu có.

**Web:** https://techeese.github.io/thua-so-khong/lay-kieu/ (sau khi merge vào `main`)

## Hai cách chạy

| | Không có API key | Có Anthropic API key |
|---|---|---|
| Chọn câu | So khớp từ khóa với nhãn và lời "lẩy khi nào" của từng câu | Claude đọc cả kho, chọn theo ý chứ không theo chữ |
| Kết quả | Câu thơ + cảnh + lúc nên lẩy | Thêm "vì sao hợp", câu nói mẫu, bản nhại lục bát |
| Chạy ở đâu | Hoàn toàn trong trình duyệt | Trình duyệt gọi thẳng `api.anthropic.com`; key chỉ lưu ở localStorage của máy bạn |

Câu thơ hiển thị **luôn lấy từ kho**, không lấy từ chữ Claude viết ra: Claude chỉ trả về `id`, id nào không có trong kho thì bị bỏ. Nếu Claude muốn thêm một câu ngoài kho, câu đó được đóng khung màu khác kèm lời nhắc đối chiếu.

Có thêm nút **Bói Kiều**: gieo ngẫu nhiên một câu.

## Cấu trúc

```
lay-kieu/
  index.html              giao diện (HTML + CSS + JS, không cần build)
  agent.js                gọi Claude (SDK @anthropic-ai/sdk qua esm.sh, structured output, prompt caching)
  check.js                soát kho: id, cấu trúc, luật lục bát 6/8; đối chiếu nguyên văn nếu có truyen-kieu.txt
  skill/lay-kieu/         skill cho Claude — cũng là nơi giữ kho dữ liệu dùng chung
    SKILL.md
    kieu.json             kho câu Kiều có chú thích
    matcher.js            bộ so khớp offline (web và CLI dùng chung)
    search.js             CLI: node search.js "mô tả tình huống"
```

## Chạy local

```bash
cd thua-so-khong        # gốc repo
npx http-server -p 8000 # hoặc: python3 -m http.server
# mở http://localhost:8000/lay-kieu/
```

Mở thẳng `index.html` bằng `file://` sẽ không tải được kho vì trình duyệt chặn `fetch` từ file.

## Dùng như một skill

- **Claude Code:** chép thư mục skill vào `~/.claude/skills/` (dùng cho mọi dự án) hoặc `.claude/skills/` của một dự án:
  `cp -r lay-kieu/skill/lay-kieu ~/.claude/skills/`
  rồi hỏi kiểu *"lẩy Kiều giúp mình: …"* hoặc gõ `/lay-kieu`.
- **Claude.ai:** nén thư mục `skill/lay-kieu` thành zip và tải lên trong Settings → Capabilities → Skills.

## Về kho câu

136 mục (276 dòng), chọn những câu hay được lẩy nhất, từ mở đầu tới kết truyện. Mỗi mục:

```json
{
  "id": "co-ke-bot-mot",
  "cau": ["Cò kè bớt một thêm hai,", "Giờ lâu ngã giá vâng ngoài bốn trăm."],
  "canh": "Mã Giám Sinh mặc cả giá mua Kiều.",
  "dung": "Mặc cả, trả giá, đàm phán lương; kỳ kèo mãi mới chốt.",
  "tags": ["mặc cả", "trả giá", "đàm phán", "deal lương"]
}
```

Chữ trong kho được soạn theo bản phổ thông và đã qua kiểm tra lục bát tự động, nhưng **chưa đối chiếu từng chữ với một bản in cụ thể**. Muốn soát kỹ: đặt nguyên văn (mỗi dòng một câu thơ) vào `lay-kieu/truyen-kieu.txt` rồi chạy `node lay-kieu/check.js`; mọi dòng không khớp sẽ được liệt kê.

Thêm câu mới: thêm mục vào `kieu.json`, chạy `node lay-kieu/check.js`.
