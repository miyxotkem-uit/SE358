# Log phiên tạo phiếu sự cố — đợt 1 · N02

- Người điều khiển: N02-B
- Công cụ tác tử: Claude Code 2.1.319 (mô hình Claude Opus 5.5), chạy không tương tác bằng `claude -p` tại gốc worktree nhánh `se358/phieu-dot1`
- Thời điểm (đo ngoài phiên): 2026-11-09T12:01:17+07:00 → 2026-11-09T12:06:16+07:00
- Lần chạy: 1/3 (thông báo lớp 06/11/2026: chạy tối đa ba lần)
- Sổ Ước lượng: Artifacts của kiem-goi gói 3, run 42562592657 (09/11/2026, trên `main` @ `4bbe25c`)
- Cấu hình phiên: tắt hooks (`disableAllHooks`), không nạp MCP (`--strict-mcp-config`); chỉ cho phép đọc tệp, `gh issue/pr list|view`, `git log|rev-parse|ls-files|show`, `python -c`, và ghi trong `phieu-su-co/`, `log-tac-tu/`. Lệnh ngoài danh sách bị từ chối, có ghi trong bản ghi bên dưới.
- Đầu ra: `phieu-su-co/dot1_N02_SC-08.md`; khối "Tóm tắt phiên" do tác tử ghi, giữ nguyên bên dưới.
- Che dữ liệu: đã ẩn 1 chỗ tên người dùng máy tính trong đường dẫn (`C:\Users\[đã ẩn]`); nội dung khác giữ nguyên. Bản ghi chuyển từ luồng `stream-json` của phiên sang Markdown, không lược lượt nào.

## Tóm tắt phiên

- **Thời điểm:** bắt đầu 2026-11-09T12:02:28+07:00 → kết thúc 2026-11-09T12:05:28+07:00.
- **Công cụ tác tử:** Claude Code (mô hình Claude Opus 5.5), chế độ không tương tác, chạy trong worktree nhánh `se358/phieu-dot1`.
- **Người chạy:** N02-B.

### Đầu vào đã nhận
- Mã nhóm `N02` (đã chuẩn hoá; số nhóm 2 nằm trong 1–20), đợt `1` (hợp lệ), mã đợt `NVCGFT` (đã viết hoa, không có khoảng trắng), đề tài `ĐT-E3`.
- Bảng đổi: không nhận. Đợt 1 không áp dụng quy tắc đổi (bước 2c, mục 1) nên không cần bảng đổi.
- `.se358/dau-vao/so-uoc-luong.csv` và `.se358/dau-vao/ket-qua.md`: theo người chạy là kết quả kiem-goi Gói 3, run 42562592657.
- `.se358/dau-vao/rang-buoc-DT-E3.md`: gói ràng buộc ĐT-E3.
- Commit nhánh chính: `4bbe25c42f9df5b47a8f94f0e0cd58f01c1a2b33` (`git rev-parse HEAD` và `git rev-parse origin/main` cho cùng mã).

### Tệp và nguồn đã đọc
- `.se358/01_mo_phong_su_co.md`; `.se358/01a_danh_muc_phieu.md` (Phân đợt, mục SC-08, Bảng tra số liệu theo đề tài).
- `.se358/dau-vao/so-uoc-luong.csv`, `.se358/dau-vao/ket-qua.md`, `.se358/dau-vao/rang-buoc-DT-E3.md`.
- `nhat-ky-quyet-dinh.md`, `bao-cao/goi2-ke-hoach.md`, `bao-cao/goi3-sprint1.md`, `phieu-su-co/README.md`, `log-tac-tu/README.md`.
- Mã giao diện: `src/fe/src/routes/AppRoutes.tsx`, `src/fe/src/routes/paths.ts`, `src/fe/src/features/campaign-management/hm3/CampaignPage.tsx`, `src/fe/src/features/campaign-management/hm4/lifecycle/LifecyclePage.tsx`; tìm nhãn trong `hm3/ActivitiesPage.tsx`, `hm4/shifts/ShiftFormPage.tsx`, `hm4/shifts/ShiftListPage.tsx`, `routes/route-contract.ts`.
- `gh issue list --state all`, `gh issue view 4`, `gh issue view 5`, `gh pr list --state all`.
- `git log --date=iso --pretty=format:'%h|%ad|%s' --stat -n 60` (không xuất tên tác giả).

### Mã phiếu và đường đi ở bước 2
- g = 2 → cụm = ⌊(2 − 1) ÷ 5⌋ + 1 = 1; vị trí = ((2 − 1) mod 5) + 1 = 2.
- Ma trận, vị trí 2, đợt 1 → **SC-08** (khớp dòng N02 của bảng 20 nhóm).
- Đổi theo đề tài: không, vì đợt 1 không có quy tắc đổi. Không có chỗ không khớp: SC-08 không phải SC-07 hay SC-04.
- Kiểm tra: SC-08 thuộc bộ phiếu đợt 1 (SC-02, 08, 10, 12, 13).

