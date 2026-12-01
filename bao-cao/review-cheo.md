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

**Theo dõi phát hiện lần 1:** (1) `finding` chưa hiển thị: **chưa sửa**, giữ ở Phát hiện 1. (2) Hợp đồng ghi dừng/tiếp tục phân loại như đã có: **đã sửa**, dừng đã triển khai (`backend/app/classifications.py:402`, PR [#113](https://github.com/uit-se358-2026-hk1/se358-N01/pull/113)), `API_CONTRACT.md:24` ghi rõ retry trả `501`. (3) Đếm 29 hạng mục ba cách: **chưa sửa** (`bao-cao/goi3-sprint1.md:91` giữ nguyên), giữ ở Phát hiện 3.

## 2. Ba phát hiện

### Phát hiện 1 · Màn kết quả vẫn không hiển thị `finding` dù FE-05 #31 đã đóng

- **Chỗ trỏ tới:** #31 AC2 yêu cầu hiển thị "nội dung gốc, chủ đề, finding, sentiment, confidence". Tiêu đề bảng ở `frontend/src/pages/ResultsPage.tsx:155` có Mã, Phản hồi, Chủ đề · tin cậy, Cảm xúc, Ghi chú, Rà soát, Chỉnh sửa; ngoài `types/index.ts:44`, không tệp nào trong `frontend/src` dùng `finding`. Backend vẫn trả trường này (`backend/app/results.py:67`) và đưa vào CSV (`results.py:323`).
- **Vấn đề:** sau một sprint, AC2 của hạng mục đã tính vào velocity Sprint 1 vẫn chưa đạt; Sprint 2 thêm cột Ghi chú nhưng không thêm `finding`. Người dùng chỉ thấy ý chính AI rút ra khi mở CSV.
- **Người phát hiện:** N02-B

### Phát hiện 2 · Báo cáo Sprint 2 ghi 0 bug, không còn việc dở, trong khi bộ E2E ghi 3 lỗi chưa sửa

- **Chỗ trỏ tới:** `bao-cao/goi4-sprint2.md:63` ghi "Bug đã xử lý: 0", `:66` ghi việc chưa hoàn thành "Không có", nhưng `:93` ghi bộ E2E (PR #115) "phát hiện 3 lỗi sản phẩm (BUG-1, BUG-2, BUG-3)". `evaluation/e2e/results/findings.md:1-3` ghi "chờ tạo Issue Bug … Chưa sửa mã sản phẩm"; ngày 01/12 không có Issue Bug nào sau #66. Lỗi còn trong mã: BUG-3 ở `frontend/src/components/ResultsPagination.tsx:14` vẫn ghi "{total} phản hồi" cho số dòng chủ đề; BUG-2 ở `backend/app/summaries.py:151` chỉ đặt `failed` trong trạng thái job, không ghi bảng `summaries` (`findings.md:20`).
- **Vấn đề:** ba lỗi nhóm tự phát hiện không vào backlog, không có người phụ trách, trong khi báo cáo kết luận 14/14 hoàn thành. BUG-1 làm luồng model thật dừng ở bước tóm tắt (`findings.md:10`), ba bước sau chưa kiểm được với model thật (`findings.md:14`).
- **Người phát hiện:** N02-B

### Phát hiện 3 · Velocity Sprint 2 so với Sprint 1 khác cách đếm

- **Chỗ trỏ tới:** `bao-cao/goi4-sprint2.md:72` đặt 14 hạng mục cạnh 29 của Sprint 1, `:79` kết luận "velocity giảm từ 29 xuống 14". Số 29 gồm 23 hạng mục cam kết, 4 bổ sung và 2 bug (`bao-cao/goi3-sprint1.md:63-68`); số 14 có 0 bổ sung, 0 bug (`goi4-sprint2.md:62-64`).
- **Vấn đề:** hai số không cùng cơ sở: chỉ đếm hạng mục cam kết thì là 23 → 14; đếm cả bug thì Sprint 2 phải tính ba lỗi ở Phát hiện 2. Báo cáo chưa định nghĩa velocity nên xu hướng ở `:79` không kiểm chứng được.
- **Người phát hiện:** N02-B

## 3. Một điều làm tốt

Xuất CSV chống chèn công thức: `backend/app/results.py:52-55` thêm `'` trước ô bắt đầu bằng `=`, `+`, `-`, `@`, tab hoặc CR (chưa gồm LF), áp cho mọi cột văn bản tự do (`external_id`, `content`, `topic_name`, `finding`, tóm tắt) ở `results.py:321-326`, đọc theo khối 1.000 dòng bằng con trỏ có tên (`results.py:311-316`). Lần 2 kiểm lại vẫn giữ nguyên.

## 4. Đề xuất cho nhóm tác giả

1. Thêm `finding` vào bảng hoặc dòng phụ ở `ResultsPage.tsx:155`, kèm một test FE; nếu bỏ, sửa AC2 của #31 và ghi lý do.
2. Tạo Issue Bug cho BUG-1–3, gắn milestone Sprint 3 và người phụ trách; sửa `goi4-sprint2.md:63,66` để ghi ba lỗi là việc còn dở.
3. Thêm dòng định nghĩa velocity (có gồm bug, hạng mục bổ sung hay không) vào báo cáo Sprint 3, tính lại Sprint 1–2 cùng cách và sửa `goi3-sprint1.md:91`.
