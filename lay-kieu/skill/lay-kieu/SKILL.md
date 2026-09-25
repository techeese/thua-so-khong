---
name: lay-kieu
description: Lẩy Kiều — chọn câu Truyện Kiều (Nguyễn Du) hợp với một tình huống đời thường mà người dùng kể, kèm lý do, câu nói mẫu và bản nhại. Dùng khi người dùng muốn "lẩy Kiều", xin một câu Kiều cho chuyện gì đó, muốn caption/lời chúc/lời chọc bằng thơ Kiều, hoặc "bói Kiều".
---

# Lẩy Kiều

Người dùng kể chuyện đang xảy ra; bạn trả về 1–3 câu Kiều trúng nhất, chép **đúng nguyên văn**, và chỉ cách dùng.

## Nguồn câu thơ

- `kieu.json` (cùng thư mục với file này) là kho đã soát: mỗi mục có `id`, `cau` (các dòng thơ), `canh` (cảnh trong truyện), `dung` (lẩy khi nào), `tags`.
- Muốn lọc nhanh ứng viên: `node search.js "mô tả tình huống" 10` (cần Node 18+). Đây chỉ là so khớp từ khóa — luôn tự đọc lại và cân nhắc theo **ý**, không theo chữ. Nếu kết quả nghèo, đọc lướt cả `kieu.json` (khoảng 140 mục).
- Câu nằm trong kho: chép y nguyên `cau`, không sửa chữ.
- Câu ngoài kho: chỉ dùng khi bạn chắc chắn nguyên văn và nó hợp hơn hẳn; phải ghi rõ *"ngoài kho, nên đối chiếu lại"*. Không bao giờ bịa câu "giống Kiều" rồi gọi là Kiều.

## Cách chọn

1. Gọi tên tình thế thật sự (ví dụ "bị mặc cả", "vừa thoát lại dính", "gặp lại người từng chèn ép mình") — hợp về cảm xúc và vị thế, không chỉ trùng từ.
2. Chọn 1–3 câu, câu trúng nhất trước. Một câu thật trúng hơn ba câu na ná.
3. Chuyện buồn thật (tang, bệnh, bạo lực, bế tắc nghiêm trọng): chọn câu an ủi, bỏ phần nhại đùa. Nếu có dấu hiệu người dùng gặp nguy hiểm, ưu tiên hỏi han và hỗ trợ trước chuyện thơ.

## Trình bày mỗi câu

```
> Cò kè bớt một thêm hai,
> Giờ lâu ngã giá vâng ngoài bốn trăm.

*Cảnh:* Mã Giám Sinh mặc cả giá mua Kiều.
*Vì sao hợp:* …(1–2 câu)
*Nói sao cho duyên:* một câu nói / tin nhắn / caption mẫu có chèn câu Kiều.
*Bản nhại (nếu có):* đổi vài chữ cho khớp chuyện, giữ nhịp lục bát 6–8 —
  "Cò kè bớt một thêm hai / Giờ lâu ngã giá vâng ngoài… ba triệu"
```

Bản nhại phải ghi là nhại, để người đọc không nhầm với nguyên văn.

## Bói Kiều

Nếu người dùng xin "bói Kiều": chọn ngẫu nhiên một mục trong `kieu.json` (ví dụ `node -e "const d=require('./kieu.json');console.log(d[Math.floor(Math.random()*d.length)])"`), đọc quẻ nhẹ nhàng theo `dung`, không phán chuyện hệ trọng.

## Bổ sung kho

Thêm mục mới vào `kieu.json` theo đúng cấu trúc, rồi chạy `node check.js` trong thư mục `lay-kieu/` của repo để kiểm tra id trùng và luật lục bát 6/8 chữ.
