<p align="center">
  <img src="assets/banner.svg" width="100%" alt="Mùa Hè Xanh — volunteer shifts that never oversell the last spot" />
</p>

<p align="center">
  <a href="#overview">Overview</a> &nbsp;·&nbsp;
  <a href="#highlights">Highlights</a> &nbsp;·&nbsp;
  <a href="#architecture">Architecture</a> &nbsp;·&nbsp;
  <a href="#getting-started">Getting started</a> &nbsp;·&nbsp;
  <a href="#documentation">Docs</a> &nbsp;·&nbsp;
  <a href="#team">Team</a>
</p>

<br />

## Overview

**Mùa Hè Xanh** is a web portal for summer volunteer campaigns. Coordinators publish campaigns and shifts, volunteers find and book shifts with limited places, and sponsors read the published results without an account. It is a **React** web app on a **Spring Boot** API with **PostgreSQL**, and sign-in through **Supabase Auth**. The hard rule: **a shift never takes more volunteers than it has places**, even when two people go for the last one at the same moment.

| Course | Lecturer | Team | Timeline | Status |
| :-- | :-- | :-- | :-- | :-- |
| SE358 · Software Development Project Management (Quản lý dự án phát triển phần mềm) · UIT, VNU-HCM | Dr. Lê Văn Tuấn | 5 members | Oct – Dec 2026 | Completed |

## Highlights

<table>
  <tr>
    <td width="33%" valign="top">
      <b>No oversold shifts</b><br />
      <sub><code>ParticipationService</code> locks the shift row, then recounts confirmed places; database triggers check capacity again. <code>RegistrationRaceIntegrationTest</code> races two volunteers for the last place.</sub>
    </td>
    <td width="33%" valign="top">
      <b>Safe to retry</b><br />
      <sub>Registering, moving and cancelling carry an <code>Idempotency-Key</code>, so resending after a dropped connection returns the first result instead of acting twice.</sub>
    </td>
    <td width="33%" valign="top">
      <b>Personal schedule</b><br />
      <sub>Volunteers see their shifts, move to another shift in the same campaign or cancel before the deadline; overlapping shifts are rejected.</sub>
    </td>
  </tr>
  <tr>
    <td valign="top">
      <b>Campaign workspace</b><br />
      <sub>Coordinators draft, preview, publish and close campaigns with activities, shifts and a cover photo, and export registrations to <code>.xlsx</code>.</sub>
    </td>
    <td valign="top">
      <b>Attendance with a trail</b><br />
      <sub><code>AttendanceService</code> opens at the shift's start time and closes after it ends; correcting a mark or reopening a closed shift needs a reason.</sub>
    </td>
    <td valign="top">
      <b>Published reports</b><br />
      <sub><code>ReportService</code> computes every figure on the server and freezes it as a snapshot; only a published snapshot is public, and it can be withdrawn.</sub>
    </td>
  </tr>
</table>

## Architecture

```mermaid
flowchart LR
    U["Volunteer · Coordinator · Sponsor"] --> WEB["Web app<br/>React + Vite"]
    WEB -- "sign-in" --> AUTH["Supabase Auth"]
    WEB -- "REST /api/v1 + JWT" --> API["Spring Boot API<br/>Java 21"]
    API -. "verifies JWT" .-> AUTH
    API -- "Spring JDBC" --> DB[("PostgreSQL 16<br/>constraints · triggers")]
```

A client–server app with a layered API: controllers, services and repositories under `src/be`, using plain SQL through Spring JDBC so that locks and transactions stay explicit. Supabase handles passwords and sessions only. The API reads role, account status and campaign assignments from PostgreSQL on every request (`AccessService`) and ignores any role claimed in the token. Rules that must survive concurrent requests are enforced twice, in the service and in database triggers.

<details open>
<summary><b>Tech stack</b></summary>
<br />

| Layer | Technology |
| :-- | :-- |
| Frontend | React 19 · TypeScript 6 · Vite 8 · Tailwind CSS 4 · React Router 7 |
| Backend | Java 21 · Spring Boot 3.3 · Spring Security (OAuth2 resource server) · Spring JDBC |
| Data | PostgreSQL 16 · triggers (PL/pgSQL) · 8 SQL migrations |
| Auth | Supabase Auth (JWT) · roles: volunteer, coordinator, primary coordinator |
| Tests | JUnit with embedded PostgreSQL · Node.js test runner · Playwright |
| Local setup | Docker Compose |

</details>

<details open>
<summary><b>Project structure</b></summary>
<br />

```text
SE358/
├── src/
│   ├── be/            Spring Boot API (controller, service, repository, security)
│   └── fe/            React app (src/features by feature, e2e/ for Playwright)
├── database/          schema.sql, migrations V1–V8, sample data, data design notes
├── docs/              run and test guide, integration notes, handover documents
├── bao-cao/           course reports (package 2 – 6, cross review)
├── nhat-ky-quyet-dinh.md  decision log
├── log-tac-tu/        logs of pull requests written with AI agents
├── phieu-su-co/       simulated incident tickets
├── scripts/           course checks for pull requests and submissions
├── tools/             Maven launcher and the one-command test runner
└── docker-compose.yml PostgreSQL + API for local use
```

