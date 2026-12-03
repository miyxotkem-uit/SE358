# Báo cáo review chéo

**Nhóm viết:** N02 · **Nhóm được review:** N01 (nhóm liền trước trong cụm) · **Người đọc:** N02-B

| Lần đọc | Thời điểm | Commit N01 |
|---|---|---|
| Sau Sprint 1 | 20/11/2026 | `91e2bae` (thẻ `goi-3`) |
| Sau Sprint 2 | 01/12/2026 | `a13d23d` (thẻ `goi-4`, trùng `main` ngày 01/12) |

Mục 2–4 là bản hiện hành; chỗ trỏ tới theo `a13d23d`.

## 1. Phạm vi đã đọc

- **Lần 1 (`91e2bae`):** `bao-cao/goi3-sprint1.md`, `README.md`, `API_CONTRACT.md` (danh sách endpoint, quy tắc dừng), backend `main.py`, `skeleton.py`, `results.py`, frontend `types/`, `pages/`, `services/`; Issue [#31](https://github.com/uit-se358-2026-hk1/se358-N01/issues/31), [#33](https://github.com/uit-se358-2026-hk1/se358-N01/issues/33).
- **Lần 2 (`a13d23d`):** các chỗ của ba phát hiện lần 1; `bao-cao/goi4-sprint2.md`; `evaluation/e2e/results/findings.md`; `backend/app/classifications.py`, `summaries.py`; `frontend/src/components/ResultsPagination.tsx`; Issue #83–#98, [#84](https://github.com/uit-se358-2026-hk1/se358-N01/issues/84); thân [PR #115](https://github.com/uit-se358-2026-hk1/se358-N01/pull/115).
- **Không đọc:** `ai/`, `experiments/`, `supabase/`, log tác tử, mã bộ E2E (`evaluation/e2e/*.mjs`), các PR khác. Lần 2 tập trung vào việc xử lý ba phát hiện cũ và độ khớp giữa báo cáo Sprint 2 với kết quả kiểm thử của nhóm. **Không chạy mã** của N01.

**Theo dõi phát hiện lần 1:** (1) `finding` chưa hiển thị: **chưa sửa**, giữ ở Phát hiện 1. (2) Hợp đồng ghi dừng/tiếp tục phân loại như đã có: **đã sửa**, dừng đã triển khai (`backend/app/classifications.py:402`, PR [#113](https://github.com/uit-se358-2026-hk1/se358-N01/pull/113)), `API_CONTRACT.md:24` ghi rõ retry trả `501`. (3) Đếm 29 hạng mục ba cách: **chưa sửa** (`bao-cao/goi3-sprint1.md:91` giữ nguyên), giữ ở Phát hiện 3. Cột Sprint 1 của báo cáo Sprint 2 (`goi4-sprint2.md:72`) vẫn lấy 29 theo dòng 68, nhất quán với cách đếm của Sprint 2.

## 2. Ba phát hiện

### Phát hiện 1 · Màn kết quả vẫn không hiển thị `finding` dù FE-05 #31 đã đóng

- **Chỗ trỏ tới:** #31 AC2 yêu cầu hiển thị "nội dung gốc, chủ đề, finding, sentiment, confidence". Tiêu đề bảng ở `frontend/src/pages/ResultsPage.tsx:155` có Mã, Phản hồi, Chủ đề · tin cậy, Cảm xúc, Ghi chú, Rà soát, Chỉnh sửa; ngoài `types/index.ts:44`, không tệp nào trong `frontend/src` dùng `finding`. Backend vẫn trả trường này (`backend/app/results.py:67`) và đưa vào CSV (`results.py:323`).
- **Vấn đề:** sau một sprint, AC2 của hạng mục đã tính vào velocity Sprint 1 vẫn chưa đạt; Sprint 2 thêm cột Ghi chú nhưng không thêm `finding`. Người dùng chỉ thấy ý chính AI rút ra khi mở CSV.
- **Người phát hiện:** N02-B

### Phát hiện 2 · Ba lỗi bộ E2E phát hiện chưa vào backlog, chưa có người phụ trách

- **Chỗ trỏ tới:** `evaluation/e2e/results/findings.md:1-3` ghi BUG-1–3 "chờ tạo Issue Bug … Chưa sửa mã sản phẩm"; ngày 01/12 không có Issue Bug nào sau #66. Báo cáo Sprint 2 chỉ nhắc ba lỗi ở Retro (`bao-cao/goi4-sprint2.md:93`), không ghi là tồn đọng hay giao người sửa. Lỗi còn trong mã: BUG-3 ở `frontend/src/components/ResultsPagination.tsx:14` vẫn ghi "{total} phản hồi" cho số dòng chủ đề; BUG-2 ở `backend/app/summaries.py:151` chỉ đặt `failed` trong trạng thái job, không ghi bảng `summaries` (`findings.md:20`).
- **Vấn đề:** 14/14 hạng mục cam kết có thể đã hoàn thành, nhưng ba lỗi đã biết đang nằm ngoài backlog nên không có người phụ trách, không có hạn và không được tính vào kế hoạch Sprint 3. BUG-1 làm luồng model thật dừng ở bước tóm tắt (`findings.md:10`), ba bước sau chưa kiểm được với model thật (`findings.md:14`).
- **Người phát hiện:** N02-B

### Phát hiện 3 · Báo cáo Sprint 1 vẫn mô tả số 29 không nhất quán (theo dõi từ lần 1)

- **Chỗ trỏ tới:** `bao-cao/goi3-sprint1.md:68` ghi tổng 29 = "27 hạng mục và 2 bug đã được xử lý"; `:91` ghi "đã đóng 29/33 hạng mục … và xử lý thêm 2 bug". Mẫu số 33 gồm 27 cam kết, DEP-01, DEP-02 và 4 bổ sung (`:13-55`, `:66`), không gồm bug.
- **Vấn đề:** `:91` chia 29 (đã gồm 2 bug) cho 33 (không gồm bug) rồi còn cộng "thêm 2 bug", tức đếm bug hai lần; tỷ lệ cùng cơ sở là 27/33. Dòng này chưa sửa sau Sprint 2.
- **Người phát hiện:** N02-B

## 3. Một điều làm tốt

Xuất CSV chống chèn công thức: `backend/app/results.py:52-55` thêm `'` trước ô bắt đầu bằng `=`, `+`, `-`, `@`, tab hoặc CR (chưa gồm LF), áp cho mọi cột văn bản tự do (`external_id`, `content`, `topic_name`, `finding`, tóm tắt) ở `results.py:321-326`, đọc theo khối 1.000 dòng bằng con trỏ có tên (`results.py:311-316`). Lần 2 kiểm lại vẫn giữ nguyên.

## 4. Đề xuất cho nhóm tác giả

1. Thêm `finding` vào bảng hoặc dòng phụ ở `ResultsPage.tsx:155`, kèm một test FE; nếu bỏ, sửa AC2 của #31 và ghi lý do.
2. Tạo Issue Bug cho BUG-1–3, gắn milestone Sprint 3 và người phụ trách; trong báo cáo Sprint 3 ghi ba lỗi ở mục tồn đọng hoặc kết quả xử lý.
3. Sửa `goi3-sprint1.md:91` thành 27/33 hạng mục, cộng riêng 2 bug, khớp dòng 68.
