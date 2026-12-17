<div align="center">
  <img src="docs/hero.png" alt="Uni-Verse Hero Banner" width="100%" />

  <br />
  <br />

  # 🎓 Uni-Verse
  **Your Academic Super-App. Reimagining the University Experience.**

  <p align="center">
    <a href="https://uni-verse-swart.vercel.app/">
      <img src="https://img.shields.io/badge/Live_Demo-Visit_Platform-6366F1?style=for-the-badge&logo=vercel&logoColor=white" alt="Live Demo" />
    </a>
    <a href="https://github.com/m4n1kya/Uni-Verse/actions">
      <img src="https://img.shields.io/badge/Build-Passing-10B981?style=for-the-badge&logo=githubactions&logoColor=white" alt="Build Status" />
    </a>
    <img src="https://img.shields.io/badge/TypeScript-5.8-3178C6?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript" />
    <img src="https://img.shields.io/badge/React-18.3-20232A?style=for-the-badge&logo=react&logoColor=61DAFB" alt="React" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white" alt="Tailwind CSS" />
    <a href="./LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge" alt="MIT License" />
    </a>
  </p>
</div>

---

## 🚀 Overview

**Uni-Verse** unifies fragmented university portals into a single, ultra-fast, pitch-black glassmorphic workspace. Instead of switching between disconnected apps for bus schedules, digital library notes, faculty directories, cafeteria menus, and placement statistics, students get every essential campus service in one cohesive interface.

👉 **Live Production App:** **[uni-verse-swart.vercel.app](https://uni-verse-swart.vercel.app/)**

---

## ✨ Key Modules

<img src="docs/dashboard.png" alt="Uni-Verse Dashboard" width="100%" />

| Module | Capabilities |
| :--- | :--- |
| 🧭 **Workspace Shell & Copilot** | Global `Ctrl+K` / `⌘K` Omnisearch Command Palette, persistent auth, notification center, and **UniVerse Copilot** interactive assistant. |
| 📚 **E-Books & Academic Hub** | Browse curated course PDFs, PYQs, offline Study Shelf bookmarks, course-aware AI study prompts, and a persistent CGPA Engine synced with Career targets. |
| 🧑‍🏫 **Faculty Directory** | Search 120+ faculty records by department, cabin location, or office hours, with quick-copy emails and persistent 1-on-1 consultation scheduling. |
| 🍔 **Campus Food Court** | Filter outlets and menus by dish or diet, place contactless orders for express pickup tokens (`#TK-xxx`), and re-order from saved token history. |
| 🚌 **Transport Hub** | Track live shuttle telemetry, pin favorite commute routes, toggle persistent ETA arrival alerts, and access 24×7 **Transit SOS** security hotlines. |
| 🎓 **Student Journey** | Track four-year undergraduate milestones, share degree readiness reports, and pin Role/Skill engineering roadmaps. |
| 💼 **Career Hub** | Filter recruiting partners by GPA cutoff, CTC packages, eligibility, and shortlisted targets with multi-criteria sorting and shortlist export. |

---

## 🏗️ Project Structure

```text
Uni-Verse/
├── .github/                 # CI workflows, issue templates & contribution guides
├── docs/                    # Architecture specs (v2.8), API specs & runbooks
├── public/                  # Static assets & downloadable course PDFs
├── src/
│   ├── assets/              # Optimized module & vendor imagery
│   ├── components/
│   │   ├── ai/              # UniVerse Copilot contextual chat panel
│   │   ├── layout/          # MainLayout (Ctrl+K, notifications), Sidebar & BottomNav
│   │   └── ui/              # Accessible Radix UI primitives, SubjectCard & ContentCard
│   ├── data/                # Structured datasets for courses, faculty & companies
│   ├── hooks/               # Custom React hooks (useEscapeKey, useMobile, useToast)
│   ├── lib/                 # Safe localStorage persistence helpers & classname utilities
│   ├── pages/               # Route-level hubs (Index, EBooks, Faculty, FoodCourt, Transport, Journey, Career, NotFound)
│   ├── App.tsx              # Code-split application router & provider hierarchy
│   └── main.tsx             # DOM entrypoint
├── index.html               # HTML root template
├── tailwind.config.ts       # Custom design tokens, animations & color palette
├── tsconfig.json            # TypeScript compiler configuration
└── vite.config.ts           # Vite bundler, manual chunks & path alias setup
```

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | React 18 + TypeScript 5 |
| **Build Tool** | Vite 5 (SWC Compiler) |
| **Styling** | Tailwind CSS + CSS Custom Properties |
| **UI Primitives** | Radix UI + shadcn/ui |
| **Iconography** | Lucide React |
| **Routing & State** | React Router v6 + TanStack Query |
| **Deployment** | Vercel Edge Network |

---

## ⚡ Quick Start

### Prerequisites
- **Node.js** `>= 18.0.0`
- **npm** `>= 9.0.0`

### Installation & Local Development

```bash
# 1. Clone the repository
git clone https://github.com/m4n1kya/Uni-Verse.git

# 2. Navigate into the project directory
cd Uni-Verse

# 3. Install dependencies
npm install

# 4. Start the Vite development server
npm run dev
```

Open **[http://localhost:8080](http://localhost:8080)** (or `http://localhost:5173`) in your browser.

### Production Build

```bash
npm run build
npm run preview
```

---

## 📄 Documentation

Detailed architectural specifications, REST API contracts, database schemas, and security policies are available in the **[`docs/`](./docs/README.md)** directory.

---

## 👨‍💻 Author & License

Designed and engineered by **Manikya N** ([@m4n1kya](https://github.com/m4n1kya)).  
Released under the **[MIT License](./LICENSE)**.
