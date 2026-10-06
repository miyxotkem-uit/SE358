# 🌻 SE358 — Cổng Thông Tin Chiến Dịch Tình Nguyện Mùa Hè
### Nền Tảng Đăng Ký Chiến Sĩ, Điều Phối & Minh Bạch Tài Trợ

<p align="left">
  <img src="https://img.shields.io/badge/Vue.js_3-4FC08D?style=for-the-badge&logo=vue.js&logoColor=white" alt="Vue 3" />
  <img src="https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Supabase-3ECF8E?style=for-the-badge&logo=supabase&logoColor=white" alt="Supabase" />
  <img src="https://img.shields.io/badge/PostgreSQL-4169E1?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Cloudflare_Pages-F38020?style=for-the-badge&logo=cloudflare&logoColor=white" alt="Cloudflare" />
  <img src="https://img.shields.io/badge/License-MIT-green.svg?style=for-the-badge" alt="License" />
</p>

---

### 📌 Thông Tin Dự Án

| Hạng mục | Chi tiết |
| :--- | :--- |
| **Môn học** | SE358 |
| **Tên dự án** | **Cổng Thông Tin Chiến Dịch Tình Nguyện Mùa Hè** |
| **Chủ dự án** | **Thinh Phat Ho** ([@miyxotkem](https://github.com/miyxotkem)) |
| **Ngân sách** | 110 triệu VNĐ (Ưu tiên giải pháp tối ưu chi phí hạ tầng ~0đ để dồn lực cho hoạt động) |
| **Thời hạn** | 9 tuần (Bàn giao hoàn chỉnh trước ngày phát động quân) |
| **Kiến trúc** | **Zero-Ops Serverless BaaS** (Vue 3 + Supabase PostgreSQL + Cloudflare + Google Sheets Sync) |
| **Định nghĩa thành công** | Chiến dịch vận hành ổn định, không có người bảo trì server sau khi nhóm dev rút, Điều phối viên không rành công nghệ tự vận hành 100%. |

---

## 📑 Mục Lục

1. [Kiến Trúc Công Nghệ (Tech Stack)](#1-kiến-trúc-công-nghệ-tech-stack)
2. [Cấu Trúc Thư Mục Dự Án](#2-cấu-trúc-thư-mục-dự-án)
3. [Lược Đồ Cơ Sở Dữ Liệu & Bảng Mẫu](#3-lược-đồ-cơ-sở-dữ-liệu--bảng-mẫu)
4. [Hướng Dẫn Cài Đặt & Khởi Chạy (Local Development)](#4-hướng-dẫn-cài-đặt--khởi-chạy-local-development)
5. [Quy Chuẩn Làm Việc Git & GitHub](#5-quy-chuẩn-làm-việc-git--github)
   - [5.1. Ba Điều Cấm](#51-ba-điều-cấm)
   - [5.2. Quy Tắc Đặt Tên Nhánh](#52-quy-tắc-đặt-tên-nhánh)
   - [5.3. Quy Chuẩn Commit Message](#53-quy-chuẩn-commit-message)
   - [5.4. Quy Trình 6 Bước Làm Việc Hàng Ngày](#54-quy-trình-6-bước-làm-việc-hàng-ngày)
   - [5.5. Hướng Dẫn Xử Lý Xung Đột (Conflict)](#55-hướng-dẫn-xử-lý-xung-đột-conflict)
   - [5.6. Phân Vùng Quyền Hạn](#56-phân-vùng-quyền-hạn)

---

## 1. Kiến Trúc Công Nghệ (Tech Stack)

Hệ thống được thiết kế theo mô hình **Zero-Ops** nhằm loại bỏ hoàn toàn chi phí bảo trì server và sự cố sập ứng dụng:

* **Frontend Web:** [Vue 3](https://vuejs.org/) (Composition API, `<script setup lang="ts">`), [Vite](https://vitejs.dev/), TypeScript.
* **Styling & Icons:** [Tailwind CSS](https://tailwindcss.com/) (Hệ màu nhận diện chiến dịch: Volunteer Green `#16A34A`, Accent Amber `#F59E0B`, Ocean Blue `#0284C7`), [Lucide Vue Next](https://lucide.dev/).
* **Backend & Database:** [Supabase](https://supabase.com/) (Managed PostgreSQL 16), tự động cấp RESTful API & Realtime Webhook.
* **Bảo mật Dữ liệu:** PostgreSQL Row Level Security (RLS) bảo vệ dữ liệu CCCD, SĐT của sinh viên khi gọi trực tiếp từ trình duyệt.
* **Kiểm tra Dữ liệu (Validation):** [Zod](https://zod.dev/) chuẩn hóa định dạng SĐT Việt Nam (10 số), CCCD 12 số, MSSV và Email sinh viên.
* **Vận hành Điều phối:** Tự động đồng bộ sang Google Sheets & tiện ích xuất file Excel UTF-8 BOM chuẩn tiếng Việt 1-click.
* **Email Thông báo:** [Resend API](https://resend.com/) gửi email xác nhận nộp đơn và thư trúng tuyển tự động.
* **Hosting & Security:** [Cloudflare Pages](https://pages.cloudflare.com/) / Vercel (Edge Network, tự cấp SSL, chống DDoS, uptime 99.99%).

---

## 2. Cấu Trúc Thư Mục Dự Án

```
SE358_CongThongTinChoChienDichTinhNguyenMuaHe/
├── .github/
│   └── workflows/
│       └── ci.yml               # GitHub Actions CI kiểm tra lint & build tự động
├── database/                    # Định nghĩa CSDL & dữ liệu mẫu
│   ├── README.md                # Hướng dẫn thao tác trên Supabase SQL Editor
│   ├── schema.sql               # Lược đồ 6 bảng CSDL + Index + Triggers + RLS Policies
│   └── mock_data.sql            # Dữ liệu mẫu thực tế tiếng Việt cho chiến dịch
├── src/
│   ├── lib/                     # Các dịch vụ tích hợp cốt lõi
│   │   ├── emailService.ts      # Template email xác nhận & trúng tuyển (Resend)
│   │   ├── sheetsSync.ts        # Tiện ích đồng bộ Google Sheets & xuất CSV Excel
│   │   ├── supabase.ts          # Kết nối Supabase Client (hỗ trợ Mock Fallback)
│   │   └── validation.ts        # Zod Schema kiểm tra hợp lệ CCCD, SĐT, MSSV
│   ├── types/
│   │   └── database.ts          # Định nghĩa kiểu dữ liệu TypeScript đồng bộ schema
│   ├── App.vue                  # Giao diện chính (Khởi tạo ban đầu)
│   ├── main.ts                  # Entrypoint ứng dụng
│   └── style.css                # Cấu hình Tailwind CSS
├── .env.example                 # Biến môi trường mẫu
├── .gitignore                   # Loại trừ file rác và key bảo mật
├── index.html                   # HTML gốc hỗ trợ SEO tiếng Việt
├── package.json                 # Quản lý dependencies & scripts
├── postcss.config.js            # Cấu hình PostCSS
├── tailwind.config.js           # Cấu hình giao diện Tailwind
├── tsconfig.json                # Cấu hình TypeScript
└── vite.config.ts               # Cấu hình Vite bundler
```

---

## 3. Lược Đồ Cơ Sở Dữ Liệu & Bảng Mẫu

Lược đồ CSDL đặt tại thư mục [`database/`](file:///c:/Users/Thinh%20Phat/Documents/UIT/SE358_CongThongTinChoChienDichTinhNguyenMuaHe/database), bao gồm 6 bảng chuẩn hóa:

1. `campaigns`: Quản lý thông tin chiến dịch, chỉ tiêu kinh phí, chỉ tiêu quân số và thời hạn đăng ký.
2. `teams`: Danh sách các mặt trận/đội hình (Mặt trận Chuyển đổi số, Xây cầu nông thôn, Tiếp sức mùa thi...).
3. `volunteers`: Hồ sơ TNV đăng ký (MSSV, CCCD, Trường, SĐT, Kỹ năng, Ảnh thẻ, Trạng thái: `PENDING`, `APPROVED`, `REJECTED`).
4. `sponsors`: Danh mục nhà tài trợ theo hạng mức (Kim cương, Vàng, Bạc), hiện vật và logo.
5. `financial_records`: Sao kê thu - chi minh bạch thời gian thực có đính kèm hóa đơn/chứng từ công khai.
6. `news_posts`: Tin tức, nhật ký chiến dịch và thông báo phỏng vấn.

> 💡 **Xem chi tiết:** Đọc file [`database/README.md`](file:///c:/Users/Thinh%20Phat/Documents/UIT/SE358_CongThongTinChoChienDichTinhNguyenMuaHe/database/README.md) để biết cách chạy SQL chỉ trong 2 phút trên Supabase.

---

## 4. Hướng Dẫn Cài Đặt & Khởi Chạy (Local Development)

### Yêu cầu tiên quyết:
* **Node.js**: Phiên bản `v20.x` hoặc `v22.x` trở lên.
* **Trình duyệt Web**: Chrome, Edge hoặc Firefox.

---

### Các bước cài đặt chi tiết:

#### 🔹 Bước 1: Khởi tạo biến môi trường
Sao chép cấu hình mẫu `.env.example` sang file `.env`:
```bash
cp .env.example .env
```
*(Nếu chưa có khóa Supabase thật, ứng dụng vẫn tự động chạy ở chế độ **Mock Mode**).*

#### 🔹 Bước 2: Khởi tạo CSDL trên Supabase Cloud
1. Đăng nhập [https://supabase.com](https://supabase.com) và tạo 1 Project mới.
2. Mở mục **SQL Editor**, lần lượt dán và chạy:
   - File [`database/schema.sql`](file:///c:/Users/Thinh%20Phat/Documents/UIT/SE358_CongThongTinChoChienDichTinhNguyenMuaHe/database/schema.sql)
   - File [`database/mock_data.sql`](file:///c:/Users/Thinh%20Phat/Documents/UIT/SE358_CongThongTinChoChienDichTinhNguyenMuaHe/database/mock_data.sql)
3. Lấy `URL` và `anon key` trong **Project Settings > API** dán vào file `.env`.

#### 🔹 Bước 3: Cài đặt thư viện & khởi chạy ứng dụng
Mở cửa sổ Terminal tại thư mục gốc của dự án:
```bash
npm install
npm run dev
```
> Truy cập giao diện ứng dụng tại: `http://localhost:5173`

---

## 5. Quy Chuẩn Làm Việc Git & GitHub

Nhóm đảm bảo an toàn cho mã nguồn và phòng tránh tối đa xung đột (conflict), tất cả thành viên **bắt buộc tuân thủ 100%** các quy định dưới đây.

### 5.1. Ba Điều Cấm

> [!CAUTION]
> 1. **TUYỆT ĐỐI KHÔNG** `git push` trực tiếp lên nhánh `main` hoặc `develop`. Mọi thay đổi đều phải thông qua Pull Request (PR).
> 2. **TUYỆT ĐỐI KHÔNG** commit các file nhạy cảm (`.env`), file rác của hệ điều hành, hay thư mục phụ thuộc (`node_modules/`, `dist/`).
> 3. **TUYỆT ĐỐI KHÔNG** tự ý can thiệp vào mã nguồn module của người khác khi chưa có sự thống nhất trước.

---

### 5.2. Quy Tắc Đặt Tên Nhánh

Mọi nhánh chức năng phải được tách từ nhánh **`develop`** mới nhất:

| Loại công việc | Định dạng đặt tên | Ví dụ cụ thể |
| :--- | :--- | :--- |
| **Tính năng Đăng ký (Volunteer)** | `feat/vol-<tên-chức-năng>` | `feat/vol-registration-form`, `feat/vol-lookup-status` |
| **Tính năng Nhà tài trợ & Báo cáo** | `feat/sponsor-<tên-chức-năng>` | `feat/sponsor-metrics-widget`, `feat/sponsor-finance-page` |
| **Tính năng Điều phối viên** | `feat/admin-<tên-chức-năng>` | `feat/admin-sheets-sync`, `feat/admin-export-excel` |
| **Sửa lỗi (Bugfix)** | `fix/<tên-lỗi>` | `fix/phone-validation-regex`, `fix/cccd-duplicate-check` |
| **Tối ưu / Cấu hình** | `chore/<nội-dung>` hoặc `refactor/<nội-dung>` | `chore/update-dependencies`, `refactor/supabase-client` |

---

### 5.3. Quy Chuẩn Commit Message

Sử dụng định dạng **Conventional Commits** để thể hiện rõ ràng mục đích thay đổi:

| Tiền tố | Mô tả mục đích | Ví dụ minh họa |
| :--- | :--- | :--- |
| `feat(scope)` | Bổ sung tính năng mới | `feat(form): bổ sung kiểm tra 12 số CCCD và SĐT VN` |
| `fix(scope)` | Vá lỗi hệ thống | `fix(lookup): sửa lỗi tra cứu không hiển thị tên đội hình` |
| `style(scope)` | Căn chỉnh CSS, giao diện (không đổi logic) | `style(landing): chuẩn hóa bảng màu xanh tình nguyện và font chữ` |
| `refactor(scope)` | Tái cấu trúc mã nguồn, dọn dẹp logic | `refactor(sheets): tối ưu hàm xuất file Excel hỗ trợ tiếng Việt` |
| `docs(scope)` | Bổ sung, điều chỉnh tài liệu | `docs(readme): làm mới hướng dẫn CSDL và quy chuẩn dự án` |

---

### 5.4. Quy Trình 6 Bước Làm Việc Hàng Ngày

Khi bắt đầu ca làm việc hoặc triển khai tính năng mới, hãy thực hiện tuần tự:

```mermaid
graph LR
    A["1. Pull develop"] --> B["2. Tạo branch mới"]
    B --> C["3. Code & Atomic Commit"]
    C --> D["4. Đồng bộ develop"]
    D --> E["5. Đẩy nhánh & Tạo PR"]
    E --> F["6. Review & Squash Merge"]
```

#### 1️⃣ Bước 1: Đồng bộ nhánh `develop` mới nhất về máy
```bash
git checkout develop
git pull origin develop
```

#### 2️⃣ Bước 2: Khởi tạo nhánh mới từ `develop`
```bash
git checkout -b feat/vol-registration-form
```

#### 3️⃣ Bước 3: Code và Commit từng phần nhỏ (Atomic Commits)
Không dồn toàn bộ công việc vào một commit lớn. Hoàn tất từng hàm/component -> Kiểm tra chạy ổn định -> Commit ngay:
```bash
git status
git add src/lib/validation.ts
git commit -m "feat(validation): hoàn thiện schema kiểm tra form đăng ký"
```

#### 4️⃣ Bước 4: Kéo cập nhật từ `develop` trước khi mở PR *(Rất quan trọng để tránh conflict)*
```bash
git checkout develop
git pull origin develop
git checkout feat/vol-registration-form
git merge develop
```
* **Không xung đột:** Git sẽ tự động hợp nhất an toàn.
* **Có xung đột:** Tham khảo ngay mục [5.5](#55-hướng-dẫn-xử-lý-xung-đột-conflict) bên dưới.

#### 5️⃣ Bước 5: Đẩy nhánh lên remote và tạo Pull Request
```bash
git push -u origin feat/vol-registration-form
```
1. Truy cập repo trên GitHub.
2. Nhấn nút **Compare & pull request**.
3. **Lưu ý cấu hình nhánh:** `base: develop` ⬅️ `compare: feat/vol-registration-form`.
4. Điền đầy đủ thông tin mô tả các thay đổi.

#### 6️⃣ Bước 6: Kiểm tra CI, Review & Merge
1. Đợi GitHub Actions CI hoàn tất kiểm tra tự động (**All checks have passed**).
2. Thông báo đến Tech Lead hoặc người đánh giá phản biện.
3. Sau khi nhận được **Approve**, tiến hành **Squash and merge** vào `develop`.
4. Dọn dẹp nhánh cục bộ:
```bash
git branch -d feat/vol-registration-form
```

---

### 5.5. Hướng Dẫn Xử Lý Xung Đột (Conflict)

Khi chạy `git merge develop` gặp thông báo `CONFLICT (content): Merge conflict in ...`:

1. **Giữ bình tĩnh:** Mở VS Code, các file có xung đột sẽ được đánh dấu màu cam/đỏ.
2. **Kiểm tra vùng xung đột:**
   - `Current Change`: Code trên nhánh bạn đang viết.
   - `Incoming Change`: Code mới từ `develop` do thành viên khác vừa cập nhật.
3. **Lựa chọn xử lý:** Sử dụng công cụ của VS Code (`Accept Current`, `Accept Incoming`, hoặc `Accept Both`).
4. **Nguyên tắc phối hợp:** Nếu xung đột logic của người khác, hãy trao đổi trực tiếp với tác giả đoạn code đó; tuyệt đối không tự ý xóa code của đồng đội.
5. **Hoàn tất merge:**
   ```bash
   npm run build   # Kiểm tra tính toàn vẹn cú pháp sau khi giải quyết conflict
   git add .
   git commit -m "merge: giải quyết conflict với nhánh develop"
   git push origin feat/vol-registration-form
   ```

---

### 5.6. Phân Vùng Quyền Hạn

* **Data & Core Logic:** Chịu trách nhiệm schema CSDL, validation Zod, kết nối Supabase, đồng bộ Sheets.
* **UI & UX Designer / Dev:** Chịu trách nhiệm thiết kế giao diện, responsive mobile, trau chuốt thẩm mỹ.
* **Quản lý Dependencies:** Khi cài thêm gói NPM mới, phải thông báo lên nhóm để các thành viên khác chạy lại `npm install` khi đồng bộ code.
* **Cấu hình dùng chung:** Mọi thay đổi ở root (`.github/`, `.env.example`, `package.json`) phải được thống nhất qua **Tech Lead**.
