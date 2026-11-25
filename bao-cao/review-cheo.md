# Báo cáo review chéo

**Nhóm viết:** N02 · **Nhóm được review:** N01 (nhóm liền trước trong cụm) · **Người đọc:** N02-B

| Lần đọc | Thời điểm | Commit N01 |
|---|---|---|
| Sau Sprint 1 | 20/11/2026 | `91e2bae` (thẻ `goi-3`, 15/11/2026) |
| Sau Sprint 2 | Chưa đọc | Đọc sau khi N01 gắn thẻ `goi-4` |

## 1. Phạm vi đã đọc

Mọi chỗ trỏ tới dưới đây theo commit `91e2bae`.

- **Đã đọc:** `bao-cao/goi3-sprint1.md` (toàn bộ); `README.md`; `API_CONTRACT.md` mục danh sách endpoint (dòng 15–35) và quy tắc dừng phân loại (dòng 208–216); backend `backend/app/main.py`, `skeleton.py`, `results.py` (xuất CSV, `csv_safe`); frontend `frontend/src/types/index.ts`, `frontend/src/pages/*.tsx`, `frontend/src/services/*.ts` (tìm chỗ dùng `finding`, `stop`, `retry`).
- **Không đọc:** thư mục `ai/` (AI-01 đến AI-09), `evaluation/`, `experiments/`, migration `supabase/`, log tác tử và các PR riêng lẻ; Issue trên GitHub, trừ [#31](https://github.com/uit-se358-2026-hk1/se358-N01/issues/31) FE-05 và [#33](https://github.com/uit-se358-2026-hk1/se358-N01/issues/33) BE-05 (đọc câu chuyện và tiêu chí chấp nhận). Lý do: lần đọc này tập trung vào luồng người dùng nhập CSV → kết quả → xuất CSV và số liệu Sprint 1; phần AI cần chạy mô hình, không kiểm được chỉ bằng đọc.
- **Không chạy mã** của N01; mọi nhận xét từ đọc mã và tài liệu.

## 2. Ba phát hiện

### Phát hiện 1 · Màn kết quả không hiển thị `finding` dù issue FE-05 đã đóng

- **Chỗ trỏ tới:** Issue [#31](https://github.com/uit-se358-2026-hk1/se358-N01/issues/31) (FE-05, phụ trách N01-B theo `bao-cao/goi3-sprint1.md:28`) AC2: "Cho trước: Phân tích hoàn thành. Khi: người dùng mở màn kết quả. Thì: hiển thị nội dung gốc, chủ đề, finding, sentiment, confidence (US-03 AC1)". Bảng kết quả ở `frontend/src/pages/ResultsPage.tsx:123` chỉ có cột Mã, Phản hồi, Chủ đề · tin cậy, Cảm xúc, Rà soát, Chỉnh sửa; không tệp nào trong `frontend/src/pages/` dùng `finding`, dù kiểu dữ liệu có trường này (`frontend/src/types/index.ts:44`) và backend trả về (`backend/app/results.py:58`). Báo cáo `bao-cao/goi3-sprint1.md:65` cũng tự ghi #31 "đã đóng nhưng màn hình kết quả vẫn thiếu hiển thị `finding` theo AC2".
- **Vấn đề:** hạng mục được tính vào velocity Sprint 1 trong khi chưa đạt AC2 (#31 nằm trong 8 hạng mục Frontend đã đóng ở `:65`, cộng vào tổng 29 ở `:68`, velocity lấy 29 ở `:84`). AC3 (lọc chủ đề, cảm xúc, bỏ lọc, `ResultsPage.tsx:101-117`) và AC4 (tab "Cần rà soát", `:90`) đã có; chỉ thiếu `finding`, nên người dùng không thấy ý chính AI rút ra cho từng phản hồi dù dữ liệu đã có ở API.
- **Người phát hiện:** N02-B

### Phát hiện 2 · `API_CONTRACT.md` mô tả endpoint dừng và tiếp tục phân loại như đã có, nhưng mã trả 501

- **Chỗ trỏ tới:** `API_CONTRACT.md:19-20` liệt kê `POST /classification-jobs/{job_id}/stop` và `/retry`; `API_CONTRACT.md:208-216` mô tả quy tắc `stopping` → `stopped`. Mã ở `backend/app/skeleton.py:8-19` chỉ gọi `pending()`, trả `501 NOT_IMPLEMENTED`. Frontend không gọi hai endpoint này (`frontend/src/services/` chỉ có `summary/retry`).
- **Vấn đề:** `API_CONTRACT.md:32` xếp API 5, 6 ngoài phần tối thiểu cho MVP, nên chưa có hai endpoint này không có nghĩa MVP chưa đạt. Điều cần sửa là hợp đồng không gắn nhãn "chưa triển khai/501": `README.md:264-265` có ghi hai endpoint còn trả 501, nhưng hợp đồng API, nơi frontend và người kiểm thử đối chiếu, không ghi, nên người đọc hợp đồng sẽ hiểu là dừng phân loại an toàn đã dùng được. Hạng mục gần nhất là BE-05 [#33](https://github.com/uit-se358-2026-hk1/se358-N01/issues/33) (phụ trách N01-C, `bao-cao/goi3-sprint1.md:38`), nhưng AC1–AC2 của #33 chỉ yêu cầu trạng thái lô và xử lý AI quá thời gian/lỗi, không yêu cầu dừng hay tiếp tục; danh sách hạng mục cam kết ở `bao-cao/goi3-sprint1.md:13-55` cũng không có mục nào nhắc tới dừng hay tiếp tục phân loại.
- **Người phát hiện:** N02-B

### Phát hiện 3 · Báo cáo Sprint 1 đếm 29 hạng mục theo ba cách khác nhau

- **Chỗ trỏ tới:** `bao-cao/goi3-sprint1.md:68` ghi tổng 29 = "27 hạng mục và 2 bug"; `:91` ghi "đã đóng 29/33 hạng mục … và xử lý thêm 2 bug" (tức 29 chưa gồm bug); `:114` ghi "toàn bộ 29 hạng mục trong kế hoạch Sprint 1" (số kế hoạch, gồm DEP-01, DEP-02 đã dời). Velocity ở `:84` lấy "29 hạng mục (82,0 giờ)".
- **Vấn đề:** báo cáo không ghi cách đếm; suy từ chính báo cáo: mẫu số 33 = 27 hạng mục cam kết (`:13-55`) + DEP-01, DEP-02 + 4 hạng mục bổ sung (`:66`); phần đã đóng = 23 hạng mục cam kết (AI 7 + Backend 8 + Frontend 8, `:63-65`) + 4 bổ sung = 27, cộng 2 bug thành 29 (khớp `:68`). Như vậy `:91` chia 29 (có bug) cho 33 (không có bug) rồi còn "xử lý thêm 2 bug", tức đếm bug hai lần; tỷ lệ cùng cơ sở là 27/33. Velocity Sprint 1 (`:84`) cũng đang gồm 2 bug, nên Sprint 2 so với mốc này sẽ lệch nếu cách đếm đổi.
- **Người phát hiện:** N02-B

## 3. Một điều làm tốt

Xuất CSV chống chèn công thức bảng tính: `backend/app/results.py:43-46` thêm dấu `'` trước ô bắt đầu bằng `=`, `+`, `-`, `@`, tab hoặc CR (`\r`) (chưa gồm LF `\n`), và được áp cho mọi cột văn bản tự do (`external_id`, `content`, `topic_name`, `finding`, nội dung tóm tắt) ở `results.py:310-316`. Việc này làm đúng rủi ro đã nêu ở `API_CONTRACT.md:449`. Hàm xuất cũng đọc theo khối 1.000 dòng bằng con trỏ có tên (`results.py:300-305`), không nạp cả lô vào bộ nhớ.

## 4. Đề xuất cho nhóm tác giả

1. Mở lại FE-05 #31 hoặc tạo hạng mục Sprint 2, thêm cột hoặc dòng phụ hiển thị `finding` ở `ResultsPage.tsx`, và không tính #31 vào velocity Sprint 1.
2. Trong `API_CONTRACT.md:19-20`, ghi rõ hai endpoint dừng/tiếp tục phân loại "chưa triển khai, trả 501" (ngoài MVP theo `:32`), và tạo một hạng mục có số issue cho chúng (hoặc ghi rõ là bỏ khỏi phạm vi) để hợp đồng, mã và backlog khớp nhau.
3. Sửa `bao-cao/goi3-sprint1.md:91` thành tỷ lệ cùng cơ sở (27/33 hạng mục, cộng riêng 2 bug), thêm một dòng định nghĩa velocity có gồm bug và hạng mục bổ sung hay không, và dùng đúng cách đó ở Gói 4.