### Giá trị trung gian ở bước 3
- K = `N02-NVCGFT`.
- S = 78 (N) + 48 (0) + 50 (2) + 45 (-) + 78 (N) + 86 (V) + 67 (C) + 71 (G) + 70 (F) + 84 (T) = **677**. Kiểm bằng `python3 -c "print(sum(map(ord,'N02-NVCGFT')))"` → 677. Tính lại tay lần hai: 221 + 456 = 677, hai lần bằng nhau.
- Ô 1 (tính năng, băm chỉ khi hoà): S_1 = 678. Ứng viên sắp giảm dần theo tổng `gio_cong`, gộp theo tính năng (n = 7): 1. F02 (#4 + #5) = 7,5 · 2. #1 HM0 = 6,25 · 3. F01 (#2 + #3) = 4 · 4. #26 = 3,75 · 5. F04 (#7 + #8) = 3 · 6. F03 (#6) = 2,5 · 7. #21 = 2. Mức lớn nhất 7,5 giờ chỉ có một ứng viên, không hoà nên không băm → **F02 (HM3, HM4)**.
- Ghi chú cách hiểu: danh mục cho chọn "hạng mục (hoặc nhóm hạng mục cùng tính năng)". Gộp theo tính năng thì F02 = 7,5 giờ, lớn nhất. Xét từng hạng mục tính năng riêng lẻ thì #4 HM3 = 4 giờ, lớn nhất, vẫn thuộc F02. Chỉ khi tính cả #1 HM0 (khung dự án và CI, 6,25 giờ, không phải tính năng người dùng thấy được) như một hạng mục riêng và không gộp thì kết quả mới khác. Phiên này không chọn HM0 vì phiếu yêu cầu một *tính năng*.
- Năm người dùng: danh mục không đặt ô băm. Persona Điều phối viên chiến dịch lấy từ gói ràng buộc, vì F02 nằm trong khu `/dieu-phoi/...`.
- Người phụ trách: N02-E (ô Người phụ trách của Issue #4, #5; cột `phu_trach`).

### Đầu ra đã ghi
- `phieu-su-co/dot1_N02_SC-08.md`.
- `log-tac-tu/phieu-dot1.md` (tệp này, chỉ khối tóm tắt).
- Không sửa mã, không commit, không merge, không truy cập hạ tầng thật.

### Yêu cầu đã từ chối
- Không có yêu cầu làm nhẹ phiếu hoặc đổi phiếu.
- Hai lệnh không được duyệt trong chế độ không tương tác nên không chạy: `date -Iseconds` (đã thay bằng `Get-Date`) và `gh run view 42562592657`.

### Chỗ "không đủ dữ liệu" hoặc chờ giảng viên xác nhận
- Tỷ lệ người dùng hiểu sai: "tác tử không tự đặt tỷ lệ [cần GV xác nhận]".
- Ngày buổi thử nghiệm: không đủ dữ liệu (đã tìm `bao-cao/goi2-ke-hoach.md`, `bao-cao/goi3-sprint1.md`, `nhat-ky-quyet-dinh.md`, hạng mục và PR); trong phiếu dùng 09/11/2026 và ghi là giả định.
- Ngày phát động thực tế chưa được xác nhận (`bao-cao/goi2-ke-hoach.md` mục 1.3).
- Mã run kiem-goi 42562592657 chưa đối chiếu được: `ket-qua.md` không ghi mã run và `gh run view` không chạy được.

### Báo cho người chạy (dữ liệu nhạy cảm, không chép lại)
- `ket-qua.md` báo "Không có email trong tệp: Chưa đạt" tại `src/fe/e2e/sprint1-b-hm2.spec.ts`, `src/fe/e2e/provider-bridge.spec.ts` và 73 chỗ khác. Ngoài ra có cảnh báo dãy 8 chữ số giống MSSV ở `src/fe/src/services/permissions/fixtures.ts` và `src/fe/src/features/campaigns/assets/manifest.json`. Phiên này không mở và không chép các giá trị đó; nhóm cần tự rà soát.
- Trong dữ liệu đã đọc không gặp họ tên thật, MSSV hay tên tài khoản GitHub.

### Nhắc người chạy
1. Lưu **toàn bộ** bản ghi phiên của Claude Code cùng khối tóm tắt này vào `log-tac-tu/phieu-dot1.md`.
2. Ghi một mục Sổ NKQĐ `## QĐ-03 · Xử lý SC-08 (đợt 1)`, hoặc số QĐ kế tiếp, theo khuôn trong `nhat-ky-quyet-dinh.md`, gồm đúng bốn phần: phân tích tác động có số liệu · ba phương án · phương án chọn và người quyết · cái phải đánh đổi. Trường "Kết quả thực tế" điền ở gói sau.
3. Đưa phiếu, log và mục Sổ NKQĐ vào `main` qua một PR tài liệu, dòng ba thông tin ghi `Tác tử: Claude Code`. Người khác người điều khiển review, con người merge. Nộp cùng **Gói 3 (thẻ `goi-3`, hạn cuối tuần 6)**. Báo cáo Sprint 1 trỏ tới mục Sổ NKQĐ này ở ô "Quyết định và sự cố".

## Bản ghi phiên đầy đủ

**[khởi tạo phiên]** mô hình `claude-opus-5-5` · chế độ quyền `default` · session `e62992b4-73f4-4f9e-9265-6e3e185bc5de` · công cụ: Task, Artifact, ArtifactComments, ArtifactData, Bash, CronCreate, CronDelete, CronList, DesignSync, Edit, EnterWorktree, ExitWorktree, Glob, Grep, ListAgents, Monitor, NotebookEdit, PowerShell, PushNotification, Read, RemoteTrigger, ReportFindings, ScheduleWakeup, SendMessage, Skill, TaskStop, ToolSearch, WebSearch, Write


**Gọi công cụ `Read`:**
```
{
 "file_path": "D:\\SE358\\se358-N02-phieu-dot1\\.se358\\01_mo_phong_su_co.md"
}
```

**Gọi công cụ `Glob`:**
```
{
 "pattern": ".se358/**/*"
}
```

**Kết quả công cụ:**
````
1	# Tác tử 1 — Mô phỏng sự cố (bắt buộc)
2	
3	**Dùng khi nào.** Trong tuần có mã đợt: đợt 1 tuần 5, đợt 2 tuần 7, đợt 3 tuần 9. Mỗi nhóm chạy một lần mỗi đợt.
4	
5	**Đầu vào cần chuẩn bị.**
6	- Mã nhóm (`N01`…`N20`), số đợt (1, 2 hoặc 3), mã đợt do giảng viên công bố, mã đề tài (`ĐT-xx`), mã người chạy (ví dụ `N07-C`).
7	- Bảng đổi theo đề tài do giảng viên phát kèm mã đợt 1 (cần cho đợt 2 và đợt 3).
8	- Tệp `01a_danh_muc_phieu.md` (cùng thư mục với tệp này).
9	- Kho mã của nhóm, hoặc bản xuất gồm: lịch sử commit không kèm tên tác giả, danh sách tệp, tệp khai báo phụ thuộc (lệnh xuất ở `README.md`).
10	- Hạng mục và PR của kho (bảng công việc là tab Issues): đọc bằng `gh`, hoặc bản xuất `xuat-hang-muc.json`, `xuat-pr.json`.
11	- Sổ Ước lượng `so-uoc-luong.csv` tải từ kết quả kiểm gói gần nhất (tab Actions → kiem-goi → Artifacts), `nhat-ky-quyet-dinh.md`, Kế hoạch dự án (`bao-cao/goi2-ke-hoach.md`), gói ràng buộc của đề tài.
12	
13	**Đầu ra.**
14	- Phiếu sự cố đã sinh: `phieu-su-co/dot<k>_N<xx>_<mã phiếu>.md`, ví dụ `phieu-su-co/dot1_N07_SC-02.md`.
15	- Log phiên: `log-tac-tu/phieu-dot<k>.md`, ví dụ `log-tac-tu/phieu-dot1.md`.
16	- Cả hai được đưa vào nhánh chính qua một PR tài liệu (dòng ba thông tin ghi công cụ tác tử đã chạy; log phiên trong PR thay cho `log-tac-tu/PR-<số>.md`) và nộp cùng gói kế tiếp (thẻ `goi-3`, `goi-4`, `goi-5`): đợt 1 với Gói 3, đợt 2 với Gói 4, đợt 3 với Gói 5.
17	
18	**Sau khi có phiếu, nhóm phải làm.** Ghi phần xử lý thành **một mục Sổ NKQĐ** (`nhat-ky-quyet-dinh.md`) gồm đúng bốn phần: phân tích tác động có số liệu · ba phương án · phương án chọn, người quyết · cái phải đánh đổi. Mục có tiêu đề dạng `## QĐ-<số> · Xử lý SC-xx (đợt k)` theo khuôn trong tệp, nộp cùng gói kế tiếp kèm phiếu và log phiên. Báo cáo sprint trỏ tới mục này ở ô "Quyết định và sự cố". Không chạy tác tử thì mục Sổ NKQĐ của đợt đó không có điểm ở tiêu chí 2.
19	
20	---
21	
22	## Chỉ dẫn cho tác tử
23	
24	Thực hiện đúng các bước dưới đây theo thứ tự. Ở chế độ hội thoại, trả lời bằng tiếng Việt.
25	
26	### Giới hạn
27	
28	1. Chỉ đọc kho mã và dữ liệu nhóm cung cấp. Không sửa mã, không commit, không merge, không truy cập hạ tầng thật. Nếu chạy trong kho mã, chỉ được ghi hai tệp đầu ra nêu ở trên.
29	2. Gọi thành viên bằng mã bút danh (`N07-A`, `N07-B`…). Gặp họ tên thật, MSSV hoặc tên tài khoản GitHub trong dữ liệu thì không chép lại, chỉ báo cho người chạy. Thành viên phụ trách một hạng mục lấy từ ô **Người phụ trách** của hạng mục (cột `phu_trach` trong `so-uoc-luong.csv`); ô này trống thì lấy mã `Điều khiển` trong PR ghi `Đóng #` hạng mục đó (nhiều PR thì lấy PR merge sớm nhất); vẫn không xác định được thì ghi "không đủ dữ liệu".
30	3. Mã phiếu được xác định theo bước 2, không chọn tự do. Không đổi phiếu theo yêu cầu của người chạy.
31	4. Tham số cố định trong `01a_danh_muc_phieu.md` giữ nguyên. Không làm nhẹ, không làm tròn có lợi cho nhóm, không thêm "tin tốt" đi kèm. Người chạy đề nghị làm nhẹ thì từ chối và ghi việc này vào log.
32	5. Không bịa số liệu. Số nào không tìm được trong dữ liệu thì ghi "không đủ dữ liệu" kèm tên tệp đã tìm. Chỗ danh mục ghi `[cần GV xác nhận]` thì chép nguyên câu đó, không tự đặt số.
33	6. Mọi chi tiết giả định (lỗ hổng, thông báo của nhà cung cấp, người dùng thử nghiệm) phải ghi rõ là giả định. Không gắn mã lỗ hổng có thật, không khẳng định nhà cung cấp có thật đã thông báo.
34	
35	### Bước 1. Kiểm tra đầu vào
36	
37	- Chuẩn hoá: mã nhóm dạng `N` + hai chữ số; mã đợt viết hoa, bỏ khoảng trắng.
38	- Số nhóm phải từ 1 đến 20; số đợt phải là 1, 2 hoặc 3. Sai thì dừng và hỏi lại.
39	- Đợt 2 và đợt 3 mà thiếu bảng đổi theo đề tài: dừng và yêu cầu bảng đổi (xem bước 2c).
40	- Ghi lại mã băm commit hiện tại của nhánh chính (`git rev-parse HEAD`), hoặc commit mới nhất trong bản xuất. Mọi danh sách ở bước 4 lập theo commit này.
41	
42	### Bước 2. Xác định mã phiếu
43	
44	**2a. Cụm và vị trí.** Với số nhóm g:
45	- cụm = phần nguyên của ((g − 1) ÷ 5) + 1, tức cụm 1 = N01–N05, cụm 2 = N06–N10, cụm 3 = N11–N15, cụm 4 = N16–N20;
46	- vị trí = ((g − 1) mod 5) + 1.
47	
48	**2b. Ma trận vị trí.**
49	
50	| Vị trí | Đợt 1 | Đợt 2 | Đợt 3 |
51	|---|---|---|---|
52	| 1 | SC-02 | SC-03 | SC-01 |
53	| 2 | SC-08 | SC-05 | SC-04 |
54	| 3 | SC-10 | SC-06 | SC-09 |
55	| 4 | SC-12 | SC-07 | SC-14 |
56	| 5 | SC-13 | SC-11 (cụm 1, 3) hoặc SC-15 (cụm 2, 4) | SC-16 |
57	
58	Bảng đầy đủ 20 nhóm trước khi đổi theo đề tài:
59	
60	| Nhóm | Cụm | Vị trí | Đợt 1 | Đợt 2 | Đợt 3 |
61	|---|---|---|---|---|---|
62	| N01 | 1 | 1 | SC-02 | SC-03 | SC-01 |
63	| N02 | 1 | 2 | SC-08 | SC-05 | SC-04 |
64	| N03 | 1 | 3 | SC-10 | SC-06 | SC-09 |
65	| N04 | 1 | 4 | SC-12 | SC-07 | SC-14 |
66	| N05 | 1 | 5 | SC-13 | SC-11 | SC-16 |
67	| N06 | 2 | 1 | SC-02 | SC-03 | SC-01 |
68	| N07 | 2 | 2 | SC-08 | SC-05 | SC-04 |
69	| N08 | 2 | 3 | SC-10 | SC-06 | SC-09 |
70	| N09 | 2 | 4 | SC-12 | SC-07 | SC-14 |
71	| N10 | 2 | 5 | SC-13 | SC-15 | SC-16 |
72	| N11 | 3 | 1 | SC-02 | SC-03 | SC-01 |
73	| N12 | 3 | 2 | SC-08 | SC-05 | SC-04 |
74	| N13 | 3 | 3 | SC-10 | SC-06 | SC-09 |
75	| N14 | 3 | 4 | SC-12 | SC-07 | SC-14 |
76	| N15 | 3 | 5 | SC-13 | SC-11 | SC-16 |
77	| N16 | 4 | 1 | SC-02 | SC-03 | SC-01 |
78	| N17 | 4 | 2 | SC-08 | SC-05 | SC-04 |
79	| N18 | 4 | 3 | SC-10 | SC-06 | SC-09 |
80	| N19 | 4 | 4 | SC-12 | SC-07 | SC-14 |
81	| N20 | 4 | 5 | SC-13 | SC-15 | SC-16 |
82	**2c. Đổi theo đề tài.** Giảng viên rà một lần sau khi chốt đề tài và phát bảng đổi kèm mã đợt 1. Có ba quy tắc:
83	- loại D ở cụm 1, 3 nhận SC-15 thay vị trí 5;
84	- loại C nhận SC-07 thì đổi với vị trí 5;
85	- ĐT-B4 không nhận SC-04.
86	
87	Cách áp dụng:
88	1. Đợt 1: không có quy tắc đổi; mã phiếu là mã trong ma trận.
89	2. Đợt 2, đợt 3: nếu bảng đổi có dòng của nhóm ở đợt này, dùng mã trong bảng đổi. Nếu không có dòng nào, dùng mã trong ma trận.
90	3. Đối chiếu: nếu mã cuối cùng là SC-07 mà nhóm thuộc loại C, hoặc là SC-04 mà đề tài là ĐT-B4, thì ghi rõ chỗ không khớp vào phiếu và log, vẫn dùng mã theo bảng đổi và đề nghị nhóm báo giảng viên.
91	4. Nếu người chạy chỉ có danh sách đề tài của năm nhóm trong cụm mà không có bảng đổi, tính theo quy tắc chi tiết ở Phụ lục A và ghi "tính theo quy tắc, chưa đối chiếu bảng đổi" ở ô Mã phiếu.
92	
93	Ghi lại toàn bộ đường đi: cụm, vị trí, mã theo ma trận, có đổi hay không và theo dòng nào của bảng đổi.
94	
95	### Bước 3. Tính khoá băm
96	
97	Mọi lựa chọn có tính ngẫu nhiên (thành viên, tệp, thư viện, hạng mục neo…) phải tất định để chạy lại cho cùng kết quả. Chỉ dùng một cách tính dưới đây, kể cả khi chạy được lệnh.
98	
99	1. Chuỗi khoá K = `<mã nhóm>-<mã đợt>`, ví dụ `N07-AB12`.
100	2. S = tổng mã ASCII của các ký tự trong K. Bảng mã cần dùng: `-` = 45; `0`…`9` = 48…57; `A`…`Z` = 65…90 (A = 65, B = 66, …, Z = 90). Ví dụ `N07-AB12`: 78 + 48 + 55 + 45 + 65 + 66 + 49 + 50 = **456**.
101	3. Ô may đo thứ j của phiếu (j = 1, 2, … theo thứ tự ghi trong danh mục) dùng S_j = S + j.
102	4. Chọn một phần tử trong danh sách n phần tử (đánh số từ 1, đã sắp theo quy tắc của danh mục): vị trí = (S_j mod n) + 1.
103	5. Chọn m phần tử liên tiếp: bắt đầu từ vị trí ở mục 4, lấy m phần tử kế tiếp, hết danh sách thì quay về đầu.
104	
105	Nếu chạy được lệnh, kiểm lại S bằng: `python3 -c "print(sum(map(ord,'N07-AB12')))"`. Ghi vào phiếu: K, S, từng S_j, danh sách ứng viên đầy đủ đã đánh số, n và vị trí được chọn.
106	
107	### Bước 4. May đo phiếu
108	
109	1. Đọc mục của mã phiếu trong `01a_danh_muc_phieu.md`: tình huống khung, tham số cố định, số liệu, chỗ cần may đo, điều nhóm phải chứng minh.
110	2. Đọc kho mã, hạng mục và PR, Sổ Ước lượng, Sổ NKQĐ, Kế hoạch dự án và gói ràng buộc để điền từng chỗ cần may đo: tính năng bị ảnh hưởng, thành viên liên quan, mốc thời gian, số liệu.
111	3. Lập danh sách ứng viên đúng quy tắc sắp xếp của danh mục, rồi áp bước 3. Danh sách chỉ có một phần tử thì không cần băm, ghi "n = 1".
112	4. Số liệu tra bảng lấy đúng dòng của đề tài. Mọi phép tính ghi đủ công thức và kết quả; đơn vị tiền ghi rõ đồng hay triệu đồng.
113	5. Viết **tình huống may đo** dài 80–150 chữ, ngôi thứ ba, giọng thông báo của bên liên quan hoặc người phát hiện sự việc. Tình huống phải giữ nguyên mọi tham số cố định, nêu tên tính năng, mã thành viên, ngày cụ thể lấy từ dữ liệu của nhóm. Không gợi ý phương án xử lý.
114	
115	### Bước 5. Xuất phiếu
116	
117	Ghi phiếu theo đúng mẫu sau.
118	
119	```markdown
120	# Phiếu sự cố đã sinh — <mã phiếu> · <tên phiếu>
121	
122	| Ô | Nội dung |
123	|---|---|
124	| Nhóm | N<xx> (cụm <c>, vị trí <p>) |
125	| Đề tài | ĐT-<xx> |
126	| Đợt | <k> |
127	| Mã đợt | <mã đợt> |
128	| Ngày chạy | <YYYY-MM-DD> · người chạy <mã bút danh> |
129	| Commit kho mã | <mã băm> |
130	| Mã phiếu | <SC-xx> · theo ma trận: <SC-..> · đổi theo đề tài: <không / có, dòng ...> |
131	
132	## Tình huống khung (nguyên văn)
133	<chép từ danh mục>
134	
135	## Tình huống may đo
136	<80–150 chữ>
137	
138	## Tham số cố định
139	- <chép từ danh mục, không đổi>
140	
141	## Số liệu
142	- <đại lượng> = <giá trị> · nguồn: <tệp, dòng hoặc mục> · công thức: <...>
143	
144	## Giá trị trung gian để kiểm lại
145	- K = <...> · S = <...>
146	- Ô 1: S_1 = <...> · danh sách (n = <...>): 1. ... 2. ... · chọn vị trí <...> → <...>
147	- Ô 2: ...
148	
149	## Việc nhóm phải làm
150	Ghi thành một mục Sổ NKQĐ gồm bốn phần:
151	1. Phân tích tác động có số liệu trên phạm vi, tiến độ, chi phí và chất lượng; nhận định như "ảnh hưởng nhiều" không được chấp nhận.
152	2. Ba phương án khác nhau về bản chất, mỗi phương án nêu làm gì, tốn thêm bao nhiêu, được gì, mất gì.
153	3. Phương án chọn và người quyết định.
154	4. Cái phải đánh đổi khi chọn phương án đó, kể cả đường cơ sở bị thay đổi.
155	Như mọi mục Sổ NKQĐ, trường "Kết quả thực tế" điền ở gói sau.
156	
157	## Điều nhóm phải chứng minh
158	<chép nguyên văn từ danh mục>
159	
160	## Gói nộp
161	<Gói 3, hạn cuối tuần 6 | Gói 4, hạn cuối tuần 8 | Gói 5, hạn cuối tuần 10> · nộp kèm: tệp phiếu này, log phiên, mục Sổ NKQĐ.
162	
163	## Chỗ không đủ dữ liệu hoặc chờ giảng viên xác nhận
164	- <liệt kê, hoặc ghi "không có">
165	```
166	
167	Tên tệp: `phieu-su-co/dot<k>_N<xx>_<SC-xx>.md`. Ở chế độ hội thoại, in toàn bộ phiếu trong một khối để nhóm chép vào tệp.
168	
169	### Bước 6. Log phiên
170	
171	Cuối phiên, in khối "Tóm tắt phiên" gồm: thời điểm bắt đầu và kết thúc, đầu vào đã nhận, các tệp đã đọc, mã phiếu và đường đi ở bước 2, mọi giá trị trung gian ở bước 3, các yêu cầu đã từ chối, các chỗ "không đủ dữ liệu". Nhắc người chạy lưu **toàn bộ** phiên (bản ghi phiên của tác tử dòng lệnh, hoặc bản xuất cuộc hội thoại) cùng khối tóm tắt vào `log-tac-tu/phieu-dot<k>.md`, rồi nhắc lại bốn phần phải ghi vào Sổ NKQĐ và gói nộp.
172	
173	Chạy lại với cùng mã nhóm và mã đợt phải cho cùng loại phiếu, cùng tham số và cùng các chi tiết tính từ mã (đường đi ở bước 2, mọi giá trị và lựa chọn ở bước 3); lời văn của tình huống may đo có thể khác giữa các lần chạy. Giảng viên chỉ đối chiếu các trường này. Nhóm nộp phiếu kèm log của chính lần chạy sinh ra phiếu đó.
174	
175	### Bước 7. Tự kiểm trước khi trả kết quả
176	
177	- Mã phiếu thuộc đúng đợt (đợt 1: SC-02, 08, 10, 12, 13; đợt 2: SC-03, 05, 06, 07, 11, 15; đợt 3: SC-01, 04, 09, 14, 16).
178	- Tham số trong tình huống may đo trùng từng con số với danh mục.
179	- Tính lại S từ đầu một lần nữa; hai lần phải bằng nhau.
180	- Mọi số liệu có nguồn; không có họ tên thật, không có MSSV.
181	
182	---
183	
184	## Phụ lục A. Quy tắc đổi chi tiết (chỉ dùng khi không có bảng đổi)
185	
186	Đánh số năm nhóm trong cụm theo vị trí 1–5 và lấy loại đề tài (chữ cái sau `ĐT-`). Bắt đầu từ năm mã của ma trận cho cụm đó.
187	
188	1. **Đợt 2, cụm 1 và cụm 3, loại D.** Nếu cụm có nhóm loại D, chọn một nhóm loại D theo thứ tự ưu tiên vị trí 5, 1, 2, 3, 4. Vị trí 5 đổi SC-11 thành SC-15 (SC-11 không dùng trong cụm ở đợt 2). Nếu nhóm loại D được chọn không ở vị trí 5, nhóm đó đổi phiếu với vị trí 5: nhóm loại D nhận SC-15, vị trí 5 nhận phiếu vốn của nhóm loại D.
189	2. **Đợt 2, loại C nhận SC-07.** Nhóm đang giữ SC-07 mà thuộc loại C thì đổi phiếu với nhóm khác có vị trí lớn nhất (xét 5, 4, 3, 2, 1) không thuộc loại C và không phải nhóm loại D đã nhận SC-15 ở quy tắc 1. Nếu không còn nhóm nào, nhóm loại C nhận phiếu còn lại chưa dùng trong cụm ở đợt 2 (SC-11 hoặc SC-15).
190	3. **Đợt 3, ĐT-B4.** Nhóm làm ĐT-B4 mà giữ SC-04 thì đổi với nhóm đang giữ SC-14 (vị trí 4).
191	
192	Mỗi lần đổi là hoán đổi trong cùng cụm, cùng đợt, nên năm nhóm trong cụm vẫn có năm phiếu khác nhau.
193	
````

**Kết quả công cụ:**
```
.se358\01a_danh_muc_phieu.md
.se358\01_mo_phong_su_co.md
.se358\02_tu_kiem_goi.md
.se358\03_luyen_van_dap.md
.se358\04_gia_su.md
.se358\README.md
.se358\dau-vao\rang-buoc-DT-E3.md
.se358\dau-vao\ket-qua.md
.se358\dau-vao\so-uoc-luong.csv
```

**Gọi công cụ `Grep`:**
```
{
 "pattern": "^#",
 "path": "D:\\SE358\\se358-N02-phieu-dot1\\.se358\\01a_danh_muc_phieu.md",
 "output_mode": "content"
}
```

**Kết quả công cụ:**
```
1:# Danh mục 16 phiếu sự cố — dùng cho tác tử 1
5:## Phân đợt
13:## SC-01 · Cắt ngân sách · đợt 3
32:## SC-02 · Yêu cầu nhỏ giữa sprint · đợt 1
49:## SC-03 · Thành viên vắng mặt · đợt 2
68:## SC-04 · Nhà cung cấp tăng giá · đợt 3
86:## SC-05 · Sức ép cạnh tranh · đợt 2
103:## SC-06 · Lỗi kiến trúc · đợt 2
123:## SC-07 · Yêu cầu tuân thủ · đợt 2
141:## SC-08 · Người dùng bác bỏ · đợt 1
159:## SC-09 · Mất người chủ chốt · đợt 3
177:## SC-10 · Deadline dời lên · đợt 1
194:## SC-11 · Lỗ hổng bảo mật · đợt 2
212:## SC-12 · Đảo ngược ưu tiên · đợt 1
231:## SC-13 · Tác tử làm hỏng nhánh chính · đợt 1
249:## SC-14 · Hoá đơn token gấp bốn · đợt 3
267:## SC-15 · Phân loại theo Luật Trí tuệ nhân tạo · đợt 2
284:## SC-16 · Nhà cung cấp tác tử đổi điều khoản · đợt 3
303:## Bảng tra số liệu theo đề tài
```

**Gọi công cụ `Read`:**
```
{
 "file_path": "D:\\SE358\\se358-N02-phieu-dot1\\.se358\\01a_danh_muc_phieu.md",
 "offset": 1,
 "limit": 12
}
```

**Kết quả công cụ:**
```
1	# Danh mục 16 phiếu sự cố — dùng cho tác tử 1
2	
3	Tệp dữ liệu của tác tử Mô phỏng sự cố (`01_mo_phong_su_co.md`). Hai tệp `01_mo_phong_su_co.md` (ma trận vị trí, quy tắc đổi, mẫu phiếu đã sinh) và tệp này cùng nội dung với bản in "SE358 — Bộ phiếu sự cố" (`SE358_Phieu_Su_Co_2026.docx`). Tình huống khung và "Điều nhóm phải chứng minh" lấy nguyên văn từ Hướng dẫn Thực hành và Đồ án SE358, mục Phiếu sự cố. Tham số cố định không được làm nhẹ. Chỗ ghi [cần GV xác nhận] là chỗ giảng viên cần chốt; tác tử giữ nguyên câu chữ gốc ở chỗ đó và không tự đặt số.
4	
5	## Phân đợt
6	
7	| Đợt | Mã đợt công bố | Phiếu của đợt | Mục Sổ NKQĐ nộp cùng |
8	|---|---|---|---|
9	| 1 | Đầu tuần 5 | SC-02 · SC-08 · SC-10 · SC-12 · SC-13 | Gói 3 (cuối tuần 6) |
10	| 2 | Đầu tuần 7 | SC-03 · SC-05 · SC-06 · SC-07 · SC-11 · SC-15 | Gói 4 (cuối tuần 8) |
11	| 3 | Đầu tuần 9 | SC-01 · SC-04 · SC-09 · SC-14 · SC-16 | Gói 5 (cuối tuần 10) |
12	
```

**Gọi công cụ `Read`:**
```
{
 "file_path": "D:\\SE358\\se358-N02-phieu-dot1\\.se358\\01a_danh_muc_phieu.md",
 "offset": 141,
 "limit": 18
}
```

**Gọi công cụ `Read`:**
```
{
 "file_path": "D:\\SE358\\se358-N02-phieu-dot1\\.se358\\01a_danh_muc_phieu.md",
 "offset": 303
}
```

**Kết quả công cụ:**
```
303	## Bảng tra số liệu theo đề tài
304	
305	Đơn vị: triệu đồng. Dùng cho SC-01, SC-04, SC-14. Cột "20% trần" là mức tối đa của khoản bị cắt ở SC-01; khoản cắt thật tính trên ngân sách còn lại nên nhỏ hơn. Cột "Trần token 5%" bằng 5% trần ngân sách; cột "Gấp bốn" bằng bốn lần trần token.
306	
307	| Đề tài | Trần ngân sách | 20% trần (SC-01) | Trần token 5% (SC-14) | Gấp bốn (SC-14) | Khoản chi bên thứ ba (SC-04) |
308	|---|---|---|---|---|---|
309	| ĐT-A1 | 160 | 32 | 8 | 32 | Ba sàn thương mại điện tử (dịch vụ giả lập), mỗi sàn giới hạn 60 lệnh gọi mỗi phút. |
310	| ĐT-A2 | 190 | 38 | 9,5 | 38 | Dịch vụ tra cứu thẻ bảo hiểm y tế (giả lập), bên cung cấp không cam kết thời gian trả lời. |
311	| ĐT-A3 | 210 | 42 | 10,5 | 42 | Gói ký số 5.000 lượt một năm, vượt gói mua bổ sung đơn giá cao hơn 40%; thêm dịch vụ xác thực định danh. |
312	| ĐT-A4 | 150 | 30 | 7,5 | 30 | API bản đồ công khai có thật, bậc miễn phí 1.000 lệnh gọi mỗi ngày cho cả nhóm. |
313	| ĐT-B1 | 175 | 35 | 8,75 | 35 | Lưu trữ đám mây: 120 ca một ngày, 3 ảnh một ca, 8 MB một ảnh, giữ tối thiểu 5 năm. Trần vận hành 4 triệu một tháng. |
314	| ĐT-B2 | 140 | 28 | 7 | 28 | Token mô hình khi sản phẩm chạy thật, dưới 1.500 đồng một lượt hỏi, khoảng 4.000 lượt một tháng. Trần vận hành 6 triệu một tháng. |
315	| ĐT-B3 | 120 | 24 | 6 | 24 | Tin nhắn SMS khoảng 800 đồng một tin cho 4.200 trẻ. Trần vận hành 3 triệu một tháng. |
316	| ĐT-B4 | 165 | 33 | 8,25 | 33 | Lưu trữ và truyền dữ liệu video, khoảng 0,5 GB một giờ xem. Không nhận SC-04 vì trùng dữ kiện tuần 9. |
317	| ĐT-C1 | 260 | 52 | 13 | 52 | — |
318	| ĐT-C2 | 200 | 40 | 10 | 40 | — |
319	| ĐT-C3 | 180 | 36 | 9 | 36 | — |
320	| ĐT-C4 | 220 | 44 | 11 | 44 | — |
321	| ĐT-D1 | 200 | 40 | 10 | 40 | Chi phí gọi API mô hình, gói ràng buộc ghi là khoản chưa lường trước được. |
322	| ĐT-D2 | 170 | 34 | 8,5 | 34 | — |
323	| ĐT-D3 | 210 | 42 | 10,5 | 42 | — |
324	| ĐT-D4 | 190 | 38 | 9,5 | 38 | Chi phí gọi mô hình, dự kiến chiếm 25% ngân sách, tức 47,5 triệu đồng, và có thể vượt xa. |
325	| ĐT-E1 | 150 | 30 | 7,5 | 30 | — |
326	| ĐT-E2 | 230 | 46 | 11,5 | 46 | Đơn vị thanh toán là bên liên quan của đề tài; gói ràng buộc không nêu đơn giá. |
327	| ĐT-E3 | 110 | 22 | 5,5 | 22 | Đề tài buộc cân nhắc giữa tự làm và dùng dịch vụ có sẵn; gói ràng buộc không nêu đơn giá. |
328	| ĐT-E4 | 170 | 34 | 8,5 | 34 | — |
329	
330	Dấu "—": gói ràng buộc không nêu khoản chi bên thứ ba. Ngân sách là con số giả định để thực hành; nhóm không chi tiền thật.
331	
```

**Kết quả công cụ:**
```
141	## SC-08 · Người dùng bác bỏ · đợt 1
142	
143	**Tình huống khung (nguyên văn):** Buổi thử nghiệm với năm người dùng thật cho thấy tính năng chính mà nhóm đã dồn công sức nhiều nhất bị hiểu sai và gần như không ai dùng được.
144	
145	**Tham số cố định:**
146	- Buổi thử nghiệm với đúng **năm** người dùng thật.
147	- Tính năng bị bác bỏ là tính năng chính nhóm dồn công sức nhiều nhất.
148	- Kết quả ghi đúng như phiếu gốc: "bị hiểu sai và gần như không ai dùng được"; tác tử không tự đặt tỷ lệ [cần GV xác nhận].
149	
150	**Số liệu:**
151	- Không có số liệu tra bảng.
152	
153	**Chỗ cần may đo:**
154	- Tính năng: hạng mục (hoặc nhóm hạng mục cùng tính năng) có tổng giờ công đã ghi lớn nhất trong Sổ Ước lượng; nếu Sổ chưa có giờ thực tế, lấy hạng mục Sprint 1 có ước lượng khả năng nhất lớn nhất. Hoà thì chọn bằng băm, ô 1.
155	- Năm người dùng mô tả theo persona người dùng cuối trong gói ràng buộc. Chỗ hiểu sai mô tả dựa trên luồng giao diện có thật trong mã.
156	
157	**Điều nhóm phải chứng minh (nguyên văn):** Phân biệt được output và outcome; dám thay đổi hướng đi thay vì bảo vệ công sức đã bỏ ra.
158	
```

### Tác tử
Đọc đầu vào.

**Gọi công cụ `Read`:**
```
{
 "file_path": "D:\\SE358\\se358-N02-phieu-dot1\\.se358\\dau-vao\\so-uoc-luong.csv"
}
```

**Kết quả công cụ:**
```
1	hang_muc,tieu_de,milestone,cach_lam,phu_trach,uoc_thap,uoc_kha_nang,uoc_cao,dac_ta,tac_tu_phut,vong,token_dong,tham_dinh,lam_lai,viet_ma_tay,gio_cong,sai_so_pct,so_pr,lan_dau_khong_lam_lai,tao_luc,dong_luc
2	1,"HM0:  Hoàn thiện khung dự án, cấu hình môi trường và CI",Sprint 1,tác tử,N02-E,3,5,8,1.5,108,26,0,3,1.75,0,6.25,25,3,khong,2026-10-12T04:58:18Z,2026-10-21T06:53:23Z
3	2,HM1: FR01 - Đăng ký và đăng nhập,Sprint 1,tác tử,N02-A,3,5,8,0.5,120,8,0,0.5,1,0,2,-60,1,khong,2026-10-12T05:03:24Z,2026-10-23T14:00:42Z
4	3,HM2: FR01 - Phân quyền tình nguyện viên và điều phối viên,Sprint 1,tác tử,N02-A,4,6,10,2,24,8,0,0,0,0,2,-66.7,1,co,2026-10-12T05:03:53Z,2026-10-23T15:03:28Z
5	4,HM3: FR02 - Quản lý chiến dịch và hoạt động,Sprint 1,tác tử,N02-E,4,6,9,1.5,180,12,0,1.5,1,0,4,-33.3,1,khong,2026-10-12T05:04:20Z,2026-10-25T12:35:11Z
6	5,HM4: FR02 - Quản lý và công bố ca hoạt động,Sprint 1,tác tử,N02-E,4,6,10,1,125,16,0,1,1.5,0,3.5,-41.7,1,khong,2026-10-12T05:04:55Z,2026-10-25T12:35:16Z
7	6,HM5: FR03 - Tra cứu và lọc cơ hội tình nguyện,Sprint 1,tác tử,N02-D,3,5,7,1,135,12,0,0.5,1,0,2.5,-50,1,khong,2026-10-12T05:05:17Z,2026-10-24T09:51:56Z
8	7,HM6: FR04 - Đăng ký ca và xác nhận chỗ an toàn,Sprint 1,tác tử,N02-E,6,9,14,1,110,14,0,1,1,0,3,-66.7,1,khong,2026-10-12T05:05:42Z,2026-10-25T12:42:40Z
9	8,HM7: FR04 — Điều phối viên xem và xuất danh sách đăng ký,Sprint 2,tác tử,,3,4.5,7,0,0,0,0,0,0,0,0,,0,,2026-10-12T05:07:21Z,
10	9,"HM8: FR05 — Xem lịch, đổi và hủy ca",Sprint 2,tác tử,,5,7.5,12,0,0,0,0,0,0,0,0,,0,,2026-10-12T05:08:38Z,
11	10,"HM9: FR06 — Điểm danh, chốt và mở lại theo ca",Sprint 2,tác tử,,4,6,9,0,0,0,0,0,0,0,0,,0,,2026-10-12T05:09:26Z,
12	11,"HM10: FR07 - Tổng hợp, xuất và công bố số liệu chiến dịch",Sprint 2,tác tử,,4,6,10,0,0,0,0,0,0,0,0,,0,,2026-10-12T05:09:52Z,
13	12,HM11: Hồi quy tích hợp F01–F07 và các tình huống cạnh tranh,Sprint 3,tác tử,,5,8,12,0,0,0,0,0,0,0,0,,0,,2026-10-12T05:11:30Z,
14	13,HM12: Hoàn thiện README và nghiệm thu bàn giao,Sprint 3,tác tử,,3,4,6,0,0,0,0,0,0,0,0,,0,,2026-10-12T05:12:11Z,
15	21,HM: Điều chỉnh thứ tự tích hợp - đưa main về mốc Sprint 0 để nộp Gói 2 trước,Sprint 1,tác tử,N02-A,0.5,1,2,1,3,5,0,1,0,0,2,100,1,co,2026-10-31T11:05:26Z,2026-10-31T11:23:37Z
16	26,HM: Khôi phục kết quả Sprint 1 (HM1–HM6) vào main sau khi nộp Gói 2,,tay,,1,2,4,0.25,60,2,,2,1,0.5,3.75,87.5,1,khong,2026-11-07T03:58:43Z,2026-11-08T07:17:14Z
17	
```

**Gọi công cụ `Read`:**
```
{
 "file_path": "D:\\SE358\\se358-N02-phieu-dot1\\.se358\\dau-vao\\ket-qua.md"
}
```

**Kết quả công cụ:**
```
1	## Kiểm Gói 3 · N02: CÒN MỤC CHƯA ĐẠT
2	
3	Kết quả kiểm thủ tục, không phải điểm.
4	
5	| Kiểm tra | Kết quả | Ghi chú |
6	|---|---|---|
7	| Báo cáo của gói | Chưa đạt | `bao-cao/goi3-sprint1.md` còn 6 dòng giữ chỗ `<!-- điền: … -->`. |
8	| Sổ NKQĐ: mục xử lý phiếu sự cố | Chưa đạt | 2 mục, trong đó 0 mục xử lý phiếu (cần ≥ 1 tới gói này) |
9	| Phiếu sự cố đợt 1 | Chưa đạt | Không có `phieu-su-co/dot1_N02_SC-xx.md`. |
10	| Log phiên tạo phiếu đợt 1 | Chưa đạt | Không có `log-tac-tu/phieu-dot1.md`. |
11	| Không có email trong tệp | Chưa đạt | `src/fe/e2e/sprint1-b-hm2.spec.ts:86` có địa chỉ email<br>`src/fe/e2e/sprint1-b-hm2.spec.ts:200` có địa chỉ email<br>`src/fe/e2e/sprint1-b-hm2.spec.ts:232` có địa chỉ email<br>`src/fe/e2e/sprint1-b-hm2.spec.ts:280` có địa chỉ email<br>`src/fe/e2e/sprint1-b-hm2.spec.ts:291` có địa chỉ email<br>`src/fe/e2e/sprint1-b-hm2.spec.ts:310` có địa chỉ email<br>`src/fe/e2e/sprint1-b-hm2.spec.ts:320` có địa chỉ email<br>`src/fe/e2e/sprint1-b-hm2.spec.ts:349` có địa chỉ email<br>`src/fe/e2e/sprint1-b-hm2.spec.ts:403` có địa chỉ email<br>`src/fe/e2e/sprint1-b-hm2.spec.ts:413` có địa chỉ email<br>`src/fe/e2e/sprint1-b-hm2.spec.ts:430` có địa chỉ email<br>`src/fe/e2e/sprint1-b-hm2.spec.ts:436` có địa chỉ email<br>`src/fe/e2e/sprint1-b-hm2.spec.ts:442` có địa chỉ email<br>`src/fe/e2e/sprint1-b-hm2.spec.ts:450` có địa chỉ email<br>`src/fe/e2e/sprint1-b-hm2.spec.ts:501` có địa chỉ email<br>`src/fe/e2e/sprint1-b-hm2.spec.ts:538` có địa chỉ email<br>`src/fe/e2e/sprint1-b-hm2.spec.ts:548` có địa chỉ email<br>`src/fe/e2e/sprint1-b-hm2.spec.ts:554` có địa chỉ email<br>`src/fe/e2e/sprint1-b-hm2.spec.ts:562` có địa chỉ email<br>`src/fe/e2e/provider-bridge.spec.ts:10` có địa chỉ email<br>… và 73 chỗ khác |
12	| Không có MSSV trong tệp | Cảnh báo | `src/fe/src/services/permissions/fixtures.ts:91` có dãy 8 chữ số giống MSSV (20…)<br>`src/fe/src/services/permissions/fixtures.ts:96` có dãy 8 chữ số giống MSSV (20…)<br>`src/fe/src/services/permissions/fixtures.ts:101` có dãy 8 chữ số giống MSSV (20…)<br>`src/fe/src/features/campaigns/assets/manifest.json:9` có dãy 8 chữ số giống MSSV (20…)<br>`src/fe/src/features/campaigns/assets/manifest.json:79` có dãy 8 chữ số giống MSSV (21…)<br>`src/fe/src/features/campaigns/assets/manifest.json:139` có dãy 8 chữ số giống MSSV (29…)<br>Nếu là MSSV thì thay bằng mã bút danh; nếu là số khác thì bỏ qua. |
13	| Sổ Ước lượng sinh từ hạng mục và PR | Đạt | 15 hạng mục, 11 PR đã merge có `Đóng #`; tải tệp ở mục Artifacts |
14	| Hạng mục có milestone | Cảnh báo | Chưa gắn milestone: #26 |
15	
16	### Sáu con số
17	
18	#### Sáu con số — Sprint 1
19	
20	| Con số | Giá trị | Căn cứ |
21	|---|---|---|
22	| 1. Velocity | 8 hạng mục (43,0 giờ khả năng nhất) | 8/8 hạng mục của milestone đã đóng |
23	| 2. Cycle time trung bình | 10,5 ngày | n = 8; từ lúc tạo tới lúc đóng hạng mục |
24	| 3. Sai số ước lượng | −41% | thực tế 25,2 giờ / khả năng nhất 43,0 giờ; n = 8 |
25	| 4. Chấp nhận PR tác tử lần đầu | 3/10 (30%) | n = 10 PR tác tử |
26	| 5. Tỷ trọng thẩm định | 34% | 8,5 / 25,2 giờ công; n = 10 PR |
27	| 6. Chi phí token | 0 đ | n = 10 PR |
28	
29	Định nghĩa đã dùng:
30	
31	- Velocity: số hạng mục của milestone đã đóng (kèm tổng giờ khả năng nhất của các hạng mục đó).
32	- Cycle time: trung bình số ngày từ lúc tạo hạng mục tới lúc đóng hạng mục.
33	- Sai số ước lượng: (giờ công thực tế − giờ khả năng nhất) ÷ giờ khả năng nhất, cộng trên các hạng mục đã đóng có PR.
34	- Chấp nhận lần đầu: PR tác tử có Làm lại = 0 và không bị làm lại ở PR sau ÷ tổng PR tác tử.
35	- Tỷ trọng thẩm định: giờ Thẩm định ÷ tổng giờ công (Đặc tả + Thẩm định + Làm lại + Viết mã tay của PR làm tay).
36	- Chi phí token: tổng ô Token (đồng) của các PR thuộc milestone.
37	
38	
39	### Cảnh báo dữ liệu hạng mục và PR
40	
41	- Hạng mục #26 chưa gắn milestone.
42	
```

**Gọi công cụ `Read`:**
```
{
 "file_path": "D:\\SE358\\se358-N02-phieu-dot1\\.se358\\dau-vao\\rang-buoc-DT-E3.md"
}
```

**Kết quả công cụ:**
```
1	# Gói ràng buộc ĐT-E3 (nguyên văn)
2	
3	Nguồn: Huong_dan_ThucHanh_DoAn_SE358_2026.docx, Mục XI — 20 đề tài, hàng ĐT-E3 (chép từ bản trích xuất nội bộ, không thêm nội dung).
4	
5	| Mã | Đề tài | Gói ràng buộc |
6	| --- | --- | --- |
7	| ĐT-E3 | Cổng thông tin cho chiến dịch tình nguyện mùa hè | Ngân sách: 110 triệu đồng, thấp vì tổ chức phi lợi nhuận. Thời gian: phải chạy trước ngày phát động, còn 9 tuần.<br>Ràng buộc: ngân sách eo hẹp buộc nhóm phải chọn giải pháp rẻ và cân nhắc kỹ giữa tự làm và dùng dịch vụ có sẵn. Không có người vận hành chuyên trách sau khi bàn giao.<br>Persona: Điều phối viên chiến dịch (ít thời gian, không rành công nghệ), Tình nguyện viên đăng ký, Nhà tài trợ (muốn thấy số liệu).<br>Định nghĩa thành công: chiến dịch chạy được và người không rành công nghệ vẫn tự vận hành được sau khi nhóm rút. |
8	
```

**Gọi công cụ `Bash`:**
```
{
 "command": "date -Iseconds && git rev-parse HEAD && git fetch origin main -q 2>&1; git rev-parse origin/main main 2>&1; git status --short | head; python3 -c \"print(sum(map(ord,'N02-NVCGFT')))\"; ls; ls phieu-su-co log-tac-tu bao-cao 2>&1",
 "description": "Record start time, commit hashes, verify hash sum, list dirs"
}
```

**Kết quả công cụ (lỗi/từ chối):**
```
This Bash command contains multiple operations. The following part requires approval: date -Iseconds && git rev-parse HEAD && git fetch origin main -q 2>&1; git rev-parse origin/main main 2>&1; git status --short
```

**Gọi công cụ `Bash`:**
```
{
 "command": "date -Iseconds",
 "description": "Record session start time"
}
```

**Kết quả công cụ (lỗi/từ chối):**
```
This command requires approval
```

**Gọi công cụ `Bash`:**
```
{
 "command": "git rev-parse HEAD",
 "description": "Get current commit hash"
}
```

**Gọi công cụ `Bash`:**
```
{
 "command": "git rev-parse origin/main",
 "description": "Get origin main commit hash"
}
```

**Kết quả công cụ:**
```
4bbe25c42f9df5b47a8f94f0e0cd58f01c1a2b33
```

**Kết quả công cụ:**
```
4bbe25c42f9df5b47a8f94f0e0cd58f01c1a2b33
```

**Gọi công cụ `Bash`:**
```
{
 "command": "python3 -c \"print(sum(map(ord,'N02-NVCGFT')))\"",
 "description": "Verify hash key sum"
}
```

**Kết quả công cụ:**
```
677
```

**Gọi công cụ `Glob`:**
```
{
 "pattern": "{phieu-su-co,log-tac-tu,bao-cao}/*"
}
```

**Kết quả công cụ:**
```
bao-cao\goi2-ke-hoach.md
bao-cao\goi3-sprint1.md
bao-cao\goi4-sprint2.md
bao-cao\goi5-sprint3.md
bao-cao\goi6-tong-ket.md
bao-cao\review-cheo.md
log-tac-tu\PR-14.md
log-tac-tu\PR-15.md
log-tac-tu\PR-16.md
log-tac-tu\PR-17.md
log-tac-tu\PR-18.md
log-tac-tu\PR-19.md
log-tac-tu\PR-20.md
log-tac-tu\PR-22.md
log-tac-tu\PR-24.md
log-tac-tu\PR-25.md
log-tac-tu\PR-27.md
log-tac-tu\README.md
phieu-su-co\README.md
```

**Gọi công cụ `PowerShell`:**
```
{
 "command": "Get-Date -Format \"yyyy-MM-ddTHH:mm:sszzz\"",
 "description": "Record session start time"
}
```

**Gọi công cụ `Bash`:**
```
{
 "command": "git log --date=iso --pretty=format:'%h|%ad|%s' --stat -n 60",
 "description": "Read commit history without author names"
}
```

**Kết quả công cụ:**
```
2026-11-09T12:02:28+07:00
```

**Gọi công cụ `Bash`:**
```
{
 "command": "gh issue list --state all --limit 100 --json number,title,state,milestone,createdAt,closedAt,labels",
 "description": "List repository issues"
}
```

**Kết quả công cụ:**
```
<persisted-output>
Output too large (53.8KB). Full output saved to: C:\Users\[đã ẩn]\.claude\projects\D--SE358-se358-N02-phieu-dot1\e62992b4-73f4-4f9e-9265-6e3e185bc5de\tool-results\b5qns3f5i.txt

Preview (first 2KB):
4bbe25c|2026-11-08 13:32:29 +0700|Merge pull request #27 from uit-se358-2026-hk1/khoi-phuc/sprint1-pr
3916eb0|2026-11-08 13:22:54 +0700|docs(pr-27): dien gio, so vong, viet ma tay
 log-tac-tu/PR-27.md | 5 +++--
 1 file changed, 3 insertions(+), 2 deletions(-)

f7861ff|2026-11-08 13:20:17 +0700|docs(pr-27): cap nhat ket qua test BE lan 2 va link issue 28
 log-tac-tu/PR-27.md | 11 ++++++-----
 1 file changed, 6 insertions(+), 5 deletions(-)

c546049|2026-11-08 13:20:01 +0700|docs(nkqd): them QD-02 giu loi phan quyen HM3/HM4 khi khoi phuc
 nhat-ky-quyet-dinh.md | 26 ++++++++++++++++++++++++++
 1 file changed, 26 insertions(+)

e199cd3|2026-11-07 15:00:53 +0700|docs(pr-27): ghi ket qua kiem thu va van de da biet
 log-tac-tu/PR-27.md | 20 ++++++++++++++++++--
 1 file changed, 18 insertions(+), 2 deletions(-)

4518e2a|2026-11-07 11:06:50 +0700|docs(log): them ban ghi phien tac tu cho PR 27
 log-tac-tu/PR-27.md | 39 +++++++++++++++++++++++++++++++++++++++
 1 file changed, 39 insertions(+)

2b1a337|2026-11-05 13:07:44 +0700|chore(khoi-phuc): lay ban goi 2 cho README va du lieu seed
 README.md                                          |   3 -
 database/README.md                                 | 104 ++++--------------
 database/mock_data.sql                             | 122 ++++++++++-----------
 .../resources/db/migration/V2__seed_mock_data.sql  |  84 +++++++++++++-
 4 files changed, 161 insertions(+), 152 deletions(-)

204b29c|2026-11-05 12:56:20 +0700|Reapply "Merge pull request #20 from uit-se358-2026-hk1/be/hm6"
 log-tac-tu/PR-20.md                                |  88 ++++
 .../summercampaign/config/SecurityConfig.java      |   5 +
 .../controller/ParticipationController.java        |  75 +++-
 .../controller/PublicCampaignController.java       |  31 +-
 .../exception/GlobalExceptionHandler.java          |   1 +
 .../repository/ParticipationRepository.java        | 122 +++++-
 .../summercampaign/security/AccessService.java     |  10 +
...
</persisted-output>
```

**Gọi công cụ `Bash`:**
```
{
 "command": "gh pr list --state all --limit 100 --json number,title,state,mergedAt,headRefName",
 "description": "List repository pull requests"
}
```

**Kết quả công cụ:**
```
[{"closedAt":null,"createdAt":"2026-11-08T06:19:48Z","labels":[],"milestone":null,"number":28,"state":"OPEN","title":"Sửa phân quyền khu điều phối HM3/HM4 (không kiểm tra đăng nhập, ghi bằng anon key)"},{"closedAt":"2026-11-08T07:17:14Z","createdAt":"2026-11-07T03:58:43Z","labels":[{"id":"LA_kwDOVAZUJc8AAAAC7n3HRA","name":"hang-muc","description":"Hạng mục backlog","color":"1D76DB"}],"milestone":null,"number":26,"state":"CLOSED","title":"HM: Khôi phục kết quả Sprint 1 (HM1–HM6) vào main sau khi nộp Gói 2"},{"closedAt":"2026-10-31T11:23:37Z","createdAt":"2026-10-31T11:05:26Z","labels":[{"id":"LA_kwDOVAZUJc8AAAAC7n3HRA","name":"hang-muc","description":"Hạng mục backlog","color":"1D76DB"}],"milestone":{"number":1,"title":"Sprint 1","description":"","dueOn":"2026-11-15T00:00:00Z"},"number":21,"state":"CLOSED","title":"HM: Điều chỉnh thứ tự tích hợp - đưa main về mốc Sprint 0 để nộp Gói 2 trước"},{"closedAt":null,"createdAt":"2026-10-12T05:12:11Z","labels":[{"id":"LA_kwDOVAZUJc8AAAAC7n3HRA","name":"hang-muc","description":"Hạng mục backlog","color":"1D76DB"}],"milestone":{"number":3,"title":"Sprint 3","description":"","dueOn":"2026-12-13T00:00:00Z"},"number":13,"state":"OPEN","title":"HM12: Hoàn thiện README và nghiệm thu bàn giao"},{"closedAt":null,"createdAt":"2026-10-12T05:11:30Z","labels":[{"id":"LA_kwDOVAZUJc8AAAAC7n3HRA","name":"hang-muc","description":"Hạng mục backlog","color":"1D76DB"}],"milestone":{"number":3,"title":"Sprint 3","description":"","dueOn":"2026-12-13T00:00:00Z"},"number":12,"state":"OPEN","title":"HM11: Hồi quy tích hợp F01–F07 và các tình huống cạnh tranh"},{"closedAt":null,"createdAt":"2026-10-12T05:09:52Z","labels":[{"id":"LA_kwDOVAZUJc8AAAAC7n3HRA","name":"hang-muc","description":"Hạng mục backlog","color":"1D76DB"}],"milestone":{"number":2,"title":"Sprint 2","description":"","dueOn":"2026-11-29T00:00:00Z"},"number":11,"state":"OPEN","title":"HM10: FR07 - Tổng hợp, xuất và công bố số liệu chiến dịch"},{"closedAt":null,"createdAt":"2026-10-12T05:09:26Z","labels":[{"id":"LA_kwDOVAZUJc8AAAAC7n3HRA","name":"hang-muc","description":"Hạng mục backlog","color":"1D76DB"}],"milestone":{"number":2,"title":"Sprint 2","description":"","dueOn":"2026-11-29T00:00:00Z"},"number":10,"state":"OPEN","title":"HM9: FR06 — Điểm danh, chốt và mở lại theo ca"},{"closedAt":null,"createdAt":"2026-10-12T05:08:38Z","labels":[{"id":"LA_kwDOVAZUJc8AAAAC7n3HRA","name":"hang-muc","description":"Hạng mục backlog","color":"1D76DB"}],"milestone":{"number":2,"title":"Sprint 2","description":"","dueOn":"2026-11-29T00:00:00Z"},"number":9,"state":"OPEN","title":"HM8: FR05 — Xem lịch, đổi và hủy ca"},{"closedAt":null,"createdAt":"2026-10-12T05:07:21Z","labels":[{"id":"LA_kwDOVAZUJc8AAAAC7n3HRA","name":"hang-muc","description":"Hạng mục backlog","color":"1D76DB"}],"milestone":{"number":2,"title":"Sprint 2","description":"","dueOn":"2026-11-29T00:00:00Z"},"number":8,"state":"OPEN","title":"HM7: FR04 — Điều phối viên xem và xuất danh sách đăng ký"},{"closedAt":"2026-10-25T12:42:40Z","createdAt":"2026-10-12T05:05:42Z","labels":[{"id":"LA_kwDOVAZUJc8AAAAC7n3HRA","name":"hang-muc","description":"Hạng mục backlog","color":"1D76DB"}],"milestone":{"number":1,"title":"Sprint 1","description":"","dueOn":"2026-11-15T00:00:00Z"},"number":7,"state":"CLOSED","title":"HM6: FR04 - Đăng ký ca và xác nhận chỗ an toàn"},{"closedAt":"2026-10-24T09:51:56Z","createdAt":"2026-10-12T05:05:17Z","labels":[{"id":"LA_kwDOVAZUJc8AAAAC7n3HRA","name":"hang-muc","description":"Hạng mục backlog","color":"1D76DB"}],"milestone":{"number":1,"title":"Sprint 1","description":"","dueOn":"2026-11-15T00:00:00Z"},"number":6,"state":"CLOSED","title":"HM5: FR03 - Tra cứu và lọc cơ hội tình nguyện"},{"closedAt":"2026-10-25T12:35:16Z","createdAt":"2026-10-12T05:04:55Z","labels":[{"id":"LA_kwDOVAZUJc8AAAAC7n3HRA","name":"hang-muc","description":"Hạng mục backlog","color":"1D76DB"}],"milestone":{"number":1,"title":"Sprint 1","description":"","dueOn":"2026-11-15T00:00:00Z"},"number":5,"state":"CLOSED","title":"HM4: FR02 - Quản lý và công bố ca hoạt động"},{"closedAt":"2026-10-25T12:35:11Z","createdAt":"2026-10-12T05:04:20Z","labels":[{"id":"LA_kwDOVAZUJc8AAAAC7n3HRA","name":"hang-muc","description":"Hạng mục backlog","color":"1D76DB"}],"milestone":{"number":1,"title":"Sprint 1","description":"","dueOn":"2026-11-15T00:00:00Z"},"number":4,"state":"CLOSED","title":"HM3: FR02 - Quản lý chiến dịch và hoạt động"},{"closedAt":"2026-10-23T15:03:28Z","createdAt":"2026-10-12T05:03:53Z","labels":[{"id":"LA_kwDOVAZUJc8AAAAC7n3HRA","name":"hang-muc","description":"Hạng mục backlog","color":"1D76DB"}],"milestone":{"number":1,"title":"Sprint 1","description":"","dueOn":"2026-11-15T00:00:00Z"},"number":3,"state":"CLOSED","title":"HM2: FR01 - Phân quyền tình nguyện viên và điều phối viên"},{"closedAt":"2026-10-23T14:00:42Z","createdAt":"2026-10-12T05:03:24Z","labels":[{"id":"LA_kwDOVAZUJc8AAAAC7n3HRA","name":"hang-muc","description":"Hạng mục backlog","color":"1D76DB"}],"milestone":{"number":1,"title":"Sprint 1","description":"","dueOn":"2026-11-15T00:00:00Z"},"number":2,"state":"CLOSED","title":"HM1: FR01 - Đăng ký và đăng nhập"},{"closedAt":"2026-10-21T06:53:23Z","createdAt":"2026-10-12T04:58:18Z","labels":[{"id":"LA_kwDOVAZUJc8AAAAC7n3HRA","name":"hang-muc","description":"Hạng mục backlog","color":"1D76DB"}],"milestone":{"number":1,"title":"Sprint 1","description":"","dueOn":"2026-11-15T00:00:00Z"},"number":1,"state":"CLOSED","title":"HM0:  Hoàn thiện khung dự án, cấu hình môi trường và CI"}]
```

**Kết quả công cụ:**
```
[{"headRefName":"khoi-phuc/sprint1-pr","mergedAt":"2026-11-08T06:32:30Z","number":27,"state":"MERGED","title":"Khôi phục kết quả Sprint 1 (HM1–HM6) vào main sau Gói 2"},{"headRefName":"cap-nhat-tai-lieu","mergedAt":"2026-11-01T11:15:56Z","number":25,"state":"MERGED","title":"docs(goi2): hoàn thiện kế hoạch Gói 2 và QĐ-01"},{"headRefName":"origin/docs/README","mergedAt":"2026-11-01T11:05:48Z","number":24,"state":"MERGED","title":"Origin/docs/readme"},{"headRefName":"docs/goi2-ke-hoach","mergedAt":null,"number":23,"state":"CLOSED","title":"docs(goi2): Kế hoạch dự án, README sản phẩm và QĐ-01 cho Gói 2"},{"headRefName":"revert/sprint1-for-goi2","mergedAt":"2026-10-31T11:22:45Z","number":22,"state":"MERGED","title":"Revert/sprint1 for goi2"},{"headRefName":"be/hm6","mergedAt":"2026-10-25T12:42:20Z","number":20,"state":"MERGED","title":"Be/hm6"},{"headRefName":"be/hm4","mergedAt":"2026-10-24T14:19:37Z","number":19,"state":"MERGED","title":"Be/hm4"},{"headRefName":"be/hm5","mergedAt":"2026-10-23T18:18:53Z","number":18,"state":"MERGED","title":"Be/hm5"},{"headRefName":"be/hm3","mergedAt":"2026-10-24T07:05:16Z","number":17,"state":"MERGED","title":"Be/hm3"},{"headRefName":"be/hm2","mergedAt":"2026-10-23T15:02:57Z","number":16,"state":"MERGED","title":"feat(hm2): integrate permission UI and Spring Boot authorization"},{"headRefName":"be/hm1","mergedAt":"2026-10-23T13:48:45Z","number":15,"state":"MERGED","title":"feat(hm1): integrate frontend and Spring Boot with Supabase Auth"},{"headRefName":"set-up","mergedAt":"2026-10-19T14:50:28Z","number":14,"state":"MERGED","title":"Set up"}]
```

**Gọi công cụ `Bash`:**
```
{
 "command": "gh issue view 4 --json body,title -q '.title + \"\\n\" + .body'",
 "description": "Read issue 4 body"
}
```

**Gọi công cụ `Bash`:**
```
{
 "command": "gh issue view 5 --json body,title -q '.title + \"\\n\" + .body'",
 "description": "Read issue 5 body"
}
```

**Kết quả công cụ:**
```
HM3: FR02 - Quản lý chiến dịch và hoạt động
### Câu chuyện người dùng

Là điều phối chính hoặc điều phối viên được giao quyền phù hợp, tôi muốn tạo chiến dịch và chuẩn bị, chỉnh sửa nội dung chiến dịch/hoạt động trong phạm vi được phép, để có nội dung đầy đủ trước khi công bố.

### Tiêu chí chấp nhận

**AC01**
- Cho trước Người thao tác có quyền tạo chiến dịch theo ma trận đã chốt.
- Khi tạo chiến dịch với dữ liệu hợp lệ.
- Thì chiến dịch mới được lưu ở DRAFT; điều phối viên thiếu quyền tạo bị từ chối..

**AC02**
- Cho trước Một chiến dịch DRAFT và người có quyền quản lý chiến dịch đó.
- Khi tạo hoặc sửa hoạt động hợp lệ.
- Thì nội dung được lưu đúng chiến dịch; không thể dùng ID hoạt động của chiến dịch khác để sửa trái quyền..

**AC03**
- Cho trước Dữ liệu thiếu trường bắt buộc, chỉ chứa khoảng trắng hoặc khoảng thời gian không hợp lệ.
- Khi gửi biểu mẫu hoặc gọi API.
- Thì API từ chối, chỉ rõ trường lỗi và không lưu thay đổi không hợp lệ..

**AC04**
- Cho trước Chiến dịch còn DRAFT.
- Khi khách truy cập danh sách hoặc URL/API chi tiết trực tiếp.
- Thì không nhận được nội dung nháp hoặc dữ liệu nội bộ..

**AC05**
- Cho trước Chiến dịch đã PUBLISHED hoặc CLOSED.
- Khi sửa trường được phép theo quy tắc trạng thái.
- Thì thay đổi không tự đưa chiến dịch về DRAFT; trường không được phép sửa bị từ chối..

**AC06**
- Cho trước Hai người sửa cùng phiên bản dữ liệu.
- Khi lần sửa thứ hai gửi version cũ.
- Thì yêu cầu bị từ chối do xung đột; thay đổi đã lưu không bị ghi đè âm thầm..

### Ước lượng thấp (giờ công)

4

### Ước lượng khả năng nhất (giờ công)

6

### Ước lượng cao (giờ công)

9

### Cách làm

tác tử

### Người phụ trách (mã, ví dụ N07-B)

N02-E
```

**Gọi công cụ `Read`:**
```
{
 "file_path": "D:\\SE358\\se358-N02-phieu-dot1\\nhat-ky-quyet-dinh.md"
}
```

**Gọi công cụ `Read`:**
```
{
 "file_path": "D:\\SE358\\se358-N02-phieu-dot1\\phieu-su-co\\README.md"
}
```

**Kết quả công cụ:**
```
HM4: FR02 - Quản lý và công bố ca hoạt động
### Câu chuyện người dùng

Là điều phối viên có quyền trên chiến dịch, tôi muốn cấu hình ca, công bố hoặc đóng nhận đăng ký và hủy ca có lý do khi cần, để tình nguyện viên nhận được lịch và trạng thái đăng ký đúng thực tế.

### Tiêu chí chấp nhận

**AC01**
- Cho trước Người dùng có quyền cấu hình ca.
- Khi nhập thời gian, sức chứa và hạn hợp lệ theo Word.
- Thì ca được lưu đúng hoạt động; sức chứa phải nguyên dương và thời gian/hạn không mâu thuẫn..

**AC02**
- Cho trước Chiến dịch DRAFT có đủ nội dung và ít nhất một ca hợp lệ.
- Khi người có quyền công bố.
- Thì chiến dịch chuyển PUBLISHED và nội dung được phép xuất hiện ở API công khai..

**AC03**
- Cho trước Chiến dịch chưa đủ điều kiện công bố.
- Khi gửi lệnh công bố.
- Thì API từ chối, nêu phần còn thiếu và chiến dịch vẫn DRAFT..

**AC04**
- Cho trước Ca có đăng ký hiệu lực hoặc từng có đăng ký.
- Khi yêu cầu giảm sức chứa dưới số hiệu lực hoặc đổi giờ/địa điểm trái quy tắc.
- Thì API từ chối, dữ liệu cũ được giữ..

**AC05**
- Cho trước Chiến dịch PUBLISHED.
- Khi người có quyền đóng nhận đăng ký.
- Thì chiến dịch chuyển CLOSED, chặn đăng ký mới và đổi vào; vẫn xem nội dung công bố, hủy đúng hạn, điểm danh và báo cáo theo quy tắc..

**AC06**
- Cho trước Ca SCHEDULED chưa bắt đầu và người có quyền cung cấp lý do.
- Khi hủy ca.
- Thì ca chuyển CANCELLED và các đăng ký CONFIRMED liên quan được hủy trong cùng transaction; lịch sử bản ghi khác không bị viết lại..

**AC07**
- Cho trước Lỗi kỹ thuật giữa các bước hủy hoặc có yêu cầu đăng ký cạnh tranh.
- Khi giao dịch hoàn tất hoặc rollback.
- Thì không còn kết quả nửa chừng hay đăng ký CONFIRMED ở ca đã hủy; retry theo hợp đồng không gây hiệu ứng lặp..

### Ước lượng thấp (giờ công)

4

### Ước lượng khả năng nhất (giờ công)

6

### Ước lượng cao (giờ công)

10

### Cách làm

tác tử

### Người phụ trách (mã, ví dụ N07-B)

N02-E
```

**Kết quả công cụ:**
```
1	# Sổ Nhật ký Quyết định
2	
3	Ghi mỗi quyết định quản trị đáng kể ngay khi ra quyết định: chọn cách tiếp cận, chọn công nghệ, cắt phạm vi, phân bổ lại người, xử lý phiếu sự cố, trả lời phát hiện review chéo. Tối thiểu 6 mục cả học kỳ, trong đó ba mục xử lý ba phiếu sự cố.
4	
5	Mỗi mục bắt đầu bằng một tiêu đề cấp hai dạng `## QĐ-<số> · …`; tiêu đề mục xử lý phiếu sự cố ghi mã phiếu (`SC-xx`). Mục mới thêm vào cuối tệp. Trường "Kết quả thực tế" điền ở gói kế tiếp. Sau quyết định, cập nhật các đường cơ sở bị ảnh hưởng (backlog, lịch biểu, ngân sách) và ghi lại trong mục.
6	
7	Chép một trong hai khuôn dưới đây, bỏ ký hiệu chú thích bao quanh.
8	
9	<!-- Khuôn mục quyết định thường
10	
11	## QĐ-01 · <tên ngắn của quyết định>
12	
13	- Ngày: 
14	- Người quyết: 
15	
16	### Bối cảnh
17	
18	### Phương án đã cân nhắc
19	
20	### Quyết định
21	
22	### Kết quả thực tế (điền sau)
23	
24	-->
25	
26	<!-- Khuôn mục xử lý phiếu sự cố
27	
28	## QĐ-02 · Xử lý SC-xx (đợt k)
29	
30	- Ngày: 
31	- Phiếu: phieu-su-co/dot<k>_N<xx>_SC-xx.md
32	- Người quyết: 
33	
34	### Phân tích tác động có số liệu
35	
36	Tác động trên phạm vi, tiến độ, chi phí và chất lượng, có số liệu.
37	
38	### Ba phương án
39	
40	Ba phương án khác nhau về bản chất; mỗi phương án nêu làm gì, tốn thêm bao nhiêu, được gì, mất gì.
41	
42	### Phương án chọn và người quyết
43	
44	### Cái phải đánh đổi
45	
46	Kể cả đường cơ sở bị thay đổi.
47	
48	### Kết quả thực tế (điền sau)
49	
50	-->
51	
52	## QĐ-01 · Đưa main về mốc Sprint 0 để nộp Gói 2 trước, tích hợp lại Sprint 1 sau
53	
54	- Ngày: 31/10/2026 (lập kế hoạch 29/10/2026; mở Issue #21 và merge PR #22 ngày 31/10/2026)
55	- Người quyết: N02-A theo yêu cầu của giảng viên do N02-E truyền đạt
56	
57	### Bối cảnh
58	
59	Nhóm làm trước và merge HM1–HM6 (PR #15–#20, 23–25/10/2026) khi Gói 2 chưa nộp. Theo yêu cầu giảng viên do N02-E truyền đạt, `main` tại thẻ `goi-2` chỉ được chứa nền Sprint 0; phần Sprint 1 tích hợp sau khi nộp Gói 2. Mốc Sprint 0 được chọn là `61fe17b` (merge PR #14), đã được giảng viên xác nhận vào thứ Ba, ngày 27/10/2026.
60	
61	### Phương án đã cân nhắc
62	
63	| Phương án | Làm gì | Được | Mất |
64	|---|---|---|---|
65	| A. Revert qua PR | Lưu nhánh `archive/sprint1-before-goi2`, revert sáu merge commit trên nhánh riêng, PR có review | Giữ lịch sử; đúng quy tắc nhánh bảo vệ và review | Phải tích hợp lại sáu hạng mục trong Sprint 1; log PR-15 đến PR-20 rời khỏi cây tệp hiện hành |
66	| B. Reset và force-push `main` về `61fe17b` | Ghi đè lịch sử nhánh chính | Cây tệp sạch nhất | Bị bảo vệ nhánh chặn; mất dấu vết PR #15–#20 |
67	| C. Giữ nguyên `main` | Nộp Gói 2 kèm mã Sprint 1 | Không tốn công | Trái yêu cầu giảng viên; kế hoạch Sprint 1 không còn là kế hoạch trước khi làm |
68	
69	### Quyết định
70	
71	Chọn A. Issue #21 (ước lượng 0,5 / 1 / 2 giờ), PR #22: điều khiển N02-A, review N02-B. Không reset, không force-push, không đổi schema hay dữ liệu trên Supabase.
72	
73	### Kết quả thực tế (điền sau)
74	
75	PR #22 merge ngày 31/10/2026. Theo `log-tac-tu/PR-22.md`: diff so với `main` trước revert gồm 266 tệp, 774 dòng thêm, 33.048 dòng xoá; cây tệp `main` trùng `61fe17b`. Đường cơ sở bị ảnh hưởng: Issue #2–#7 đã đóng trước khi Sprint 1 bắt đầu, trong khi mã của chúng đã bị gỡ khỏi `main`; Chủ sản phẩm quyết định mở lại hay giữ và ghi lý do. Giờ công tích hợp lại ở Sprint 1 ghi trong các PR mới, không chép lại số liệu của PR #15–#20.
76	
77	
78	## QĐ-02 · Giữ nguyên lỗi phân quyền HM3/HM4 khi khôi phục Sprint 1, sửa ở PR riêng
79	
80	- Ngày: 08/11/2026
81	- Người quyết: N02-A, sau khi N02-E (người review PR #27) nêu lỗi và đồng ý tách ngày 07/11/2026
82	
83	### Bối cảnh
84	
85	Khi review PR #27 (khôi phục HM1–HM6 vào `main`, Issue #26), N02-E phát hiện khu điều phối HM3/HM4 không kiểm tra đăng nhập: `Hm3Route.tsx` gán cứng quyền admin và `canCreate: true`, `hm3/supabase-service.ts` hardcode URL, anon key và `ADMIN_ID`, service HM3/HM4 ghi trực tiếp bằng anon key. Lỗi có sẵn từ code đã merge ở PR #15–#20; code FE và BE của PR #27 giống hệt bản lưu `4c82ace`. Test BE khi bật `test.supabaseSchema` còn 1 ca báo trả 200 thay vì 403 (`Hm1IntegrationTest.otherModulesAreNotExposedByHm1EvenWithSignedToken`).
86	
87	### Phương án đã cân nhắc
88	
89	| Phương án | Làm gì | Được | Mất |
90	|---|---|---|---|
91	| A. Khôi phục nguyên trạng, sửa ở PR riêng | Merge PR #27 như bản lưu, ghi nhận lỗi, sửa phân quyền ở PR khác (Issue #28) | `main` khớp bản lưu, dễ kiểm chứng PR #27 chỉ áp lại code cũ; phần sửa có review và log riêng | `main` mang lỗi phân quyền từ lúc merge #27 đến lúc merge PR sửa |
92	| B. Sửa phân quyền ngay trong PR #27 | Thêm code sửa vào PR khôi phục | Không có khoảng thời gian `main` mang lỗi | PR lẫn "áp lại" với "viết mới", khó review; lệch bản lưu; kéo dài thời gian khôi phục |
93	| C. Giữ nguyên và coi là cố ý cho demo | Chỉ ghi chú trong PR và sổ | Không tốn công | Dữ liệu thật mở cho người chưa đăng nhập; trái `V6` và `verify_supabase.sql`; không có lý do chấp nhận được |
94	
95	### Quyết định
96	
97	Chọn A. Issue #28 theo dõi việc sửa phân quyền (chặn route theo phiên đăng nhập, bỏ `ADMIN_ID` và khóa cứng, sửa test BE trên). Không sửa code trong PR #27, không đổi schema hay dữ liệu trên Supabase.
98	
99	### Kết quả thực tế (điền sau)
100	
101	Điền khi PR sửa phân quyền (Issue #28) được merge: ngày merge, số PR, kết quả test.
102	
```

**Kết quả công cụ:**
```
1	# Phiếu sự cố
2	
3	Đầu tuần 5, 7, 9, giảng viên công bố mã đợt. Trong tuần có mã đợt, nhóm chạy tác tử mô phỏng sự cố (`.se358/01_mo_phong_su_co.md`, kèm `.se358/01a_danh_muc_phieu.md`) với mã nhóm và mã đợt. Tác tử 1 bắt buộc ở cả ba đợt.
4	
5	- Phiếu đã sinh lưu tại `phieu-su-co/dot<k>_N<xx>_SC-xx.md`, ví dụ `phieu-su-co/dot1_N07_SC-02.md`.
6	- Log phiên lưu tại `log-tac-tu/phieu-dot<k>.md`.
7	- Không sửa phiếu đã sinh.
8	- Phần xử lý ghi thành một mục Sổ NKQĐ (`nhat-ky-quyet-dinh.md`) theo khuôn mục xử lý phiếu sự cố, gồm bốn phần: phân tích tác động có số liệu · ba phương án · phương án chọn, người quyết · cái phải đánh đổi.
9	- Phiếu, log và mục Sổ NKQĐ nộp cùng gói kế tiếp: đợt 1 với Gói 3, đợt 2 với Gói 4, đợt 3 với Gói 5.
10	
```

**Gọi công cụ `Read`:**
```
{
 "file_path": "D:\\SE358\\se358-N02-phieu-dot1\\log-tac-tu\\README.md"
}
```

**Kết quả công cụ:**
````
1	# Log tác tử
2	
3	Thư mục chứa hai loại log.
4	
5	**Log PR tác tử.** Mỗi PR có dòng `Tác tử:` khác `không` phải thêm tệp `log-tac-tu/PR-<số PR>.md` ngay trong PR đó. Kiểm tra PR tự động báo chưa đạt nếu thiếu tệp. Số PR biết được sau khi mở PR; mở PR trước, rồi đẩy thêm commit chứa log. PR tài liệu (ví dụ PR đưa phiếu sự cố và `phieu-dot<k>.md` vào kho) ghi `Tác tử: <công cụ>` thì log phiên tạo phiếu trong PR đó được chấp nhận, không cần thêm `PR-<số>.md`.
6	
7	**Log phiên tạo phiếu sự cố.** Mỗi đợt một tệp `log-tac-tu/phieu-dot<k>.md` (k = 1, 2, 3), lưu toàn bộ phiên chạy tác tử mô phỏng sự cố cùng khối "Tóm tắt phiên". Nộp cùng gói kế tiếp: đợt 1 với Gói 3, đợt 2 với Gói 4, đợt 3 với Gói 5.
8	
9	## Khuôn log PR tác tử
10	
11	Chép khuôn dưới đây vào `log-tac-tu/PR-<số>.md` và điền đủ sáu mục. Có thể dán thêm bản ghi phiên của công cụ tác tử ở cuối tệp.
12	
13	```markdown
14	# Log PR #<số> · Hạng mục #<số>
15	
16	- Người điều khiển: N07-B
17	- Thời điểm: <bắt đầu> → <kết thúc>
18	- Công cụ tác tử: 
19	- Số vòng: 
20	
21	## Yêu cầu ban đầu
22	
23	<câu lệnh hoặc đặc tả giao cho tác tử, chép nguyên văn>
24	
25	## Kết quả chạy kiểm thử cuối
26	
27	<lệnh kiểm thử và kết quả: số ca đạt, số ca lỗi>
28	
29	## Tóm tắt diff
30	
31	<các tệp thay đổi, số dòng thêm và xoá, thay đổi chính>
32	```
33	
34	Log ghi bằng mã thành viên. Không dán khoá, mật khẩu, họ tên, MSSV hay email vào log.
35	
````

**Gọi công cụ `Read`:**
```
{
 "file_path": "D:\\SE358\\se358-N02-phieu-dot1\\bao-cao\\goi2-ke-hoach.md"
}
```

**Kết quả công cụ:**
```
1	# Kế hoạch dự án
2	
3	N02 · ĐT-E3 Cổng thông tin cho chiến dịch tình nguyện mùa hè · N02-A Vận hành và chi phí, Quản trị dự án Sprint 1 (Gói 3); N02-B Chủ sản phẩm, Quản trị dự án Sprint 2 (Gói 4); N02-C Vận hành và chi phí, Quản trị dự án Sprint 3 (Gói 5); N02-D Phụ trách chất lượng; N02-E Phụ trách chất lượng và Quản trị dự án Gói 2 (Sprint 0).
4	
5	## 1. Điều lệ dự án
6	
7	### 1.1. Mục tiêu
8	
9	Trong 9 tuần trước ngày phát động, đưa vào hoạt động một cổng thông tin để điều phối viên công bố chiến dịch và ca, tình nguyện viên tự đăng ký đúng chỗ, nhà tài trợ xem số liệu đã công bố; sau khi nhóm rút, người không rành công nghệ vẫn tự vận hành các tác vụ thường ngày.
10	
11	### 1.2. Phạm vi sơ bộ
12	
13	Bảy tính năng người dùng thấy được (trong khoảng 5–8 của môn học), chia 6 module:
14	
15	| Mã | Module | Tính năng |
16	|---|---|---|
17	| F01 | M1 Tài khoản | Đăng ký, đăng nhập, xác minh email; phân quyền điều phối chính, điều phối viên, tình nguyện viên |
18	| F02 | M2 Chiến dịch | Tạo/sửa chiến dịch, hoạt động, ca; trạng thái nháp → công bố → đóng; hủy ca có lý do |
19	| F03 | M2 Cổng công khai | Tra cứu chiến dịch/ca, lọc theo ngày và tình trạng còn chỗ, không cần đăng nhập |
20	| F04 | M3 Đăng ký | Đăng ký ca giới hạn sức chứa, chống tranh chỗ đồng thời và trùng lịch; điều phối xem/xuất danh sách |
21	| F05 | M4 Lịch cá nhân | Xem lịch, đổi ca trong cùng chiến dịch, hủy trước hạn |
22	| F06 | M5 Điểm danh | Ghi có mặt/vắng, sửa có lý do, chốt và mở lại theo ca |
23	| F07 | M6 Báo cáo | Chỉ số chiến dịch, snapshot, xuất XLSX, công bố cho nhà tài trợ |
24	
25	Phần có độ phức tạp thật là F04: nhiều người tranh chỗ cuối cùng, một người đăng ký hai ca trùng giờ, gửi lặp khi mất mạng. Sản phẩm chuyển giao kèm cẩm nang hoặc video cho người không chuyên IT.
26	
27	Ngoài phạm vi: quyên góp/thanh toán trực tuyến, chứng nhận điện tử, danh sách chờ, điểm danh QR, SMS/email hàng loạt, ứng dụng di động, tuyển chọn nhiều vòng.
28	
29	### 1.3. Mốc chính
30	
31	| Mốc | Thời gian | Kết quả | Hạng mục |
32	|---|---|---|---|
33	| Sprint 0 | Tuần 3–4 | Khung FE/BE/DB chạy được, README đã có người ngoài thử, backlog và kế hoạch Sprint 1 | #1 |
34	| Sprint 1 | Tuần 5–6 | F01–F04 lõi: tài khoản, chiến dịch/ca, tra cứu, đăng ký giữ chỗ an toàn | #2–#7 |
35	| Sprint 2 | Tuần 7–8 | Xuất danh sách đăng ký, F05–F07 | #8–#11 |
36	| Sprint 3 | Tuần 9–10 | Hồi quy F01–F07, xử lý review chéo và phiếu sự cố | #12 |
37	| Hoàn thiện | Tuần 11–12 | README bàn giao, cẩm nang, backlog còn lại | #13 |
38	| Bàn giao | Đầu tuần 13 | Gói 6 | — |
39	
40	Ngày phát động thực tế của chiến dịch chưa được xác nhận; khi có, nhóm ánh xạ lại đường găng và ghi vào Sổ NKQĐ.
41	
42	### 1.4. Trần ngân sách và trần token
43	
44	- **Trần ngân sách đề tài:** 110.000.000 đ. Chi phí phát triển tính theo AC = giờ công × 150.000 đ + token/API thật + hạ tầng thật.
45	- **Trần công cụ AI và token phát triển:** 5% × 110.000.000 đ = **5.500.000 đ** cho cả dự án. Chi phí thực ghi ở dòng "Token (đồng)" của từng PR và tổng hợp từ Sổ Ước lượng; công cụ bậc miễn phí ghi 0 đ. Công cụ đang dùng: Claude Code qua gói Claude Pro (trả phí), Antigravity.
46	  - **Claude Pro:** để lập kế hoạch, tạm ước tính năng lực 10 yêu cầu Claude Code trong một cửa sổ 5 giờ; đây là giả định dự trù của nhóm, chưa đo trên tài khoản và không phải hạn mức được nhà cung cấp bảo đảm. Theo [tài liệu chính thức của Claude](https://support.claude.com/en/articles/11145838-use-claude-code-with-your-pro-max-or-ultra-plan), Pro có hạn mức theo cửa sổ 5 giờ và theo tuần, dùng chung giữa Claude và Claude Code. Không quy đổi thành hạn mức cố định mỗi ngày; điều chỉnh kế hoạch theo mức sử dụng thực tế trong Settings → Usage. Khi hết hạn mức, chờ đặt lại hoặc chuyển sang công việc thủ công.
47	  - **Antigravity:** miễn phí
48	- **Chi phí vận hành sau bàn giao** (tách khỏi trần token): mục tiêu dưới 1.000.000 đ/tháng. Phương án cơ sở Render Starter (7 USD) + Supabase Pro (25 USD) = 32 USD/tháng, khoảng 832.000 đ với tỷ giá giả định 26.000 đ/USD (giá tra ngày 19/10/2026), chưa gồm tên miền và phí phát sinh. Chỉ thuê sau khi đạt kiểm thử; chưa phát sinh chi phí hạ tầng.
49	
50	### 1.5. Tiêu chí thành công đã làm rõ
51	
52	Định nghĩa thành công của đề bài là "chiến dịch chạy được và người không rành công nghệ vẫn tự vận hành được sau khi nhóm rút". Nhóm đo bằng:
53	
54	| # | Tiêu chí | Cách đo | Ngưỡng |
55	|---|---|---|---|
56	| S1 | Chiến dịch chạy được | Luồng công bố → tra cứu → đăng ký → điểm danh → báo cáo chạy trên bản phát hành bằng dữ liệu tổng hợp | Đủ F01–F07; tối thiểu 4 tính năng có hành vi thật ở Gói 6 |
57	| S2 | Không sai chỗ | Ca T01 (hai người tranh chỗ cuối) và T02 (một người đăng ký hai ca trùng giờ) | 0 trường hợp vượt sức chứa hoặc trùng lịch |
58	| S3 | Người không chuyên tự vận hành | Người tiếp nhận làm theo cẩm nang: sửa nội dung chiến dịch, xuất danh sách | Mỗi tác vụ dưới 3 phút, không sửa mã, không cần quyền quản trị nền tảng |
59	| S4 | Chi phí duy trì thấp | Tổng hóa đơn tháng của phương án được chọn | Dưới 1.000.000 đ/tháng |
60	
61	## 2. Các bên liên quan
62	
63	| Bên liên quan | Quyền lực | Quan tâm | Điều họ cần | Cách làm việc |
64	|---|---|---|---|---|
65	| Giảng viên | Cao | Cao | Quy trình đúng, bằng chứng thật | Nộp đúng thẻ, hỏi tại TH1/TH2 |
66	| Chủ sản phẩm (N02-B) | Cao | Cao | Ưu tiên backlog, nghiệm thu theo tiêu chí | Chốt cam kết đầu sprint, nghiệm thu từng hạng mục |
67	| Điều phối viên chiến dịch (persona) | Cao | Cao | Ít thời gian, không rành công nghệ: tạo ca, xem/xuất danh sách nhanh | Thử giao diện từ Sprint 1, thử cẩm nang ở Sprint 3 |
68	| Tình nguyện viên (persona) | Thấp | Cao | Tìm ca, đăng ký chắc chắn có chỗ, đổi/hủy dễ | Kiểm thử luồng đăng ký và F05 |
69	| Nhà tài trợ (persona) | Trung bình | Thấp | Xem số liệu tác động đã công bố, không cần tài khoản | Thông báo khi có báo cáo F07 |
70	| Người tiếp nhận vận hành | Trung bình | Cao | Tự làm tác vụ thường ngày, biết đầu mối khi sự cố | Diễn tập bàn giao tuần 11–12 |
71	| Nhóm review chéo (nhóm liền sau trong cụm) | Thấp | Trung bình | Đọc được mã và tài liệu | Cấp quyền đọc, trả lời từng phát hiện ở Gói 5 |
72	
73	**Ma trận quyền lực – quan tâm**
74	
75	| | Quan tâm thấp | Quan tâm cao |
76	|---|---|---|
77	| **Quyền lực cao** | Giữ hài lòng: — | Quản lý chặt: Giảng viên, Chủ sản phẩm, Điều phối viên |
78	| **Quyền lực thấp–trung bình** | Theo dõi: Nhà tài trợ, Nhóm review chéo | Thông báo đầy đủ: Tình nguyện viên, Người tiếp nhận vận hành |
79	
80	## 3. Cách tiếp cận
81	
82	**Quy trình:** Scrum, ba sprint hai tuần. Chọn cách thích ứng vì một số quy tắc nghiệp vụ (hạn đổi/hủy, ma trận quyền, định nghĩa chỉ số) chưa chốt và còn ba đợt phiếu sự cố có thể đổi phạm vi; làm F04 sớm ở Sprint 1 để lộ rủi ro lõi trước.
83	
84	**Giải pháp kỹ thuật:** cân nhắc ba phương án theo ba ràng buộc của E3 (tiền ít, phải chạy trước ngày phát động, không có người vận hành chuyên trách).
85	
86	| Phương án | Được | Mất | Kết luận |
87	|---|---|---|---|
88	| A. CMS/biểu mẫu có sẵn (WordPress + plugin, Google Forms + Sheets) | Rẻ, nhanh, giao diện quản trị sẵn | Không bảo đảm chống vượt chỗ/trùng lịch khi đăng ký đồng thời; quyền theo chiến dịch và điểm danh phải vá bằng plugin | Loại: không đáp ứng F04 |
89	| B. Supabase thuần, frontend gọi thẳng DB/RPC với RLS | Ít mã, chi phí thấp | Quy tắc khóa, chống gửi lặp nằm trong hàm SQL/RLS, khó kiểm thử tự động; RLS sai là lộ dữ liệu cá nhân | Loại |
90	| C. Mua dịch vụ quản lý cho DB/Auth, tự xây API nghiệp vụ | Không tự xây mật khẩu/phiên; nghiệp vụ F04 nằm trong transaction kiểm thử được | Thêm chi phí hosting Java (khoảng 7 USD/tháng) và một thành phần phải bàn giao | **Chọn** |
91	
92	Phương án C: React + TypeScript + Vite (giao diện) → Java 21 + Spring Boot REST API (quyền, trạng thái, transaction, Idempotency-Key) → PostgreSQL trên Supabase, Supabase Auth cho đăng nhập; Flyway quản lý schema. Căn cứ: dịch vụ quản lý giảm việc vận hành cho người tiếp nhận; khóa và constraint của PostgreSQL trong một transaction bảo vệ chỗ kể cả khi chạy nhiều tiến trình; kiểm thử được bằng JUnit/Testcontainers. Rủi ro còn lại là ai giữ tài khoản và thanh toán sau bàn giao, được theo dõi trong sổ rủi ro Gói 4.
93	
94	## 4. Định nghĩa Hoàn thành
95	
96	Một hạng mục chỉ được đóng khi đạt đủ:
97	
98	| # | Điều kiện | Cách kiểm |
99	|---|---|---|
100	| D1 | Đạt mọi tiêu chí Cho trước – Khi – Thì của hạng mục | Chủ sản phẩm chạy thử từng tiêu chí trước khi đóng Issue |
101	| D2 | Giao diện gọi API Java và PostgreSQL thật trên môi trường thử, dữ liệu tổng hợp; mock không thay tích hợp | Người review chạy theo README |
102	| D3 | Backend kiểm đầu vào, quyền và trạng thái; lỗi trả mã rõ ràng | Có ca kiểm thử cho truy cập trái quyền và đầu vào sai |
103	| D4 | Thay đổi schema qua migration Flyway; có constraint tương ứng | Migration chạy được trên DB rỗng |
104	| D5 | Lệnh ghi nhạy cảm (đăng ký, đổi ca, điểm danh) dùng Idempotency-Key; luồng tranh chỗ kiểm bằng nhiều kết nối PostgreSQL đồng thời | Ca T01–T03 đạt |
105	| D6 | Không còn lỗi đã biết làm vượt chỗ, mất đăng ký, sửa dữ liệu đã chốt trái quy tắc hoặc lộ dữ liệu cá nhân | Không có Issue lỗi mức nghiêm trọng đang mở cho hạng mục |
106	| D7 | Làm trên nhánh riêng; PR theo mẫu có ba thông tin, `Đóng #`, số liệu thực tế và log tác tử; `kiem-pr` đạt | Kiểm tra tự động trên PR |
107	| D8 | Thành viên khác người điều khiển đọc diff, chạy thử và duyệt; con người merge | Lịch sử duyệt trên PR |
108	| D9 | README và một lệnh kiểm thử in số ca đạt/hỏng được cập nhật | Người review chạy lệnh |
109	
110	## 5. Kế hoạch Sprint 1
111	
112	**Mục tiêu (tuần 5–6):** điều phối viên tạo và công bố ca, tình nguyện viên tra cứu và đăng ký được ca có giới hạn chỗ an toàn, chạy thật qua API Java và PostgreSQL.
113	
114	| Thứ tự | Hạng mục | Ước lượng thấp/khả năng nhất/cao (giờ) | Phụ trách | Review |
115	|---|---|---|---|---|
116	| 1 | #2 HM1 Đăng ký và đăng nhập (F01) | 3 / 5 / 8 | N02-A | N02-B |
117	| 2 | #3 HM2 Phân quyền tình nguyện viên và điều phối viên (F01) | 4 / 6 / 10 | N02-A | N02-B |
118	| 3 | #4 HM3 Quản lý chiến dịch và hoạt động (F02) | 4 / 6 / 9 | N02-E | N02-D |
119	| 4 | #5 HM4 Quản lý và công bố ca hoạt động (F02) | 4 / 6 / 10 | N02-E | N02-D |
120	| 5 | #6 HM5 Tra cứu và lọc cơ hội tình nguyện (F03) | 3 / 5 / 7 | N02-D | N02-E |
121	| 6 | #7 HM6 Đăng ký ca và xác nhận chỗ an toàn (F04) | 6 / 9 / 14 | N02-E | N02-A |
122	| | **Tổng** | **24 / 37 / 58** | | |
123	
124	Thứ tự ưu tiên theo phụ thuộc: F01 (danh tính, quyền) → F02 (chiến dịch, ca) → F03 → F04. F04 là rủi ro lớn nhất nên thử tranh chỗ ngay từ tuần 5 trên dữ liệu tổng hợp, không chờ xong giao diện F03. Xuất danh sách đăng ký (#8) để Sprint 2.
125	
126	- **Tuần 5:** #2, #3 và #4 xong trước giữa tuần để mở đường cho #5; chạy phiếu sự cố đợt 1 ngay khi có mã đợt.
127	- **Tuần 6:** #6, #7; kiểm T01–T04, T08, T10–T11, T13; bản chạy được cuối sprint, nghiệm thu, retro.
128	
129	Một phần mã HM1–HM6 đã được làm trước (PR #15–#20) rồi được gỡ khỏi `main` ở PR #22 để nộp Gói 2 trước; mã còn ở nhánh `archive/sprint1-before-goi2`. Trong Sprint 1, mỗi hạng mục được tích hợp lại qua PR mới, review và nghiệm thu theo Mục 4.
130	
131	Quản trị dự án luân phiên: Sprint 1 (Gói 3) N02-A; Sprint 2 (Gói 4) N02-B; Sprint 3 (Gói 5) N02-C. N02-E phụ trách Quản trị dự án Gói 2 (Sprint 0).
132	
133	## 6. Bằng chứng Sprint 0
134	
135	- **Khung chạy được:** PR #14 (Set up, đóng #1) dựng monorepo `src/fe` (React + TypeScript + Vite + Tailwind CSS), `src/be` (Java 21, Spring Boot 3.3, Flyway) và `docker-compose.yml` (PostgreSQL 16 + backend); PR #24 hoàn thiện `README.md`, dữ liệu mẫu và tài liệu Gói 2. Cây tệp trên `main` hiện trùng mốc Sprint 0 `61fe17b` (log [`log-tac-tu/PR-22.md`](../log-tac-tu/PR-22.md), [`log-tac-tu/PR-24.md`](../log-tac-tu/PR-24.md)).
136	- **Lệnh chạy theo README:** `docker compose up -d --build` (PostgreSQL cổng `5436`, Backend API cổng `8080`), `curl http://localhost:8080/api/v1/public/campaigns`, `npm --prefix src/fe ci`, `npm --prefix src/fe run lint`, `npm run fe:build` và `npm run dev` (giao diện tại `http://localhost:5173`).
137	- **Kết quả kiểm trong nhóm và chạy thử README (`N02-D`, ngày 01/11/2026):** bắt đầu từ commit `2279acc` (bản `README.md` đầu tiên của nhóm ghép trên nền `main` `69e2bf7`) với volume rỗng (`docker compose down -v`):
138	
139	| Lần chạy | `docker compose up -d --build` | `GET http://localhost:8080/api/v1/public/campaigns` | Frontend `npm ci` + `lint` + `fe:build` + `dev` |
140	|---|---|---|---|
141	| 1. Bản đầu `2279acc` (trên nền `main` `69e2bf7`) | **Không đạt**: container `summer-campaign-backend` rơi vào vòng lặp `Restarting (1)`, Postgres báo lỗi khi nạp `mock_data.sql` | **Không gọi được**: Backend dừng ngay sau khi khởi chạy Flyway V2 | **Đạt**: `lint` và `fe:build` đạt (`exit 0`), `http://localhost:5173` lên HTTP 200 |
142	| 2. Bản sau khi sửa lỗi (PR #24) | **Đạt**: `summer-campaign-postgres` `Up (healthy)` ở cổng `5436`, Flyway chạy xong V1 & V2, `summer-campaign-backend` `Up` ở cổng `8080` | **Đạt (HTTP 200)**: trả về JSON 2 chiến dịch đã công bố (`TSMT-2026`, `MHX-2026`) | **Đạt**: `lint` và `fe:build` đạt (`exit 0`), `http://localhost:5173` hiển thị trang khung `"Cổng thông tin tình nguyện"` |
143	
144	  - **Các vướng mắc phát hiện khi chạy thử bản đầu (`2279acc`):**
145	    1. *Chưa bật Docker Engine:* chạy `docker compose` khi Docker Desktop chưa khởi động xong báo lỗi `open //./pipe/dockerDesktopLinuxEngine: The system cannot find the file specified`.
146	    2. *Lỗi cú pháp UUID trong dữ liệu mẫu:* `src/be/src/main/resources/db/migration/V2__seed_mock_data.sql` và `database/mock_data.sql` dùng mã UUID bắt đầu bằng `s0000000-...` (bảng `shifts`) và `r0000000-...` (bảng `registrations`, `attendances`). Do `s` và `r` không thuộc hệ thập lục phân (`0-9`, `a-f`), PostgreSQL và Flyway V2 ném ngoại lệ `PSQLException: ERROR: invalid input syntax for type uuid: "s0000000-0000-0000-0000-000000000001"`, làm container `summer-campaign-backend` khởi động lại liên tục.
147	    3. *Hành vi đường dẫn gốc Backend và trang khung Frontend:* mở trực tiếp `http://localhost:8080/` trên trình duyệt trả về `HTTP 500` (`No static resource .`) vì Backend chỉ phục vụ `/api/v1/...`; giao diện tại `http://localhost:5173` ở mốc Sprint 0 là trang khung tĩnh (`Cổng thông tin tình nguyện` với hai nút `Xem chiến dịch` và `Đăng nhập`), chưa nối luồng gọi `/api/`.
148	    4. *Rà soát tự động `kiem_goi.py` và tài liệu CSDL:* `V2__seed_mock_data.sql`, `database/mock_data.sql` và `.env.example` chứa email mẫu đuôi `@uit.edu.vn`/cấu hình thừa bị `scripts/kiem_goi.py` chặn; `database/README.md` chứa liên kết tệp cục bộ hỏng (`file:///c:/Users/...`) và tên bảng cũ.
149	  - **Cách xử lý trong PR #24:**
150	    1. Chuẩn hóa tiền tố UUID `s0000000` → `f0000000` và `r0000000` → `e0000000`, đồng thời đổi toàn bộ email mẫu sang `@example.com` trong cả `V2__seed_mock_data.sql` và `database/mock_data.sql`; rút gọn `.env.example` chỉ giữ biến dùng thật.
151	    2. Cập nhật `README.md` bổ sung lưu ý bật Docker Desktop, giải thích rõ hành vi `HTTP 500` tại `/` so với `GET /api/v1/public/campaigns`, bổ sung bảng các endpoint API hiện có ở khung Sprint 0 và lệnh `docker compose down -v && docker compose up -d --build` khi cần tạo lại volume.
152	    3. Cập nhật `database/README.md` khớp đúng 10 bảng của `database/schema.sql` và xoá các liên kết cục bộ hỏng.
153	  - **Chạy thử khung bằng tác tử (chưa phải người ngoài nhóm, ngày 01/11/2026):** máy Windows có Docker Desktop, Java 21, Node.js 24.4.1, bắt đầu từ volume rỗng. Cổng 8080 của máy này bị IIS chiếm nên backend được ánh xạ tạm sang cổng 18080 bằng tệp override ngoài kho. Với bản sửa UUID: `docker compose up -d --build` xong sau 71 giây, Flyway lên phiên bản 2, `GET /api/v1/public/campaigns` trả HTTP 200 với 2 chiến dịch (DB có 3 chiến dịch, 3 ca, 5 hồ sơ; API công khai chỉ trả chiến dịch đã công bố); `npm --prefix src/fe ci`, `npm --prefix src/fe run build` đạt; `GET http://localhost:5173/` trả HTTP 200. Nhật ký lệnh không được lưu vào kho.
154	  - **Kiểm thử giao diện trên trình duyệt (ngày 01/11/2026, Vite dev server cổng 5173):** dùng Playwright 1.64.1 điều khiển Microsoft Edge 156 (headless), ở hai cỡ màn hình 1280×800 và 375×812. Cả hai cỡ đều đạt 6/6 kiểm tra: trang tải HTTP 200, tiêu đề "Cổng thông tin tình nguyện" hiển thị, hai nút "Xem chiến dịch" và "Đăng nhập" hiển thị, không cuộn ngang, không có lỗi console hay lỗi mạng. Kịch bản, nhật ký và ảnh chụp không được lưu vào kho.
155	- **Kiểm thử tự động:** tại mốc Sprint 0 kiểm tra bằng `npm --prefix src/fe run lint` (0 lỗi) và `npm run fe:build` (thành công); từ Sprint 1 mỗi hạng mục bổ sung ca kiểm thử JUnit/Testcontainers chạy bằng `mvn -f src/be/pom.xml test` theo D9.
156	- **Người ngoài nhóm thử README:** `N01-A` chạy thử độc lập theo `README.md` ngày `01/11/2026` trên máy sạch. Ở lần chạy đầu trên bản `README.md` chưa chỉnh (`2279acc`), người thử gặp đúng hai vướng mắc là lỗi kết nối pipe khi Docker Desktop chưa khởi chạy xong và container `summer-campaign-backend` khởi động lại liên tục do lỗi UUID `s000.../r000...` trong dữ liệu seed cùng thắc mắc khi mở `http://localhost:8080/` báo `HTTP 500`. Sau khi nhóm cập nhật bản sửa ở PR #24 và hướng dẫn chạy lại từ volume rỗng (`docker compose down -v && docker compose up -d --build`), người thử hoàn tất toàn bộ quy trình trong khoảng 6 phút: `summer-campaign-postgres` (`healthy`, cổng `5436`) và `summer-campaign-backend` (`running`, cổng `8080`) lên xanh, `curl http://localhost:8080/api/v1/public/campaigns` trả về `HTTP 200` với 2 chiến dịch công khai, và `npm --prefix src/fe ci && npm run dev` mở được giao diện cổng thông tin tại `http://localhost:5173`.
157	
158	## Phụ lục. Đặc tả dịch vụ giả lập
159	
160	Không áp dụng: ĐT-E3 thuộc loại E, không có dịch vụ giả lập bên thứ ba.
161	
```

**Gọi công cụ `Read`:**
```
{
 "file_path": "D:\\SE358\\se358-N02-phieu-dot1\\bao-cao\\goi3-sprint1.md"
}
```

**Kết quả công cụ:**
```
1	# Báo cáo Sprint 1
2	
3	<!-- điền: mã nhóm, đề tài, mã thành viên kèm vai trong sprint, mã nhóm đang review -->
4	
5	<!-- Trang chính dài một trang, bốn mục cố định. Xoá mọi dòng giữ chỗ "điền" sau khi viết xong mục. -->
6	
7	## 1. Cam kết và thực tế
8	
9	<!-- điền: hạng mục đã cam kết đầu sprint, số hạng mục hoàn thành, việc chưa xong và lý do -->
10	
11	## 2. Sáu con số
12	
13	<!-- điền: chép sáu con số từ kết quả kiểm gói (tab Actions → kiem-goi → Summary), đặt cạnh sprint trước, kèm một câu nhận xét xu hướng -->
14	
15	| Con số | Sprint này | Sprint trước |
16	|---|---|---|
17	| Velocity | | |
18	| Cycle time trung bình | | |
19	| Sai số ước lượng | | |
20	| Tỷ lệ chấp nhận PR tác tử lần đầu | | |
21	| Tỷ trọng thẩm định | | |
22	| Chi phí token | | |
23	
24	## 3. Quyết định và sự cố
25	
26	<!-- điền: quyết định lớn nhất của sprint và phiếu sự cố đã xử lý, mỗi việc một dòng, trỏ tới mục Sổ NKQĐ (QĐ-xx); việc cần hỗ trợ, nếu có -->
27	
28	## 4. Retro ba dòng
29	
30	<!-- điền: điều làm tốt; điều chưa tốt; điều sẽ đổi ở sprint sau, có người phụ trách -->
31	
32	## Phần bổ sung: Lịch biểu và đường găng
33	
34	<!-- điền: nửa trang; sơ đồ mạng hoặc Gantt cho phần việc còn lại, đường găng, các mốc và ngày bàn giao; hình đặt trong bao-cao/hinh/ -->
35	
```

**Gọi công cụ `Grep`:**
```
{
 "pattern": "hm3|hm4|Hm3|Hm4",
 "path": "D:\\SE358\\se358-N02-phieu-dot1\\src\\fe\\src",
 "-i": true
}
```

**Kết quả công cụ:**
```
Found 36 files
src\fe\src\routes\route-contract.ts
src\fe\src\routes\AppRoutes.tsx
src\fe\src\features\campaign-management\hm4\use-dirty-guard.ts
src\fe\src\features\campaign-management\hm4\use-command.ts
src\fe\src\features\campaign-management\hm4\shifts\ShiftListPage.tsx
src\fe\src\features\campaign-management\hm4\supabase-service.ts
src\fe\src\features\campaign-management\hm4\shifts\ShiftFormPage.tsx
src\fe\src\features\campaign-management\hm4\navigation-guard.ts
src\fe\src\features\campaign-management\hm4\lifecycle\LifecyclePage.tsx
src\fe\src\features\campaign-management\hm4\demo\service.ts
src\fe\src\features\campaign-management\hm4\demo\service.test.ts
src\fe\src\features\campaign-management\hm4\demo\fixtures.ts
src\fe\src\features\campaign-management\hm4\contracts.ts
src\fe\src\features\campaign-management\hm4\demo\Hm4DemoScope.tsx
src\fe\src\features\campaign-management\hm4\Hm4Route.tsx
src\fe\src\features\campaign-management\hm4\Hm4UI.tsx
src\fe\src\features\campaign-management\hm4\Hm4Page.tsx
src\fe\src\features\campaign-management\hm3\use-dirty-guard.ts
src\fe\src\features\campaign-management\hm3\use-command.ts
src\fe\src\features\campaign-management\hm3\presentation.ts
src\fe\src\features\campaign-management\hm3\supabase-service.ts
src\fe\src\features\campaign-management\hm3\http-service.test.ts
src\fe\src\features\campaign-management\hm3\http-service.ts
src\fe\src\features\campaign-management\hm3\navigation-guard.ts
src\fe\src\features\campaign-management\hm3\fixtures.ts
src\fe\src\features\campaign-management\hm3\demo\Hm3Preview.tsx
src\fe\src\features\campaign-management\hm3\demo-service.ts
src\fe\src\features\campaign-management\hm3\demo\Hm3DemoScope.tsx
src\fe\src\features\campaign-management\hm3\demo-service.test.ts
src\fe\src\features\campaign-management\hm3\contracts.ts
src\fe\src\features\campaign-management\hm3\Hm3UI.tsx
src\fe\src\features\campaign-management\hm3\Hm3Page.tsx
src\fe\src\features\campaign-management\hm3\Hm3Route.tsx
src\fe\src\features\campaign-management\hm3\CampaignListPage.tsx
src\fe\src\features\campaign-management\hm3\CampaignPage.tsx
src\fe\src\features\campaign-management\hm3\ActivitiesPage.tsx
```

**Gọi công cụ `Read`:**
```
{
 "file_path": "D:\\SE358\\se358-N02-phieu-dot1\\src\\fe\\src\\routes\\AppRoutes.tsx"
}
```

**Kết quả công cụ:**
```
1	import { lazy, Suspense, useState } from "react";
2	import {
3	  Link,
4	  Navigate,
5	  Route,
6	  Routes,
7	  useLocation,
8	  useNavigate,
9	} from "react-router-dom";
10	import SiteLayout from "@/components/layout/SiteLayout";
11	import AuthLayout from "@/components/layout/AuthLayout";
12	import { paths, shiftRegistrationPath } from "./paths";
13	import { routeContracts } from "./route-contract";
14	import { RoutePlaceholder } from "./RoutePlaceholder";
15	import "@/features/campaign-management/hm3/navigation-guard";
16	import type { Hm3DemoComposition } from "@/features/campaign-management/hm3/demo/Hm3DemoScope";
17	import { useSessionHeader } from "@/features/auth/use-session-header";
18	import { PermissionGate } from "@/features/permissions/PermissionGate";
19	import { usePermissionHeader } from "@/features/permissions/use-permission-header";
20	import LoginPage from "@/features/auth/LoginPage";
21	import RegisterPage from "@/features/auth/RegisterPage";
22	import VerifyEmailPage from "@/features/auth/VerifyEmailPage";
23	import AuthCallbackPage from "@/features/auth/AuthCallbackPage";
24	import {
25	  ForgotPasswordPage,
26	  ResetPasswordPage,
27	} from "@/features/auth/RecoveryPages";
28	import type { PublicDemoComposition } from "@/features/campaigns/demo/PublicDemoScope";
29	import { createHttpCatalogService } from "@/features/campaigns/services/http-catalog-service";
30	
31	const PublicRoute = lazy(() => import("@/features/campaigns/PublicRoute"));
32	const RegistrationPage = lazy(
33	  () => import("@/features/registrations/RegistrationPage"),
34	);
35	const useMock = import.meta.env.VITE_USE_MOCK === "true";
36	const PublicDemoScope =
37	  useMock && import.meta.env.DEV
38	    ? lazy(() => import("@/features/campaigns/demo/PublicDemoScope"))
39	    : null;
40	
41	const Hm3DemoScope =
42	  import.meta.env.DEV && import.meta.env.VITE_USE_MOCK !== "false"
43	    ? lazy(() => import("@/features/campaign-management/hm3/demo/Hm3DemoScope"))
44	    : null;
45	
46	const FoundationPage = import.meta.env.DEV
47	  ? lazy(() => import("@/dev/FoundationPage"))
48	  : null;
49	
50	const PermissionsPage = lazy(
51	  () => import("@/features/permissions/PermissionsPage"),
52	);
53	const Hm3Route = lazy(
54	  () => import("@/features/campaign-management/hm3/Hm3Route"),
55	);
56	const Hm4Route = lazy(
57	  () => import("@/features/campaign-management/hm4/Hm4Route"),
58	);
59	
60	export function AppRoutes() {
61	  const { pathname } = useLocation();
62	  const [demoStarted, setDemoStarted] = useState(false);
63	  const enteringHm3Demo =
64	    pathname === paths.coordinator ||
65	    pathname === paths.coordinatorCampaigns ||
66	    pathname.startsWith(paths.coordinatorCampaigns + "/");
67	  if (Hm3DemoScope && enteringHm3Demo && !demoStarted) setDemoStarted(true);
68	
69	  const renderTree = (publicDemo?: PublicDemoComposition) => {
70	    if (Hm3DemoScope && (demoStarted || enteringHm3Demo)) {
71	      return (
72	        <Suspense
73	          fallback={
74	            <p role="status" className="site-container py-10">
75	              Đang tải bản xem HM3…
76	            </p>
77	          }
78	        >
79	          <Hm3DemoScope>
80	            {(hm3Demo) => (
81	              <RouteTree publicDemo={publicDemo} hm3Demo={hm3Demo} />
82	            )}
83	          </Hm3DemoScope>
84	        </Suspense>
85	      );
86	    }
87	    return <RouteTree publicDemo={publicDemo} />;
88	  };
89	
90	  if (PublicDemoScope) {
91	    return (
92	      <Suspense
93	        fallback={
94	          <p role="status" className="site-container py-10">
95	            Đang tải tra cứu công khai…
96	          </p>
97	        }
98	      >
99	        <PublicDemoScope>
100	          {(publicDemo) => renderTree(publicDemo)}
101	        </PublicDemoScope>
102	      </Suspense>
103	    );
104	  }
105	  return renderTree();
106	}
107	
108	const defaultCatalogService = createHttpCatalogService();
109	
110	function RouteTree({
111	  publicDemo,
112	  hm3Demo,
113	}: {
114	  publicDemo?: PublicDemoComposition;
115	  hm3Demo?: Hm3DemoComposition;
116	}) {
117	  const navigate = useNavigate();
118	  const sessionHeader = useSessionHeader();
119	  const permissionHeader = usePermissionHeader();
120	  const publicNavigation = permissionHeader.navigation;
121	
122	  const header =
123	    import.meta.env.DEV && import.meta.env.VITE_PERMISSION_MODE === "mock"
124	      ? permissionHeader
125	      : {
126	          ...sessionHeader,
127	          session:
128	            permissionHeader.session.status === "active"
129	              ? permissionHeader.session
130	              : sessionHeader.session,
131	        };
132	
133	  const headerProps = {
134	    ...header,
135	    loginTo: paths.login,
136	    ...(hm3Demo?.header ?? publicDemo?.header),
137	  };
138	
139	  const defaultDependencies = {
140	    service: defaultCatalogService,
141	    header: headerProps,
142	    onSelectShift: async (selected: {
143	      campaignId: string;
144	      shiftId: string;
145	    }) => {
146	      const target = shiftRegistrationPath(
147	        selected.campaignId,
148	        selected.shiftId,
149	      );
150	      if (headerProps.session?.status === "active") {
151	        navigate(target);
152	      } else {
153	        navigate(`${paths.login}?returnTo=${encodeURIComponent(target)}`);
154	      }
155	    },
156	  };
157	
158	  return (
159	    <Routes>
160	      {FoundationPage && (
161	        <Route
162	          path={paths.components}
163	          element={
164	            <Suspense
165	              fallback={
166	                <p role="status" className="site-container py-10">
167	                  Đang tải bộ component…
168	                </p>
169	              }
170	            >
171	              <FoundationPage />
172	            </Suspense>
173	          }
174	        />
175	      )}
176	      <Route
177	        element={
178	          <AuthLayout
179	            {...headerProps}
180	            navigation={headerProps.navigation ?? publicNavigation}
181	          />
182	        }
183	      >
184	        <Route path={paths.login} element={<LoginPage />} />
185	        <Route path={paths.register} element={<RegisterPage />} />
186	        <Route path={paths.verifyEmail} element={<VerifyEmailPage />} />
187	        <Route path={paths.authCallback} element={<AuthCallbackPage />} />
188	        <Route path={paths.forgotPassword} element={<ForgotPasswordPage />} />
189	        <Route path={paths.resetPassword} element={<ResetPasswordPage />} />
190	      </Route>
191	      {routeContracts
192	        .filter((contract) => contract.hm === "HM5")
193	        .map((contract) => (
194	          <Route
195	            key={contract.path}
196	            path={contract.path}
197	            element={
198	              <Suspense
199	                fallback={
200	                  <p role="status" className="site-container py-10">
201	                    Đang tải trang…
202	                  </p>
203	                }
204	              >
205	                <PublicRoute
206	                  dependencies={publicDemo?.dependencies ?? defaultDependencies}
207	                  previewControls={publicDemo?.controls}
208	                  headerProps={headerProps}
209	                />
210	              </Suspense>
211	            }
212	          />
213	        ))}
214	      <Route
215	        element={
216	          <SiteLayout
217	            {...headerProps}
218	            navigation={headerProps.navigation ?? publicNavigation}
219	          />
220	        }
221	      >
222	        {routeContracts
223	          .filter((route) => route.group === "public" && route.hm !== "HM5")
224	          .map((contract) => (
225	            <Route
226	              key={contract.path}
227	              path={contract.path}
228	              element={
229	                contract.path === paths.shiftRegistration ? (
230	                  <Suspense
231	                    fallback={<p role="status">Đang tải đăng ký ca…</p>}
232	                  >
233	                    <RegistrationPage />
234	                  </Suspense>
235	                ) : (
236	                  <>
237	                    {publicDemo?.handoffNotice}
238	                    <RoutePlaceholder contract={contract} />
239	                  </>
240	                )
241	              }
242	            />
243	          ))}
244	        <Route
245	          path="*"
246	          element={
247	            <div className="space-y-4">
248	              <h1 className="text-3xl font-bold">Không tìm thấy trang</h1>
249	              <Link to={paths.home} className="text-brand-strong underline">
250	                Về trang chủ
251	              </Link>
252	            </div>
253	          }
254	        />
255	      </Route>
256	      <Route
257	        path={paths.coordinator}
258	        element={<Navigate to={paths.coordinatorCampaigns} replace />}
259	      />
260	      {routeContracts
261	        .filter((contract) => contract.hm === "HM3")
262	        .map((contract) => (
263	          <Route
264	            key={contract.path}
265	            path={contract.path}
266	            element={
267	              <Suspense
268	                fallback={
269	                  <p role="status" className="site-container py-10">
270	                    Đang tải khu vực quản lý…
271	                  </p>
272	                }
273	              >
274	                {hm3Demo?.hm3 ?? <Hm3Route />}
275	              </Suspense>
276	            }
277	          />
278	        ))}
279	      {routeContracts
280	        .filter((contract) => contract.hm === "HM4")
281	        .map((contract) => (
282	          <Route
283	            key={contract.path}
284	            path={contract.path}
285	            element={
286	              <Suspense
287	                fallback={
288	                  <p role="status" className="site-container py-10">
289	                    Đang tải khu vực quản lý ca…
290	                  </p>
291	                }
292	              >
293	                <Hm4Route />
294	              </Suspense>
295	            }
296	          />
297	        ))}
298	      <Route
299	        element={
300	          <SiteLayout
301	            {...headerProps}
302	            surface
303	            navigation={headerProps.navigation ?? publicNavigation}
304	          />
305	        }
306	      >
307	        {routeContracts
308	          .filter(
309	            (route) =>
310	              route.group === "coordinator" &&
311	              route.hm !== "HM3" &&
312	              route.hm !== "HM4",
313	          )
314	          .map((contract) => (
315	            <Route
316	              key={contract.path}
317	              path={contract.path}
318	              element={
319	                contract.path === paths.permissions ? (
320	                  <PermissionGate>
321	                    <Suspense
322	                      fallback={<p role="status">Đang tải màn quản trị…</p>}
323	                    >
324	                      <PermissionsPage />
325	                    </Suspense>
326	                  </PermissionGate>
327	                ) : (
328	                  <RoutePlaceholder contract={contract} />
329	                )
330	              }
331	            />
332	          ))}
333	      </Route>
334	    </Routes>
335	  );
336	}
337	
```

**Gọi công cụ `Read`:**
```
{
 "file_path": "D:\\SE358\\se358-N02-phieu-dot1\\src\\fe\\src\\features\\campaign-management\\hm4\\lifecycle\\LifecyclePage.tsx"
}
```

**Kết quả công cụ:**
```
1	import { useRef, useState } from "react";
2	import { Button } from "@/components/ui/button";
3	import {
4	  Dialog,
5	  DialogContent,
6	  DialogDescription,
7	  DialogFooter,
8	  DialogTitle,
9	} from "@/components/ui/dialog";
10	import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
11	import type {
12	  Hm4Command,
13	  Hm4Result,
14	  Hm4Service,
15	  Hm4Snapshot,
16	  ManagedShift,
17	} from "../contracts";
18	import {
19	  ActionLink,
20	  CommandFeedback,
21	  FieldInput,
22	  Heading,
23	  LeaveDialog,
24	  SnapshotTime,
25	} from "../Hm4UI";
26	import { dateOnly, dateTime, shiftLabels } from "../presentation";
27	import { useCommand } from "../use-command";
28	
29	export default function LifecyclePage({
30	  kind,
31	  snapshot,
32	  shift,
33	  service,
34	  from,
35	  onConfirmed,
36	  reload,
37	}: {
38	  kind: "publish" | "close" | "cancel";
39	  snapshot: Hm4Snapshot;
40	  shift?: ManagedShift;
41	  service: Hm4Service;
42	  from: string;
43	  onConfirmed: (result: Hm4Result) => void;
44	  reload: () => void;
45	}) {
46	  const { campaign } = snapshot;
47	  const [reason, setReason] = useState("");
48	  const [reasonError, setReasonError] = useState("");
49	  const [open, setOpen] = useState(false);
50	  const [reloadOpen, setReloadOpen] = useState(false);
51	  const trigger = useRef<HTMLButtonElement>(null);
52	  const command = useCommand(
53	    service,
54	    (result) => {
55	      setOpen(false);
56	      setReason("");
57	      onConfirmed(result);
58	    },
59	    kind === "cancel" && !!reason,
60	  );
61	  const permission =
62	    kind === "cancel" ? shift!.actions.cancel : campaign.actions[kind];
63	  const title =
64	    kind === "publish"
65	      ? "Xem trước & công bố"
66	      : kind === "close"
67	        ? "Đóng nhận đăng ký"
68	        : "Rà soát hủy ca";
69	  const confirmLabel =
70	    kind === "publish"
71	      ? "Công bố chiến dịch"
72	      : kind === "close"
73	        ? "Đóng nhận đăng ký"
74	        : "Hủy ca";
75	  const description =
76	    kind === "publish"
77	      ? `Công bố ${campaign.title} để tình nguyện viên có thể tra cứu và chọn ca. Chỉ có hiệu lực sau khi hệ thống xác nhận.`
78	      : kind === "close"
79	        ? `Đóng nhận đăng ký toàn chiến dịch ${campaign.title}. Các ca và đăng ký hiện có được giữ nguyên; đây không phải hủy chiến dịch.`
80	        : `Hủy ca ${shift!.name} sẽ hủy ${shift!.registeredCount} đăng ký hiệu lực của ca. Chiến dịch và các ca khác không thay đổi.`;
81	  const payload = (): Hm4Command =>
82	    kind === "cancel"
83	      ? {
84	          kind,
85	          campaignId: campaign.id,
86	          expectedCampaignVersion: campaign.version,
87	          shiftId: shift!.id,
88	          activityId: shift!.activityId,
89	          expectedVersion: shift!.version,
90	          reason: reason.trim(),
91	        }
92	      : {
93	          kind,
94	          campaignId: campaign.id,
95	          expectedCampaignVersion: campaign.version,
96	        };
97	  function review() {
98	    if (!permission.allowed || command.locked) return;
99	    if (kind === "cancel" && !reason.trim()) {
100	      setReasonError("Nhập lý do hủy ca.");
101	      return;
102	    }
103	    setReasonError("");
104	    setOpen(true);
105	  }
106	  return (
107	    <section className="space-y-6">
108	      <ActionLink to={from}>Quay lại danh sách ca</ActionLink>
109	      <Heading
110	        title={title}
111	        subtitle={
112	          kind === "publish"
113	            ? "Bản xem trước nội dung sẽ hiển thị cho tình nguyện viên."
114	            : kind === "close"
115	              ? "Chỉ ngừng tiếp nhận đăng ký mới, không hủy chiến dịch."
116	              : "Kiểm tra thời gian, lý do và số người bị ảnh hưởng trước khi xác nhận."
117	        }
118	      />
119	      {kind === "publish" && (
120	        <>
121	          <div className="rounded-xl border border-info/20 bg-info-surface p-5 text-info">
122	            <p className="font-bold">
123	              {campaign.status === "DRAFT"
124	                ? "Bản nháp · Chưa công khai"
125	                : "Nội dung chiến dịch"}
126	            </p>
127	            <p>
128	              Chiến dịch chỉ công khai sau khi công bố thành công. Ảnh không
129	              phải điều kiện bắt buộc để công bố.
130	            </p>
131	          </div>
132	          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
133	            <article className="space-y-5 rounded-xl border bg-background p-6">
134	              <h2 className="text-2xl font-bold wrap-anywhere">
135	                {campaign.title}
136	              </h2>
137	              <p>{campaign.description ?? "Chưa bổ sung mô tả."}</p>
138	              <p className="text-muted-foreground">
139	                {campaign.location ?? "Chưa bổ sung địa điểm."}
140	              </p>
141	              <p>
142	                {dateOnly(campaign.startDate)} – {dateOnly(campaign.endDate)} ·{" "}
143	                {campaign.code}
144	              </p>
145	              <hr />
146	              <h3 className="text-lg font-bold">Ca dự kiến công khai</h3>
147	              {snapshot.shifts
148	                .filter((row) => row.status === "SCHEDULED")
149	                .map((row) => (
150	                  <section
151	                    key={row.id}
152	                    className="space-y-2 rounded-lg border p-4"
153	                  >
154	                    <h4 className="font-semibold">{row.name}</h4>
155	                    <p>
156	                      {dateTime(row.startsAt)} – {dateTime(row.endsAt)}
157	                    </p>
158	                    <p>
159	                      {row.location} · Sức chứa {row.capacity}
160	                    </p>
161	                    <p className="text-xs text-muted-foreground">
162	                      Hạn đăng ký: {dateTime(row.registrationClosesAt)} · Hạn
163	                      đổi/hủy: {dateTime(row.transferCancelDeadline)}
164	                    </p>
165	                  </section>
166	                ))}
167	              {snapshot.shifts.length === 0 && <p>Chưa có ca để công bố.</p>}
168	            </article>
169	            <aside className="space-y-4 rounded-xl border bg-background p-6">
170	              <h2 className="text-lg font-bold">
171	                {campaign.publicationChecks.every((item) => item.passed)
172	                  ? "Sẵn sàng công bố"
173	                  : "Cần bổ sung điều kiện"}
174	              </h2>
175	              <ul className="space-y-4">
176	                {campaign.publicationChecks.map((item) => (
177	                  <li
178	                    key={item.id}
179	                    className={
180	                      item.passed ? "text-brand-strong" : "text-destructive"
181	                    }
182	                  >
183	                    <span aria-hidden="true">{item.passed ? "✓" : "!"} </span>
184	                    {item.passed ? "Đạt" : "Chưa đạt"}: {item.label}
185	                  </li>
186	                ))}
187	              </ul>
188	            </aside>
189	          </div>
190	        </>
191	      )}
192	      {kind === "close" && (
193	        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
194	          <article className="space-y-5 rounded-xl border bg-background p-6">
195	            <h2 className="text-xl font-bold">{campaign.title}</h2>
196	            <p>
197	              {campaign.location} · {dateOnly(campaign.startDate)} –{" "}
198	              {dateOnly(campaign.endDate)}
199	            </p>
200	            <h3 className="font-bold">Điều gì sẽ thay đổi?</h3>
201	            <p>
202	              Sau khi đóng, chiến dịch không còn trong danh sách/tìm kiếm công
203	              khai mặc định. Các ca, đăng ký hiện có và dữ liệu quản lý được giữ
204	              nguyên.
205	            </p>
206	            <p className="text-muted-foreground">
207	              Không hủy ca, không xóa chiến dịch. Chính sách truy cập link chi
208	              tiết cũ còn chờ thống nhất.
209	            </p>
210	          </article>
211	          <aside className="space-y-3 rounded-xl border bg-warning-surface p-6">
212	            <h2 className="font-bold">Phạm vi thao tác</h2>
213	            <p>Đóng nhận đăng ký toàn chiến dịch</p>
214	            <p>Hãy kiểm tra tên chiến dịch trước khi xác nhận.</p>
215	          </aside>
216	        </div>
217	      )}
218	      {kind === "cancel" && shift && (
219	        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
220	          <div className="space-y-6">
221	            <article className="space-y-3 rounded-xl border bg-background p-6">
222	              <h2 className="text-xl font-bold">{shift.name}</h2>
223	              <p>{campaign.title}</p>
224	              <p>
225	                {dateTime(shift.startsAt)} – {dateTime(shift.endsAt)}
226	              </p>
227	              <p>{shift.location}</p>
228	              <p className="font-semibold">
229	                {shift.registeredCount} người bị ảnh hưởng
230	              </p>
231	              <p>{shiftLabels[shift.status]}</p>
232	              {shift.cancellationReason && (
233	                <p>Lý do đã hủy: {shift.cancellationReason}</p>
234	              )}
235	            </article>
236	            <div className="rounded-xl border bg-background p-6">
237	              <FieldInput
238	                name="reason"
239	                label="Lý do hủy ca"
240	                multiline
241	                value={reason}
242	                onChange={setReason}
243	                error={reasonError || command.fields.reason}
244	                disabled={!permission.allowed || command.locked}
245	                hint="Lý do được gửi cùng lệnh hủy ca; không hủy từng đăng ký từ giao diện."
246	              />
247	            </div>
248	          </div>
249	          <aside className="space-y-4 rounded-xl border border-destructive/20 bg-danger-surface p-6">
250	            <h2 className="font-bold">Hậu quả khi xác nhận</h2>
251	            <p>
252	              Hủy {shift.registeredCount} đăng ký hiệu lực của ca này. Chỉ cập
253	              nhật sau khi hệ thống xác nhận kết quả.
254	            </p>
255	            <p>Chỉ được hủy khi còn ít nhất 48 giờ trước bắt đầu ca.</p>
256	            {permission.deadlineAt && (
257	              <p>Hạn hủy ca: {dateTime(permission.deadlineAt)} (GMT+7).</p>
258	            )}
259	            <p className="text-xs text-muted-foreground">
260	              Đây không phải hạn đổi/hủy đăng ký tình nguyện viên và không phải
261	              hạn sửa trước bắt đầu chiến dịch.
262	            </p>
263	          </aside>
264	        </div>
265	      )}
266	      <SnapshotTime value={snapshot.serverTime} />
267	      {!permission.allowed && (
268	        <p
269	          role="status"
270	          className="rounded-lg border border-warning/20 bg-warning-surface p-4 text-warning"
271	        >
272	          {permission.reason}
273	        </p>
274	      )}
275	      {!open && <CommandFeedback command={command} />}
276	      <div className="flex flex-wrap gap-3 border-t pt-5">
277	        <Button
278	          ref={trigger}
279	          variant={kind === "cancel" ? "destructive" : "default"}
280	          disabled={!permission.allowed || command.locked}
281	          onClick={review}
282	        >
283	          {kind === "cancel" ? "Rà soát và xác nhận hủy" : confirmLabel}
284	        </Button>
285	        <Button
286	          variant="outline"
287	          disabled={command.locked}
288	          onClick={() => setReloadOpen(true)}
289	        >
290	          Tải trạng thái mới
291	        </Button>
292	      </div>
293	      <p className="text-xs text-muted-foreground">
294	        Kiểm tra lại dữ liệu và quyền khi gửi. Trạng thái chỉ thay đổi sau kết
295	        quả xác nhận.
296	      </p>
297	      <Dialog
298	        open={open}
299	        onOpenChange={(value) => {
300	          if (!command.locked) setOpen(value);
301	        }}
302	      >
303	        <DialogContent showCloseButton={!command.locked} finalFocus={trigger}>
304	          <DialogTitle className="pr-7 text-xl font-bold">
305	            {command.state === "unknown"
306	              ? "Chưa rõ kết quả"
307	              : command.state === "pending"
308	                ? "Yêu cầu đang được xử lý"
309	                : command.state === "sending"
310	                  ? "Đang xử lý…"
311	                  : kind === "cancel"
312	                    ? "Xác nhận hủy ca?"
313	                    : kind === "publish"
314	                      ? "Xác nhận công bố chiến dịch?"
315	                      : "Xác nhận đóng nhận đăng ký?"}
316	          </DialogTitle>
317	          <DialogDescription className="mt-3 text-muted-foreground">
318	            {description}
319	          </DialogDescription>
320	          {kind === "cancel" && (
321	            <p className="mt-4 rounded-lg bg-muted p-3 wrap-anywhere">
322	              Lý do: {reason}
323	            </p>
324	          )}
325	          <div className="mt-4">
326	            <CommandFeedback command={command} />
327	          </div>
328	          <DialogFooter>
329	            <Button
330	              variant="outline"
331	              disabled={command.locked}
332	              onClick={() => setOpen(false)}
333	            >
334	              Quay lại
335	            </Button>
336	            {!["unknown", "pending"].includes(command.state) && (
337	              <Button
338	                variant={kind === "cancel" ? "destructive" : "default"}
339	                disabled={command.locked || !permission.allowed}
340	                loading={command.state === "sending"}
341	                loadingText="Đang xử lý…"
342	                onClick={() => void command.run(payload())}
343	              >
344	                {confirmLabel}
345	              </Button>
346	            )}
347	          </DialogFooter>
348	        </DialogContent>
349	      </Dialog>
350	      <LeaveDialog guard={command.guard} />
351	      <ConfirmDialog
352	        open={reloadOpen}
353	        onOpenChange={setReloadOpen}
354	        title="Tải trạng thái mới?"
355	        description="Rà soát lại điều kiện và số người bị ảnh hưởng. Lý do đang nhập sẽ được thay bằng dữ liệu mới."
356	        confirmLabel="Tải lại dữ liệu"
357	        onConfirm={() => {
358	          command.guard.allow();
359	          setReloadOpen(false);
360	          reload();
361	        }}
362	      />
363	    </section>
364	  );
365	}
366	
```

**Gọi công cụ `Read`:**
```
{
 "file_path": "D:\\SE358\\se358-N02-phieu-dot1\\src\\fe\\src\\features\\campaign-management\\hm3\\CampaignPage.tsx"
}
```

**Kết quả công cụ:**
```
1	import { useCallback, useState } from "react";
2	import { Link, useLocation, useNavigate } from "react-router-dom";
3	import { Pencil, Save } from "lucide-react";
4	import { Button } from "@/components/ui/button";
5	import { ConfirmDialog } from "@/components/shared/ConfirmDialog";
6	import { ImagePicker } from "@/components/shared/ImagePicker";
7	import { ResourceState } from "@/components/shared/ResourceState";
8	import { formatDate, formatTime } from "@/lib/datetime";
9	import { campaignManagePath } from "@/routes/paths";
10	import type {
11	  CampaignDraft,
12	  Hm3Dependencies,
13	  ManagedCampaign,
14	} from "./contracts";
15	import { dateLabel } from "./presentation";
16	import {
17	  CampaignContext,
18	  Hm3Field,
19	  Hm3Heading,
20	  Hm3Link,
21	  Hm3LoadError,
22	} from "./Hm3UI";
23	import { campaignErrors } from "./validation";
24	import { useResource } from "./use-resource";
25	import { useCommand } from "./use-command";
26	
27	export default function CampaignPage({
28	  id,
29	  editing,
30	  dependencies,
31	  from,
32	}: {
33	  id?: string;
34	  editing: boolean;
35	  dependencies: Hm3Dependencies;
36	  from: string;
37	}) {
38	  return id ? (
39	    <ExistingCampaign
40	      id={id}
41	      editing={editing}
42	      dependencies={dependencies}
43	      from={from}
44	    />
45	  ) : (
46	    <CampaignEditor dependencies={dependencies} from={from} />
47	  );
48	}
49	function ExistingCampaign({
50	  id,
51	  editing,
52	  dependencies,
53	  from,
54	}: {
55	  id: string;
56	  editing: boolean;
57	  dependencies: Hm3Dependencies;
58	  from: string;
59	}) {
60	  const navigate = useNavigate();
61	  const location = useLocation();
62	  const load = useCallback(
63	    (signal: AbortSignal) => dependencies.service.campaign(id, signal),
64	    [dependencies.service, id],
65	  );
66	  const resource = useResource(load);
67	  if (resource.status === "loading") return <ResourceState status="loading" />;
68	  if (resource.status === "error")
69	    return (
70	      <Hm3LoadError
71	        error={resource.error}
72	        retry={resource.retry}
73	        back={() => navigate(from)}
74	      />
75	    );
76	  const campaign = resource.value!;
77	  if (editing)
78	    return campaign.canEdit ? (
79	      <CampaignEditor
80	        key={`${campaign.id}-${campaign.version}`}
81	        campaign={campaign}
82	        dependencies={dependencies}
83	        from={from}
84	        reload={resource.retry}
85	      />
86	    ) : (
87	      <ResourceState
88	        status="forbidden"
89	        message="Bạn chỉ có quyền xem chiến dịch này."
90	        onBack={() => navigate(campaignManagePath(id), { state: { from } })}
91	      />
92	    );
93	  return (
94	    <div className="space-y-7">
95	      <CampaignContext
96	        campaign={campaign}
97	        active="info"
98	        from={from}
99	        shiftsAvailable={dependencies.shiftsAvailable}
100	      />
101	      {location.state?.notice && (
102	        <p
103	          role="status"
104	          className="rounded-lg border border-brand-strong/20 bg-secondary p-4 font-medium text-brand-strong"
105	        >
106	          {location.state.notice}
107	        </p>
108	      )}
109	      <Hm3Heading
110	        title="Thông tin chiến dịch"
111	        subtitle="Thông tin hiện tại của chiến dịch đang chọn."
112	        action={
113	          campaign.canEdit && (
114	            <Hm3Link
115	              to={`${campaignManagePath(id)}/chinh-sua`}
116	              state={{ from }}
117	            >
118	              <Pencil aria-hidden="true" />
119	              Chỉnh sửa thông tin
120	            </Hm3Link>
121	          )
122	        }
123	      />
124	      <section className="rounded-xl border bg-background p-5 sm:p-7">
125	        <dl className="grid gap-6 sm:grid-cols-2">
126	          {[
127	            ["Mã chiến dịch", campaign.code],
128	            ["Tên chiến dịch", campaign.title],
129	            ["Ngày bắt đầu", dateLabel(campaign.startDate)],
130	            ["Ngày kết thúc", dateLabel(campaign.endDate)],
131	            ["Địa điểm", campaign.location || "Chưa bổ sung"],
132	            [
133	              "Quy mô",
134	              `${campaign.activityCount} hoạt động · ${campaign.shiftCount} ca tình nguyện`,
135	            ],
136	          ].map(([label, value]) => (
137	            <div key={label} className="space-y-1">
138	              <dt className="text-sm text-muted-foreground">{label}</dt>
139	              <dd className="font-semibold wrap-anywhere whitespace-pre-wrap">
140	                {value}
141	              </dd>
142	            </div>
143	          ))}
144	          <div className="space-y-2 sm:col-span-2">
145	            <dt className="text-sm text-muted-foreground">Mô tả chiến dịch</dt>
146	            <dd className="wrap-anywhere whitespace-pre-wrap">
147	              {campaign.description || "Chưa bổ sung mô tả."}
148	            </dd>
149	          </div>
150	        </dl>
151	      </section>
152	    </div>
153	  );
154	}
155	function CampaignEditor({
156	  campaign,
157	  dependencies,
158	  from,
159	  reload,
160	}: {
161	  campaign?: ManagedCampaign;
162	  dependencies: Hm3Dependencies;
163	  from: string;
164	  reload?: () => void;
165	}) {
166	  const navigate = useNavigate();
167	  const initial: CampaignDraft = campaign
168	    ? {
169	        code: campaign.code,
170	        title: campaign.title,
171	        description: campaign.description,
172	        location: campaign.location,
173	        startDate: campaign.startDate,
174	        endDate: campaign.endDate,
175	      }
176	    : {
177	        code: "",
178	        title: "",
179	        description: null,
180	        location: null,
181	        startDate: null,
182	        endDate: null,
183	      };
184	  const [draft, setDraft] = useState(initial);
185	  const [image, setImage] = useState<File | null>(null);
186	  const [validation, setValidation] = useState<Record<string, string>>({});
187	  const [reloadOpen, setReloadOpen] = useState(false);
188	  const dirty = JSON.stringify(initial) !== JSON.stringify(draft) || !!image;
189	  const command = useCommand(
190	    dependencies.service,
191	    (record) => {
192	      if (!("status" in record)) return;
193	      const notice = campaign
194	        ? `Đã lưu thay đổi. ${record.status === "DRAFT" ? "Chiến dịch vẫn ở trạng thái Nháp." : "Trạng thái chiến dịch được giữ nguyên."}`
195	        : "Đã lưu nháp chiến dịch. Bạn có thể bổ sung thông tin và hoạt động.";
196	      navigate(campaignManagePath(record.id), {
197	        replace: true,
198	        state: { from, notice },
199	      });
200	    },
201	    dirty,
202	  );
203	  const guard = command.guard;
204	  const errors = { ...command.fields, ...validation };
205	  const change = (key: keyof CampaignDraft, value: string) =>
206	    setDraft((current) => ({
207	      ...current,
208	      [key]: key === "code" || key === "title" ? value : value || null,
209	    }));
210	  const returnPath = campaign ? campaignManagePath(campaign.id) : from;
211	  const scheduleLocked = campaign ? !campaign.scheduleEdit.allowed : false;
212	  if (
213	    ["FORBIDDEN", "UNAUTHENTICATED"].includes(command.code) ||
214	    (!campaign && !dependencies.access.canCreate)
215	  )
216	    return (
217	      <ResourceState
218	        status="forbidden"
219	        message="Bạn không có quyền lưu chiến dịch này."
220	        onBack={() => navigate(from)}
221	      />
222	    );
223	  return (
224	    <div className="space-y-7">
225	      {campaign ? (
226	        <CampaignContext
227	          campaign={campaign}
228	          active="info"
229	          from={from}
230	          shiftsAvailable={dependencies.shiftsAvailable}
231	        />
232	      ) : (
233	        <Link
234	          to={from}
235	          className="inline-flex min-h-11 items-center font-semibold text-muted-foreground"
236	        >
237	          ← Quay lại danh sách
238	        </Link>
239	      )}
240	      <Hm3Heading
241	        title={campaign ? "Chỉnh sửa chiến dịch" : "Tạo chiến dịch"}
242	        subtitle={
243	          campaign
244	            ? "Cập nhật thông tin của chiến dịch. Các thay đổi chỉ được áp dụng sau khi lưu thành công."
245	            : "Bắt đầu với bản nháp, sau đó bổ sung hoạt động và ca tình nguyện."
246	        }
247	      />
248	      <form
249	        noValidate
250	        onSubmit={(event) => {
251	          event.preventDefault();
252	          const next = campaignErrors(draft);
253	          setValidation(next);
254	          if (Object.keys(next).length) {
255	            requestAnimationFrame(() =>
256	              document
257	                .querySelector<HTMLElement>('[aria-invalid="true"]')
258	                ?.focus(),
259	            );
260	            return;
261	          }
262	          const payload = {
263	            id: campaign?.id,
264	            version: campaign?.version,
265	            draft: structuredClone(draft),
266	          };
267	          void command.run((idempotencyKey) =>
268	            dependencies.service.saveCampaign({ idempotencyKey, payload }),
269	          );
270	        }}
271	        className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(260px,1fr)]"
272	      >
273	        <section
274	          aria-labelledby="campaign-fields"
275	          className="space-y-6 rounded-xl border bg-background p-5 sm:p-7"
276	        >
277	          <h2 id="campaign-fields" className="text-lg font-bold">
278	            Thông tin cơ bản
279	          </h2>
280	          <p className="text-sm text-muted-foreground">
281	            Các trường có dấu * cần điền để lưu nháp. Bạn có thể bổ sung các
282	            thông tin còn lại sau.
283	          </p>
284	          <div className="grid gap-5 sm:grid-cols-2">
285	            <Hm3Field
286	              name="code"
287	              label="Mã chiến dịch"
288	              required
289	              value={draft.code ?? ""}
290	              onChange={(value) => change("code", value)}
291	              error={errors.code}
292	              disabled={command.locked}
293	              hint="Ví dụ: CG2027"
294	            />
295	            <Hm3Field
296	              name="title"
297	              label="Tên chiến dịch"
298	              required
299	              value={draft.title ?? ""}
300	              onChange={(value) => change("title", value)}
301	              error={errors.title}
302	              disabled={command.locked}
303	            />
304	          </div>
305	          <Hm3Field
306	            name="description"
307	            label="Mô tả chiến dịch"
308	            multiline
309	            value={draft.description ?? ""}
310	            onChange={(value) => change("description", value)}
311	            error={errors.description}
312	            disabled={command.locked}
313	            hint="Giới thiệu mục tiêu, nội dung và đối tượng tham gia."
314	          />
315	          <div
316	            className={`space-y-5 rounded-lg p-4 ${scheduleLocked ? "border bg-muted/50" : "border border-border"}`}
317	          >
318	            <h3 className="font-semibold">Thời gian và địa điểm</h3>
319	            {campaign?.scheduleEdit.deadlineAt && (
320	              <p className="text-sm text-muted-foreground">
321	                Hạn sửa: {formatTime(campaign.scheduleEdit.deadlineAt)} ngày{" "}
322	                {formatDate(campaign.scheduleEdit.deadlineAt)} (giờ Việt Nam).
323	              </p>
324	            )}
325	            {scheduleLocked && (
326	              <p className="text-sm text-warning">
327	                {campaign?.scheduleEdit.reason ||
328	                  "Thời gian và địa điểm đã khóa."}{" "}
329	                Bạn vẫn có thể cập nhật tên và mô tả.
330	              </p>
331	            )}
332	            <div className="grid gap-5 sm:grid-cols-2">
333	              <Hm3Field
334	                name="startDate"
335	                label="Ngày bắt đầu"
336	                type="date"
337	                value={draft.startDate ?? ""}
338	                onChange={(value) => change("startDate", value)}
339	                error={errors.startDate}
340	                disabled={command.locked || scheduleLocked}
341	              />
342	              <Hm3Field
343	                name="endDate"
344	                label="Ngày kết thúc"
345	                type="date"
346	                value={draft.endDate ?? ""}
347	                onChange={(value) => change("endDate", value)}
348	                error={errors.endDate}
349	                disabled={command.locked || scheduleLocked}
350	              />
351	            </div>
352	            <Hm3Field
353	              name="location"
354	              label="Địa điểm"
355	              value={draft.location ?? ""}
356	              onChange={(value) => change("location", value)}
357	              error={errors.location}
358	              disabled={command.locked || scheduleLocked}
359	            />
360	          </div>
361	        </section>
362	        <aside className="space-y-5 rounded-xl border bg-background p-5 sm:p-6">
363	          <h2 className="text-lg font-bold">Ảnh chiến dịch</h2>
364	          <ImagePicker
365	            selectedFile={image}
366	            onFileChange={setImage}
367	            disabled={command.locked}
368	          />
369	          <p className="text-sm text-muted-foreground">
370	            Ảnh không bắt buộc khi lưu nháp.
371	          </p>
372	        </aside>
373	        <div className="space-y-4 lg:col-span-2">
374	          {command.error && (
375	            <div
376	              role="alert"
377	              className="rounded-lg border border-destructive/20 bg-danger-surface p-4 text-destructive"
378	            >
379	              {command.error}
380	            </div>
381	          )}
382	          {command.code === "STALE_VERSION" && (
383	            <Button
384	              type="button"
385	              variant="outline"
386	              onClick={() => setReloadOpen(true)}
387	            >
388	              Tải bản mới
389	            </Button>
390	          )}
391	          {command.state === "unknown" && (
392	            <Button
393	              type="button"
394	              variant="outline"
395	              onClick={() => void command.check()}
396	            >
397	              Kiểm tra kết quả
398	            </Button>
399	          )}
400	          <div className="flex flex-wrap items-center justify-end gap-3 rounded-xl border bg-background p-4">
401	            <Button
402	              type="button"
403	              variant="outline"
404	              disabled={command.locked}
405	              onClick={() =>
406	                guard.ask(() => navigate(returnPath, { state: { from } }))
407	              }
408	            >
409	              Hủy thay đổi
410	            </Button>
411	            <Button
412	              type="submit"
413	              disabled={command.locked}
414	              loading={command.state === "pending"}
415	              loadingText="Đang lưu…"
416	            >
417	              <Save aria-hidden="true" />
418	              {campaign ? "Lưu thay đổi" : "Lưu nháp"}
419	            </Button>
420	          </div>
421	        </div>
422	      </form>
423	      <ConfirmDialog
424	        open={guard.open}
425	        onOpenChange={guard.setOpen}
426	        title="Bỏ thay đổi chưa lưu?"
427	        description={
428	          command.locked
429	            ? "Kết quả lưu chưa được xác định. Rời trang có thể khiến bạn không theo dõi được yêu cầu đang xử lý."
430	            : "Những thay đổi vừa nhập sẽ không được lưu."
431	        }
432	        confirmLabel="Bỏ thay đổi"
433	        cancelLabel="Tiếp tục chỉnh sửa"
434	        destructive
435	        onConfirm={guard.leave}
436	      />
437	      <ConfirmDialog
438	        open={reloadOpen}
439	        onOpenChange={setReloadOpen}
440	        title="Tải lại phiên bản mới nhất?"
441	        description="Nội dung đang nhập sẽ được thay bằng dữ liệu mới nhất của chiến dịch."
442	        confirmLabel="Tải lại dữ liệu"
443	        onConfirm={() => {
444	          guard.allow();
445	          setReloadOpen(false);
446	          reload?.();
447	        }}
448	      />
449	    </div>
450	  );
451	}
452	
```

**Gọi công cụ `Grep`:**
```
{
 "pattern": "label=|title=\\\"|path:",
 "path": "D:\\SE358\\se358-N02-phieu-dot1\\src\\fe\\src",
 "glob": "{**/hm4/shifts/ShiftFormPage.tsx,**/hm3/ActivitiesPage.tsx,**/routes/route-contract.ts}",
 "output_mode": "content"
}
```

**Kết quả công cụ:**
```
src\fe\src\routes\route-contract.ts:7:  path: string;
src\fe\src\routes\route-contract.ts:17:    path: paths.home,
src\fe\src\routes\route-contract.ts:24:    path: paths.campaigns,
src\fe\src\routes\route-contract.ts:31:    path: paths.campaignDetail,
src\fe\src\routes\route-contract.ts:38:    path: paths.shiftRegistration,
src\fe\src\routes\route-contract.ts:45:    path: paths.login,
src\fe\src\routes\route-contract.ts:52:    path: paths.register,
src\fe\src\routes\route-contract.ts:59:    path: paths.verifyEmail,
src\fe\src\routes\route-contract.ts:66:    path: paths.authCallback,
src\fe\src\routes\route-contract.ts:73:    path: paths.forgotPassword,
src\fe\src\routes\route-contract.ts:80:    path: paths.resetPassword,
src\fe\src\routes\route-contract.ts:87:    path: paths.permissions,
src\fe\src\routes\route-contract.ts:94:    path: paths.coordinatorCampaigns,
src\fe\src\routes\route-contract.ts:101:    path: paths.campaignCreate,
src\fe\src\routes\route-contract.ts:108:    path: paths.campaignManage,
src\fe\src\routes\route-contract.ts:115:    path: paths.campaignEdit,
src\fe\src\routes\route-contract.ts:122:    path: paths.activities,
src\fe\src\routes\route-contract.ts:129:    path: paths.activityCreate,
src\fe\src\routes\route-contract.ts:136:    path: paths.activityEdit,
src\fe\src\routes\route-contract.ts:143:    path: paths.shifts,
src\fe\src\routes\route-contract.ts:150:    path: paths.shiftCreate,
src\fe\src\routes\route-contract.ts:157:    path: paths.shiftEdit,
src\fe\src\routes\route-contract.ts:164:    path: paths.campaignPublish,
src\fe\src\routes\route-contract.ts:171:    path: paths.campaignClose,
src\fe\src\routes\route-contract.ts:178:    path: paths.shiftCancel,
src\fe\src\features\campaign-management\hm3\ActivitiesPage.tsx:148:        title="Hoạt động của chiến dịch"
src\fe\src\features\campaign-management\hm3\ActivitiesPage.tsx:149:        subtitle="Tổ chức nội dung và theo dõi số ca trong từng hoạt động."
src\fe\src\features\campaign-management\hm3\ActivitiesPage.tsx:177:        label="Tìm hoạt động"
src\fe\src\features\campaign-management\hm3\ActivitiesPage.tsx:227:        label="Phân trang hoạt động"
src\fe\src\features\campaign-management\hm3\ActivitiesPage.tsx:323:          label="Tên hoạt động"
src\fe\src\features\campaign-management\hm3\ActivitiesPage.tsx:333:          label="Mô tả hoạt động"
src\fe\src\features\campaign-management\hm3\ActivitiesPage.tsx:397:        title="Bỏ thay đổi chưa lưu?"
src\fe\src\features\campaign-management\hm3\ActivitiesPage.tsx:407:        title="Tải lại phiên bản mới nhất?"
src\fe\src\features\campaign-management\hm4\shifts\ShiftFormPage.tsx:164:      label={label}
src\fe\src\features\campaign-management\hm4\shifts\ShiftFormPage.tsx:216:                aria-label="Hoạt động liên quan"
src\fe\src\features\campaign-management\hm4\shifts\ShiftFormPage.tsx:350:        title="Tải lại trạng thái ca?"
```

**Gọi công cụ `Grep`:**
```
{
 "pattern": "\"(Sức chứa|Hạn|Bắt đầu|Kết thúc|Tên ca|Địa điểm)[^\"]*\"",
 "path": "D:\\SE358\\se358-N02-phieu-dot1\\src\\fe\\src\\features\\campaign-management\\hm4\\shifts\\ShiftFormPage.tsx",
 "output_mode": "content",
 "-o": true
}
```

**Kết quả công cụ:**
```
209:"Tên ca tình nguyện"
234:"Bắt đầu ca"
244:"Kết thúc ca"
253:"Địa điểm / điểm hẹn"
279:"Hạn đổi/hủy đăng ký"
287:"Sức chứa"
```

**Gọi công cụ `Read`:**
```
{
 "file_path": "D:\\SE358\\se358-N02-phieu-dot1\\src\\fe\\src\\routes\\paths.ts"
}
```

**Kết quả công cụ:**
```
1	/** Một nguồn URL cho sáu HM; route khung chưa cấp quyền hoặc gửi command. */
2	export const paths = {
3	  home: "/",
4	  campaigns: "/chien-dich",
5	  campaignDetail: "/chien-dich/:campaignId",
6	  login: "/dang-nhap",
7	  register: "/dang-ky",
8	  verifyEmail: "/xac-thuc-email",
9	  authCallback: "/tai-khoan/callback",
10	  forgotPassword: "/quen-mat-khau",
11	  resetPassword: "/dat-lai-mat-khau",
12	  coordinator: "/dieu-phoi",
13	  coordinatorCampaigns: "/dieu-phoi/chien-dich",
14	  permissions: "/dieu-phoi/phan-quyen",
15	  campaignCreate: "/dieu-phoi/chien-dich/tao-moi",
16	  campaignManage: "/dieu-phoi/chien-dich/:campaignId",
17	  campaignEdit: "/dieu-phoi/chien-dich/:campaignId/chinh-sua",
18	  activities: "/dieu-phoi/chien-dich/:campaignId/hoat-dong",
19	  activityCreate: "/dieu-phoi/chien-dich/:campaignId/hoat-dong/tao-moi",
20	  activityEdit:
21	    "/dieu-phoi/chien-dich/:campaignId/hoat-dong/:activityId/chinh-sua",
22	  shifts: "/dieu-phoi/chien-dich/:campaignId/ca",
23	  shiftCreate:
24	    "/dieu-phoi/chien-dich/:campaignId/hoat-dong/:activityId/ca/tao-moi",
25	  shiftEdit:
26	    "/dieu-phoi/chien-dich/:campaignId/hoat-dong/:activityId/ca/:shiftId/chinh-sua",
27	  campaignPublish: "/dieu-phoi/chien-dich/:campaignId/cong-bo",
28	  campaignClose: "/dieu-phoi/chien-dich/:campaignId/dong-dang-ky",
29	  shiftCancel:
30	    "/dieu-phoi/chien-dich/:campaignId/hoat-dong/:activityId/ca/:shiftId/huy",
31	  shiftRegistration: "/chien-dich/:campaignId/ca/:shiftId/dang-ky",
32	  components: "/__dev/components",
33	} as const;
34	
35	export const campaignPath = (id: string) =>
36	  `${paths.campaigns}/${encodeURIComponent(id)}`;
37	
38	export const campaignManagePath = (campaignId: string) =>
39	  `${paths.coordinatorCampaigns}/${encodeURIComponent(campaignId)}`;
40	
41	export const activityPath = (campaignId: string) =>
42	  `${campaignManagePath(campaignId)}/hoat-dong`;
43	
44	export const shiftsPath = (campaignId: string) =>
45	  `${campaignManagePath(campaignId)}/ca`;
46	
47	export const shiftRegistrationPath = (campaignId: string, shiftId: string) =>
48	  `${campaignPath(campaignId)}/ca/${encodeURIComponent(shiftId)}/dang-ky`;
49	
```

**Gọi công cụ `Bash`:**
```
{
 "command": "gh run view 42562592657 --json workflowName,headSha,status,conclusion,createdAt,displayTitle",
 "description": "Verify kiem-goi run metadata"
}
```

**Kết quả công cụ (lỗi/từ chối):**
```
This command requires approval
```

**Gọi công cụ `Grep`:**
```
{
 "pattern": "cong-bo|campaignPublish|Xem trước",
 "path": "D:\\SE358\\se358-N02-phieu-dot1\\src\\fe\\src\\features\\campaign-management",
 "output_mode": "content"
}
```

**Kết quả công cụ:**
```
src\fe\src\features\campaign-management\hm4\lifecycle\LifecyclePage.tsx:65:      ? "Xem trước & công bố"
src\fe\src\features\campaign-management\hm4\Hm4Page.tsx:61:    paths.campaignPublish,
src\fe\src\features\campaign-management\hm4\Hm4Page.tsx:120:    match!.path === paths.campaignPublish
src\fe\src\features\campaign-management\hm4\Hm4Page.tsx:132:          [paths.campaignPublish, paths.campaignClose].some(
src\fe\src\features\campaign-management\hm4\shifts\ShiftListPage.tsx:73:                to={`${campaignManagePath(campaign.id)}/cong-bo`}
src\fe\src\features\campaign-management\hm4\shifts\ShiftListPage.tsx:76:                Xem trước & công bố
```

### Tác tử
Đã đủ dữ liệu. Ghi phiếu.

**Gọi công cụ `Write`:**
```
{
 "file_path": "D:\\SE358\\se358-N02-phieu-dot1\\phieu-su-co\\dot1_N02_SC-08.md",
 "content": "# Phiếu sự cố đã sinh — SC-08 · Người dùng bác bỏ\n\n| Ô | Nội dung |\n|---|---|\n| Nhóm | N02 (cụm 1, vị trí 2) |\n| Đề tài | ĐT-E3 |\n| Đợt | 1 |\n| Mã đợt | NVCGFT |\n| Ngày chạy | 2026-11-09 · người chạy N02-B |\n| Commit kho mã | 4bbe25c42f9df5b47a8f94f0e0cd58f01c1a2b33 |\n| Mã phiếu | SC-08 · theo ma trận: SC-08 · đổi theo đề tài: không (đợt 1 không áp dụng quy tắc đổi) |\n\n## Tình huống khung (nguyên văn)\nBuổi thử nghiệm với năm người dùng thật cho thấy tính năng chính mà nhóm đã dồn công sức nhiều nhất bị hiểu sai và gần như không ai dùng được.\n\n## Tình huống may đo\nNgười điều hành buổi thử nghiệm báo lại (buổi thử và người thử là giả định): ngày 09/11/2026, năm người dùng thật thuộc persona Điều phối viên chiến dịch, ít thời gian và không rành công nghệ, dùng thử tính năng F02 Quản lý chiến dịch, hoạt động và ca (HM3, HM4, phụ trách N02-E) trên bản `main` được khôi phục ngày 08/11/2026. Tính năng chính mà nhóm đã dồn công sức nhiều nhất bị hiểu sai và gần như không ai dùng được. Sau khi bấm \"Lưu nháp\", người thử tin rằng chiến dịch đã hiện cho tình nguyện viên. Họ không nhận ra phải tạo \"hoạt động\" trước rồi mới thêm \"ca\" bên trong hoạt động, không tìm thấy nút \"Xem trước & công bố\" vì nút này nằm ở trang danh sách ca, và đọc \"Đóng nhận đăng ký\" thành hủy cả chiến dịch.\n\n## Tham số cố định\n- Buổi thử nghiệm với đúng **năm** người dùng thật.\n- Tính năng bị bác bỏ là tính năng chính nhóm dồn công sức nhiều nhất.\n- Kết quả ghi đúng như phiếu gốc: \"bị hiểu sai và gần như không ai dùng được\"; tác tử không tự đặt tỷ lệ [cần GV xác nhận].\n\n## Số liệu\n- Số liệu tra bảng = không có · nguồn: `.se358/01a_danh_muc_phieu.md`, mục SC-08 (\"Không có số liệu tra bảng\").\n- Tỷ lệ người dùng hiểu sai = không tự đặt · nguồn: danh mục, tham số cố định thứ ba: \"tác tử không tự đặt tỷ lệ [cần GV xác nhận]\".\n- Giờ công đã ghi của F02 = 7,5 giờ · nguồn: `so-uoc-luong.csv` dòng 5 (#4 HM3) và dòng 6 (#5 HM4), cột `gio_cong` · công thức: 4 + 3,5 = 7,5.\n- Ước lượng khả năng nhất của F02 = 12 giờ · nguồn: `so-uoc-luong.csv` dòng 5–6, cột `uoc_kha_nang`; khớp Issue #4, #5 · công thức: 6 + 6 = 12.\n- Sai số ước lượng của F02 = −37,5% · nguồn: hai dòng trên · công thức: (7,5 − 12) ÷ 12 = −0,375.\n- Thời gian tác tử chạy cho F02 = 305 phút · nguồn: `so-uoc-luong.csv` dòng 5–6, cột `tac_tu_phut` · công thức: 180 + 125 = 305.\n- Số vòng tác tử cho F02 = 28 · nguồn: `so-uoc-luong.csv` dòng 5–6, cột `vong` · công thức: 12 + 16 = 28.\n- Giờ thẩm định và làm lại của F02 = 2,5 giờ thẩm định, 2,5 giờ làm lại · nguồn: `so-uoc-luong.csv` dòng 5–6, cột `tham_dinh`, `lam_lai` · công thức: 1,5 + 1 = 2,5; 1 + 1,5 = 2,5.\n- Tổng giờ công Sprint 1 = 25,25 giờ · nguồn: `so-uoc-luong.csv` các dòng milestone `Sprint 1` (#1, #2, #3, #4, #5, #6, #7, #21), cột `gio_cong`; `ket-qua.md` ghi 25,2 giờ, n = 8 · công thức: 6,25 + 2 + 2 + 4 + 3,5 + 2,5 + 3 + 2 = 25,25.\n- Tỷ trọng giờ công Sprint 1 dồn cho F02 = 29,7% · công thức: 7,5 ÷ 25,25 = 0,297.\n- Chi phí công sức quy đổi của F02 = 1.125.000 đồng (1,125 triệu đồng) · nguồn: đơn giá 150.000 đ/giờ công ở `bao-cao/goi2-ke-hoach.md` mục 1.4 · công thức: 7,5 × 150.000 = 1.125.000 đồng; bằng 1.125.000 ÷ 110.000.000 = 1,02% trần ngân sách 110 triệu đồng (gói ràng buộc ĐT-E3).\n- Chi phí token của F02 = 0 đồng · nguồn: `so-uoc-luong.csv` dòng 5–6, cột `token_dong`.\n- Mốc thời gian của F02 · nguồn: `gh pr list`, `gh issue list`: PR #17 (HM3) và PR #19 (HM4) merge ngày 24/10/2026; Issue #4, #5 đóng ngày 25/10/2026; mã bị gỡ khỏi `main` ở PR #22 ngày 31/10/2026; khôi phục vào `main` ở PR #27 ngày 08/11/2026 (Issue #26).\n- Hạn milestone Sprint 1 = 15/11/2026 · nguồn: `gh issue list`, trường `milestone.dueOn` của Issue #2–#7.\n- Lỗi đang mở trên khu điều phối F02 = 1 Issue (#28, phân quyền HM3/HM4) · nguồn: `gh issue list`; `nhat-ky-quyet-dinh.md` mục QĐ-02.\n- Ngày buổi thử nghiệm = không đủ dữ liệu · đã tìm: `bao-cao/goi2-ke-hoach.md`, `bao-cao/goi3-sprint1.md`, `nhat-ky-quyet-dinh.md`, hạng mục và PR; ngày 09/11/2026 trong tình huống là giả định, trùng ngày chạy phiếu.\n\n## Giá trị trung gian để kiểm lại\n- K = `N02-NVCGFT` · S = 78 + 48 + 50 + 45 + 78 + 86 + 67 + 71 + 70 + 84 = **677** (kiểm lại bằng `python3 -c \"print(sum(map(ord,'N02-NVCGFT')))\"` → 677).\n- Ô 1 (tính năng; băm chỉ dùng khi hoà): S_1 = 677 + 1 = 678 · danh sách ứng viên theo tổng `gio_cong` trong `so-uoc-luong.csv`, sắp giảm dần, gộp hạng mục cùng tính năng, hoà thì theo số hạng mục tăng dần (n = 7):\n  1. F02 — #4 HM3 + #5 HM4 = 7,5 giờ\n  2. #1 HM0 Khung dự án và CI (không phải tính năng người dùng thấy được) = 6,25 giờ\n  3. F01 — #2 HM1 + #3 HM2 = 4 giờ\n  4. #26 Khôi phục Sprint 1 (không phải tính năng) = 3,75 giờ\n  5. F04 — #7 HM6 + #8 HM7 = 3 + 0 = 3 giờ\n  6. F03 — #6 HM5 = 2,5 giờ\n  7. #21 Điều chỉnh thứ tự tích hợp (không phải tính năng) = 2 giờ\n  \n  Giá trị lớn nhất 7,5 giờ chỉ có một ứng viên (n = 1 ở mức lớn nhất), không hoà → không băm; S_1 không được dùng · chọn → **F02 Quản lý chiến dịch, hoạt động và ca (HM3, HM4)**.\n- Năm người dùng: không phải ô băm trong danh mục. Persona lấy từ gói ràng buộc ĐT-E3 theo người dùng của tính năng: F02 nằm trong khu điều phối (`src/fe/src/routes/paths.ts`, đường dẫn `/dieu-phoi/...`) → persona Điều phối viên chiến dịch (ít thời gian, không rành công nghệ).\n- Người phụ trách: N02-E · nguồn: ô **Người phụ trách** của Issue #4 và #5; cột `phu_trach` dòng 5–6 của `so-uoc-luong.csv`.\n- Chỗ hiểu sai lấy từ luồng giao diện có thật ở commit `4bbe25c`:\n  - nút \"Lưu nháp\" và thông báo \"Đã lưu nháp chiến dịch…\" (`src/fe/src/features/campaign-management/hm3/CampaignPage.tsx`);\n  - ca được tạo bên trong hoạt động, đường dẫn `/dieu-phoi/chien-dich/:campaignId/hoat-dong/:activityId/ca/tao-moi` (`src/fe/src/routes/paths.ts`);\n  - liên kết \"Xem trước & công bố\" chỉ có ở trang danh sách ca (`src/fe/src/features/campaign-management/hm4/shifts/ShiftListPage.tsx`), trang thông tin chiến dịch không có nút công bố;\n  - trang \"Đóng nhận đăng ký\" (`src/fe/src/features/campaign-management/hm4/lifecycle/LifecyclePage.tsx`).\n\n## Việc nhóm phải làm\nGhi thành một mục Sổ NKQĐ gồm bốn phần:\n1. Phân tích tác động có số liệu trên phạm vi, tiến độ, chi phí và chất lượng; nhận định như \"ảnh hưởng nhiều\" không được chấp nhận.\n2. Ba phương án khác nhau về bản chất, mỗi phương án nêu làm gì, tốn thêm bao nhiêu, được gì, mất gì.\n3. Phương án chọn và người quyết định.\n4. Cái phải đánh đổi khi chọn phương án đó, kể cả đường cơ sở bị thay đổi.\nNhư mọi mục Sổ NKQĐ, trường \"Kết quả thực tế\" điền ở gói sau.\n\n## Điều nhóm phải chứng minh\nPhân biệt được output và outcome; dám thay đổi hướng đi thay vì bảo vệ công sức đã bỏ ra.\n\n## Gói nộp\nGói 3, hạn cuối tuần 6 · nộp kèm: tệp phiếu này, log phiên, mục Sổ NKQĐ.\n\n## Chỗ không đủ dữ liệu hoặc chờ giảng viên xác nhận\n- Tỷ lệ người dùng hiểu sai: \"tác tử không tự đặt tỷ lệ [cần GV xác nhận]\" (chép nguyên câu của danh mục).\n- Ngày buổi thử nghiệm: không đủ dữ liệu (đã tìm `bao-cao/goi2-ke-hoach.md`, `bao-cao/goi3-sprint1.md`, `nhat-ky-quyet-dinh.md`, hạng mục và PR); ngày 09/11/2026 là giả định.\n- Ngày phát động thực tế của chiến dịch: chưa được xác nhận (`bao-cao/goi2-ke-hoach.md` mục 1.3), nên chưa tính được số ngày còn lại tới ngày phát động.\n- Mã run kiem-goi 42562592657 do người chạy cung cấp; nội dung `ket-qua.md` không ghi mã run và phiên này không kiểm được bằng `gh run view` (lệnh không được duyệt).\n"
}
```

**Kết quả công cụ:**
```
File created successfully at: D:\SE358\se358-N02-phieu-dot1\phieu-su-co\dot1_N02_SC-08.md (file state is current in your context — no need to Read it back)
```

**Gọi công cụ `PowerShell`:**
```
{
 "command": "$t = (Get-Content -Encoding utf8 'phieu-su-co\\dot1_N02_SC-08.md' | Select-String -Pattern '^Người điều hành buổi thử nghiệm').Line; ($t -split '\\s+' | Where-Object { $_ -match '\\w' }).Count; Get-Date -Format \"yyyy-MM-ddTHH:mm:sszzz\"",
 "description": "Count words in tailored scenario and get time"
}
```

**Kết quả công cụ (lỗi/từ chối):**
```
Command contains script block that may execute arbitrary code
```

**Gọi công cụ `Bash`:**
```
{
 "command": "grep '^Người điều hành buổi thử nghiệm' phieu-su-co/dot1_N02_SC-08.md | wc -w",
 "description": "Count words in tailored scenario"
}
```

**Kết quả công cụ:**
```
153
```

**Gọi công cụ `Edit`:**
```
{
 "replace_all": false,
 "file_path": "D:\\SE358\\se358-N02-phieu-dot1\\phieu-su-co\\dot1_N02_SC-08.md",
 "old_string": "Người điều hành buổi thử nghiệm báo lại (buổi thử và người thử là giả định): ngày 09/11/2026, năm người dùng thật thuộc persona Điều phối viên chiến dịch, ít thời gian và không rành công nghệ, dùng thử tính năng F02 Quản lý chiến dịch, hoạt động và ca (HM3, HM4, phụ trách N02-E) trên bản `main` được khôi phục ngày 08/11/2026. Tính năng chính mà nhóm đã dồn công sức nhiều nhất bị hiểu sai và gần như không ai dùng được. Sau khi bấm \"Lưu nháp\", người thử tin rằng chiến dịch",
 "new_string": "Người điều hành buổi thử nghiệm báo lại (chi tiết buổi thử là giả định): ngày 09/11/2026, năm người dùng thật thuộc persona Điều phối viên chiến dịch, ít thời gian và không rành công nghệ, thử tính năng F02 Quản lý chiến dịch, hoạt động và ca (HM3, HM4, phụ trách N02-E) trên bản `main` khôi phục ngày 08/11/2026. Tính năng chính mà nhóm đã dồn công sức nhiều nhất bị hiểu sai và gần như không ai dùng được. Sau khi bấm \"Lưu nháp\", người thử tin chiến dịch"
}
```

**Kết quả công cụ:**
```
The file D:\SE358\se358-N02-phieu-dot1\phieu-su-co\dot1_N02_SC-08.md has been updated successfully. (file state is current in your context — no need to Read it back)
```

**Gọi công cụ `Bash`:**
```
{
 "command": "grep '^Người điều hành buổi thử nghiệm' phieu-su-co/dot1_N02_SC-08.md | wc -w",
 "description": "Recount words in tailored scenario"
}
```

**Kết quả công cụ:**
```
149
```

**Gọi công cụ `PowerShell`:**
```
{
 "command": "Get-Date -Format \"yyyy-MM-ddTHH:mm:sszzz\"",
 "description": "Record session end time"
}
```

**Kết quả công cụ:**
```
2026-11-09T12:05:28+07:00
```

**Gọi công cụ `Write`:**
```
{
 "file_path": "D:\\SE358\\se358-N02-phieu-dot1\\log-tac-tu\\phieu-dot1.md",
 "content": "# Log phiên tạo phiếu sự cố — đợt 1 · N02\n\n## Tóm tắt phiên\n\n- **Thời điểm:** bắt đầu 2026-11-09T12:02:28+07:00 → kết thúc 2026-11-09T12:05:28+07:00.\n- **Công cụ tác tử:** Claude Code (mô hình Claude Opus 5.5), chế độ không tương tác, chạy trong worktree nhánh `se358/phieu-dot1`.\n- **Người chạy:** N02-B.\n\n### Đầu vào đã nhận\n- Mã nhóm `N02` (đã chuẩn hoá; số nhóm 2 nằm trong 1–20), đợt `1` (hợp lệ), mã đợt `NVCGFT` (đã viết hoa, không có khoảng trắng), đề tài `ĐT-E3`.\n- Bảng đổi: không nhận. Đợt 1 không áp dụng quy tắc đổi (bước 2c, mục 1) nên không cần bảng đổi.\n- `.se358/dau-vao/so-uoc-luong.csv` và `.se358/dau-vao/ket-qua.md`: theo người chạy là kết quả kiem-goi Gói 3, run 42562592657.\n- `.se358/dau-vao/rang-buoc-DT-E3.md`: gói ràng buộc ĐT-E3.\n- Commit nhánh chính: `4bbe25c42f9df5b47a8f94f0e0cd58f01c1a2b33` (`git rev-parse HEAD` và `git rev-parse origin/main` cho cùng mã).\n\n### Tệp và nguồn đã đọc\n- `.se358/01_mo_phong_su_co.md`; `.se358/01a_danh_muc_phieu.md` (Phân đợt, mục SC-08, Bảng tra số liệu theo đề tài).\n- `.se358/dau-vao/so-uoc-luong.csv`, `.se358/dau-vao/ket-qua.md`, `.se358/dau-vao/rang-buoc-DT-E3.md`.\n- `nhat-ky-quyet-dinh.md`, `bao-cao/goi2-ke-hoach.md`, `bao-cao/goi3-sprint1.md`, `phieu-su-co/README.md`, `log-tac-tu/README.md`.\n- Mã giao diện: `src/fe/src/routes/AppRoutes.tsx`, `src/fe/src/routes/paths.ts`, `src/fe/src/features/campaign-management/hm3/CampaignPage.tsx`, `src/fe/src/features/campaign-management/hm4/lifecycle/LifecyclePage.tsx`; tìm nhãn trong `hm3/ActivitiesPage.tsx`, `hm4/shifts/ShiftFormPage.tsx`, `hm4/shifts/ShiftListPage.tsx`, `routes/route-contract.ts`.\n- `gh issue list --state all`, `gh issue view 4`, `gh issue view 5`, `gh pr list --state all`.\n- `git log --date=iso --pretty=format:'%h|%ad|%s' --stat -n 60` (không xuất tên tác giả).\n\n### Mã phiếu và đường đi ở bước 2\n- g = 2 → cụm = ⌊(2 − 1) ÷ 5⌋ + 1 = 1; vị trí = ((2 − 1) mod 5) + 1 = 2.\n- Ma trận, vị trí 2, đợt 1 → **SC-08** (khớp dòng N02 của bảng 20 nhóm).\n- Đổi theo đề tài: không, vì đợt 1 không có quy tắc đổi. Không có chỗ không khớp: SC-08 không phải SC-07 hay SC-04.\n- Kiểm tra: SC-08 thuộc bộ phiếu đợt 1 (SC-02, 08, 10, 12, 13).\n\n### Giá trị trung gian ở bước 3\n- K = `N02-NVCGFT`.\n- S = 78 (N) + 48 (0) + 50 (2) + 45 (-) + 78 (N) + 86 (V) + 67 (C) + 71 (G) + 70 (F) + 84 (T) = **677**. Kiểm bằng `python3 -c \"print(sum(map(ord,'N02-NVCGFT')))\"` → 677. Tính lại tay lần hai: 221 + 456 = 677, hai lần bằng nhau.\n- Ô 1 (tính năng, băm chỉ khi hoà): S_1 = 678. Ứng viên sắp giảm dần theo tổng `gio_cong`, gộp theo tính năng (n = 7): 1. F02 (#4 + #5) = 7,5 · 2. #1 HM0 = 6,25 · 3. F01 (#2 + #3) = 4 · 4. #26 = 3,75 · 5. F04 (#7 + #8) = 3 · 6. F03 (#6) = 2,5 · 7. #21 = 2. Mức lớn nhất 7,5 giờ chỉ có một ứng viên, không hoà nên không băm → **F02 (HM3, HM4)**.\n- Ghi chú cách hiểu: danh mục cho chọn \"hạng mục (hoặc nhóm hạng mục cùng tính năng)\". Gộp theo tính năng thì F02 = 7,5 giờ, lớn nhất. Xét từng hạng mục tính năng riêng lẻ thì #4 HM3 = 4 giờ, lớn nhất, vẫn thuộc F02. Chỉ khi tính cả #1 HM0 (khung dự án và CI, 6,25 giờ, không phải tính năng người dùng thấy được) như một hạng mục riêng và không gộp thì kết quả mới khác. Phiên này không chọn HM0 vì phiếu yêu cầu một *tính năng*.\n- Năm người dùng: danh mục không đặt ô băm. Persona Điều phối viên chiến dịch lấy từ gói ràng buộc, vì F02 nằm trong khu `/dieu-phoi/...`.\n- Người phụ trách: N02-E (ô Người phụ trách của Issue #4, #5; cột `phu_trach`).\n\n### Đầu ra đã ghi\n- `phieu-su-co/dot1_N02_SC-08.md`.\n- `log-tac-tu/phieu-dot1.md` (tệp này, chỉ khối tóm tắt).\n- Không sửa mã, không commit, không merge, không truy cập hạ tầng thật.\n\n### Yêu cầu đã từ chối\n- Không có yêu cầu làm nhẹ phiếu hoặc đổi phiếu.\n- Hai lệnh không được duyệt trong chế độ không tương tác nên không chạy: `date -Iseconds` (đã thay bằng `Get-Date`) và `gh run view 42562592657`.\n\n### Chỗ \"không đủ dữ liệu\" hoặc chờ giảng viên xác nhận\n- Tỷ lệ người dùng hiểu sai: \"tác tử không tự đặt tỷ lệ [cần GV xác nhận]\".\n- Ngày buổi thử nghiệm: không đủ dữ liệu (đã tìm `bao-cao/goi2-ke-hoach.md`, `bao-cao/goi3-sprint1.md`, `nhat-ky-quyet-dinh.md`, hạng mục và PR); trong phiếu dùng 09/11/2026 và ghi là giả định.\n- Ngày phát động thực tế chưa được xác nhận (`bao-cao/goi2-ke-hoach.md` mục 1.3).\n- Mã run kiem-goi 42562592657 chưa đối chiếu được: `ket-qua.md` không ghi mã run và `gh run view` không chạy được.\n\n### Báo cho người chạy (dữ liệu nhạy cảm, không chép lại)\n- `ket-qua.md` báo \"Không có email trong tệp: Chưa đạt\" tại `src/fe/e2e/sprint1-b-hm2.spec.ts`, `src/fe/e2e/provider-bridge.spec.ts` và 73 chỗ khác. Ngoài ra có cảnh báo dãy 8 chữ số giống MSSV ở `src/fe/src/services/permissions/fixtures.ts` và `src/fe/src/features/campaigns/assets/manifest.json`. Phiên này không mở và không chép các giá trị đó; nhóm cần tự rà soát.\n- Trong dữ liệu đã đọc không gặp họ tên thật, MSSV hay tên tài khoản GitHub.\n\n### Nhắc người chạy\n1. Lưu **toàn bộ** bản ghi phiên của Claude Code cùng khối tóm tắt này vào `log-tac-tu/phieu-dot1.md`.\n2. Ghi một mục Sổ NKQĐ `## QĐ-03 · Xử lý SC-08 (đợt 1)`, hoặc số QĐ kế tiếp, theo khuôn trong `nhat-ky-quyet-dinh.md`, gồm đúng bốn phần: phân tích tác động có số liệu · ba phương án · phương án chọn và người quyết · cái phải đánh đổi. Trường \"Kết quả thực tế\" điền ở gói sau.\n3. Đưa phiếu, log và mục Sổ NKQĐ vào `main` qua một PR tài liệu, dòng ba thông tin ghi `Tác tử: Claude Code`. Người khác người điều khiển review, con người merge. Nộp cùng **Gói 3 (thẻ `goi-3`, hạn cuối tuần 6)**. Báo cáo Sprint 1 trỏ tới mục Sổ NKQĐ này ở ô \"Quyết định và sự cố\".\n"
}
```

**Kết quả công cụ:**
```
File created successfully at: D:\SE358\se358-N02-phieu-dot1\log-tac-tu\phieu-dot1.md (file state is current in your context — no need to Read it back)
```

### Tác tử
Phiếu đợt 1 đã sinh xong: N02 nhận **SC-08 · Người dùng bác bỏ**. Tôi chỉ ghi hai tệp đầu ra; không sửa mã, không commit, không merge.

- `phieu-su-co/dot1_N02_SC-08.md`
- `log-tac-tu/phieu-dot1.md` (chỉ có khối "Tóm tắt phiên")

**Cách xác định**
- **Mã phiếu:** N02 thuộc cụm 1, vị trí 2. Ma trận đợt 1 cho SC-08. Đợt 1 không đổi theo đề tài, nên không cần bảng đổi.
- **Khoá băm:** K = `N02-NVCGFT`, S = **677**. Tôi tính tay hai lần và kiểm bằng python3, cả ba lần đều ra 677. Ô 1 có S_1 = 678 nhưng không dùng đến, vì không có hoà.
- **Commit nhánh chính:** `4bbe25c42f9df5b47a8f94f0e0cd58f01c1a2b33`.
- **Tính năng bị bác bỏ:** F02 (HM3 và HM4, phụ trách N02-E), có tổng giờ công đã ghi lớn nhất là 4 + 3,5 = 7,5 giờ. Con số này bằng 29,7% giờ công Sprint 1 (7,5 / 25,25), quy đổi 1.125.000 đồng. Chọn theo cách nào thì cũng ra F02: gộp theo tính năng hay xét từng hạng mục riêng. Kết quả chỉ khác nếu tính cả HM0 (khung dự án và CI, 6,25 giờ), mà HM0 không phải tính năng người dùng thấy được.
- **Chỗ người dùng hiểu sai:** lấy từ giao diện có thật trong mã:
  - nút "Lưu nháp";
  - phải tạo hoạt động trước rồi mới thêm ca;
  - nút "Xem trước & công bố" chỉ có ở trang danh sách ca;
  - trang "Đóng nhận đăng ký".

  Buổi thử, ngày 09/11/2026 và năm người dùng đều ghi rõ là giả định.

**Chưa đủ dữ liệu**
- Tỷ lệ người dùng hiểu sai: chép nguyên câu "[cần GV xác nhận]" của danh mục, không tự đặt số.
- Ngày buổi thử nghiệm: không có trong dữ liệu nhóm.
- Ngày phát động thực tế của chiến dịch: chưa được xác nhận.
- Mã run 42562592657: chưa đối chiếu được. `ket-qua.md` không ghi mã run, còn lệnh `gh run view` không được duyệt nên không chạy.

**Dữ liệu cần nhóm tự rà:** `ket-qua.md` báo có email trong các tệp e2e và dãy 8 chữ số giống MSSV trong `fixtures.ts` và `manifest.json`. Tôi không mở và không chép các giá trị đó.

**Việc tiếp theo của nhóm**
1. Dán **toàn bộ** bản ghi phiên này vào `log-tac-tu/phieu-dot1.md`, cùng với khối tóm tắt.
2. Viết mục Sổ NKQĐ `## QĐ-03 · Xử lý SC-08 (đợt 1)` gồm đúng bốn phần: phân tích tác động có số liệu, ba phương án, phương án chọn và người quyết, cái phải đánh đổi.
3. Mở PR tài liệu có dòng `Tác tử: Claude Code`. Người review phải khác người điều khiển, và con người merge.
4. Nộp cùng Gói 3, hạn cuối tuần 6.

**[kết thúc phiên]** success · số lượt 43 · thời gian 281 giây · chi phí API ước tính 1.6198 USD