</details>

## Getting started

You need **Docker** with Compose v2 and **Node.js 20.19+ or 22.12+**. Java is not needed on your machine for this path: the API is built inside Docker.

**1 · Clone**

```bash
git clone https://github.com/miyxotkem-uit/SE358.git
cd SE358
```

**2 · Configure** — nothing is required for local use. To change the database name, user, password or port, copy `.env.example` to `.env` and edit the `POSTGRES_*` values.

**3 · Run**

```bash
docker compose up -d --build      # PostgreSQL on 5436, API on 8080
npm --prefix src/fe ci
npm run dev                       # web app on http://localhost:5173
```

The API takes a few minutes on the first start. Check it at `http://localhost:8080/api/v1/public/campaigns`, which returns two sample campaigns.

This setup covers the public pages. **Signing in needs an auth provider**, and the repository does not ship a Supabase project. There is no public deployment either. Use one of these local options:

<details open>
<summary><b>Sign in locally without Supabase</b></summary>
<br />

**Browser-only demo.** Create `src/fe/.env.local`, run `npm run dev`, open `/dang-nhap` and pick a test account. Data lives in the browser and the API is not used.

```text
VITE_AUTH_MODE=mock
VITE_USE_MOCK=true
VITE_PERMISSION_MODE=mock
```

**Real API with a fake sign-in provider.** `npm run test:bridge` starts the API with an embedded PostgreSQL and test accounts. It needs **JDK 21** but no Docker. The steps are in the [run and test guide](docs/huong-dan-chay-va-kiem-thu.md#thử-đủ-tính-năng-với-backend-thật-không-cần-supabase) *(Vietnamese)*.

</details>

### Tests

```bash
npm --prefix src/fe ci
npx --prefix src/fe playwright install chromium
npm test
```

Needs **JDK 21** (set `JAVA_HOME`), not Docker. It runs the API tests on an embedded PostgreSQL, then frontend type checks, lint and unit tests, then browser tests for sign-in and permissions. Last full run, 17 Dec 2026: 240 passed, 0 failed.

The older mock UI suite (`npm --prefix src/fe run test:e2e`) is kept out of `npm test`: 66 of its 246 cases fail because five early spec files no longer match the interface.

## Documentation

- **[Run and test guide](docs/huong-dan-chay-va-kiem-thu.md)** — full setup, API endpoints, changing ports, troubleshooting, course workflow *(Vietnamese)*
- **[Coordinator handbook](docs/ban-giao/cam-nang-dieu-phoi-vien.md)** — everyday tasks for non-technical coordinators *(Vietnamese)*
- **[Handover file](docs/ban-giao/ho-so-ban-giao.md)** — permissions by role, incidents, known limits, costs, backup and restore *(Vietnamese)*
- **[Data design](database/DATABASE.md)** — tables, constraints and triggers *(Vietnamese)*
- **[Project plan](bao-cao/goi2-ke-hoach.md)** — charter, scope, schedule, budget and risks *(Vietnamese)*
- **[Decision log](nhat-ky-quyet-dinh.md)** — options, choices and measured outcomes *(Vietnamese)*
- **[Final report](bao-cao/goi6-tong-ket.md)** — results, sprint metrics and lessons from working with AI agents *(Vietnamese)*
- **[Remaining backlog](docs/ban-giao/backlog-con-lai.md)** — open items after handover *(Vietnamese)*

## Team

<table>
  <tr>
    <td align="center" width="120"><a href="https://github.com/innguyen"><img src="https://github.com/innguyen.png" width="72" alt="" /><br /><sub><b>Bùi Trần Trọng Nguyên</b></sub></a></td>
    <td align="center" width="120"><a href="https://github.com/nha-blip"><img src="https://github.com/nha-blip.png" width="72" alt="" /><br /><sub><b>Võ Tấn Nhã</b></sub></a></td>
    <td align="center" width="120"><a href="https://github.com/PeterBrr"><img src="https://github.com/PeterBrr.png" width="72" alt="" /><br /><sub><b>Đinh Quang Nhật</b></sub></a></td>
    <td align="center" width="120"><a href="https://github.com/akdark2xx6"><img src="https://github.com/akdark2xx6.png" width="72" alt="" /><br /><sub><b>Phạm Anh Khoa</b></sub></a></td>
    <td align="center" width="120"><a href="https://github.com/miyxotkem"><img src="https://github.com/miyxotkem.png" width="72" alt="" /><br /><sub><b>Hồ Thịnh Phát</b></sub></a></td>
  </tr>
</table>

<sub>Built for SE358 at the University of Information Technology, VNU-HCM. Academic project — no open-source license is granted; all rights reserved by the authors.</sub>
