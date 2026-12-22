# LeetCamp

**Live:** [https://leet-camp.vercel.app/](https://leet-camp.vercel.app/)

### Company-wise LeetCode & DSA Pattern Interview Question Explorer

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Try%20LeetCamp-black?style=for-the-badge)](https://leet-camp.vercel.app/)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-black?style=for-the-badge&logo=github)](https://github.com/vaibhavkumar955584-hub/LeetCamp)
[![Next.js](https://img.shields.io/badge/Next.js-15-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-black?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![SQLite](https://img.shields.io/badge/SQLite-3-black?style=flat-square&logo=sqlite)](https://www.sqlite.org/)

**Prepare smarter. Target the company or master the pattern. Practice the problems that matter.**

[Visit LeetCamp](https://leet-camp.vercel.app/) · [View Source](https://github.com/vaibhavkumar955584-hub/LeetCamp)

---

## What is LeetCamp?

LeetCamp is a company-wise and pattern-wise interview preparation platform that helps developers explore **LeetCode & DSA problems reported in technical interviews**.

Instead of randomly solving hundreds of problems, you can select the company you're targeting or the structural DSA pattern you want to master, using filters such as:

- **Target Organization** (470+ tech companies)
- **DSA Pattern Roadmap** (48 structured algorithm & data structure patterns)
- **Timeframe** (30d, 90d, 6m, all-time)
- **Difficulty** (Basic, Easy, Medium, Hard)
- **Topic Tags & Corporate Cross-References**
- **Frequency & Accuracy Scores**
- **Local Progress Tracking** (Check off solved problems with browser persistence)

The goal is simple:

> **Turn interview preparation from a broad search into a focused, systematic plan.**

---

## Features

- **470+ Company Directories**: Explore categorized interview question banks across top tech companies (Google, Amazon, Meta, Microsoft, Apple, Bloomberg, and more).
- **48 DSA Pattern Roadmaps & Topic Collections**: 2,961+ curated problems across 48 fundamental and advanced data structures and algorithm patterns (Arrays, Strings, Trees, Graphs, Dynamic Programming, Sliding Window, Two Pointers, Tries, Segment Trees, Backtracking, Bit Magic, etc.).
- **Fast SQLite Engine**: 40,600+ total indexed records powered by `better-sqlite3` in WAL mode for sub-millisecond query responses.
- **Local Progress Tracking**: Mark questions as Solved with instant localStorage persistence, CRT progress meters, and solved counters.
- **Recency Timeframe Filtering**:
  - `30 Days` (Recent interview trends)
  - `90 Days` (Quarterly)
  - `6 Months` (Semi-annual)
  - `More than 6 Months`
  - `All-Time`
- **Multi-Select Difficulty**: Real-time filtering by Basic, Easy, Medium, and Hard.
- **Company Cross-Tags**: Pattern questions tagged with corporate interview references (e.g. Amazon, Google, Microsoft, Adobe).
- **Topic Tags and Text Search**: Server-side SQL search across problem titles, companies, and pattern categories.
- **Dynamic Sorting**: Sort questions by Frequency Score, Acceptance Rate, Accuracy %, Difficulty, and Problem Title.
- **Direct Official Links**: Direct links to official LeetCode and problem URLs.
- **Interactive Custom Graph Roadmap (`/custom/graph`)**: Visual day-wise graph canvas (`GraphStructureCanvas`) with Top-to-Bottom (`TB`) and Left-to-Right (`LR`) layouts, draggable nodes with persisted positions (`localStorage`), collapsible topic nodes, zoom/pan/fullscreen controls, custom topic creation, multi-platform URL auto-detection (LeetCode, GeeksforGeeks, AtCoder, CSES, Codeforces, CodeStudio, HackerRank, custom), difficulty/tag/status filters, tree view toggle, and submission history logging (`Solved`, `Attempted`, `Revisit` with language, complexities, link, and notes).
- **Custom DP Section (`/custom/dp`)**: Personalized Dynamic Programming problem tracker with nested categorization and custom question management.
- **Company Comparison, Practice, Prepare, Progress & Lookup**: Dedicated routes for comparing companies (`/compare`), practicing (`/practice`), study plans (`/prepare`), progress overview (`/progress`), and cross-question search (`/lookup`).
- **CRT Phosphor Terminal Aesthetic**: High-contrast, responsive terminal-inspired UI with scanline styling and monospace typography.

---

## Why I Built This

While preparing for technical interviews, two key questions kept coming up:

1. **"What should I actually practice for the company I'm targeting?"**
2. **"How do I practice questions by underlying algorithmic patterns rather than random lists?"**

LeetCamp makes both processes effortless in one unified terminal interface.

---

## Explore the App

### 1. Company Directory
Explore interview question collections across **470+ companies**. Choose a company and get a dedicated problem explorer with frequency rankings, recency windows (30d, 90d, 6m, all-time), and corporate pattern cross-references.

### 2. DSA Patterns & Topic Roadmaps
Explore **48 DSA Patterns** structured across 6 Roadmap Pillars:
1. *Core Data Structures* (Arrays, Strings, Linked Lists, Doubly/Circular Linked Lists, Stacks, Queues, Deques)
2. *Trees & Hierarchies* (Tree, Binary Tree, BST, AVL Tree, Segment Tree, Binary Indexed Tree, Trie)
3. *Graphs & Networks* (Graph, BFS, DFS, Topological Sort, Shortest Path, Disjoint Set)
4. *Algorithmic Techniques* (Two Pointers, Sliding Window, Binary Search, Searching, Sorting, Prefix Sum, Kadane)
5. *Dynamic Programming & Recursion* (Dynamic Programming, LCS, Recursion, Backtracking, Divide & Conquer, Greedy)
6. *Math & Advanced Concepts* (Bit Magic, Mathematics, Number Theory, Combinatorial, Game Theory, Matrix, Geometric, Sqrt Decomposition, Heap, Hashing, Map, Set)

### 3. Custom Graph Roadmap (`/custom/graph`)
Build and track a personalized, day-wise Graph bootcamp roadmap:
- Pre-seeded with a 4-day progression (**Terminology & Representation**, **BFS Traversal**, **DFS & Grid Problems**, and **Cycle Detection (BFS)**) across LeetCode, GeeksforGeeks, AtCoder, and more.
- Switch between interactive **Graph View** (`TB` / `LR` hierarchy, drag-to-reposition, zoom/pan, fullscreen, collapsible topics) and **Tree View**.
- Click any problem node to open the detail modal for notes, tags, revision flags, difficulty, and **submission history records** (status, language, time/space complexity, submission URL, notes).
- Paste any supported problem URL to auto-detect its platform and suggest a clean title.

### 4. Custom DP Tracker (`/custom/dp`)
Manage a personalized Dynamic Programming problem list with nested categorization and progress tracking.

---

## Preview

<img width="1502" height="738" alt="LeetCamp Screenshot" src="https://github.com/user-attachments/assets/2508c7d3-a4b8-4dbd-8fb7-9c8121a90aa3" />

---

## Current Dataset

| Metric | Count |
|---|---:|
| Organizations | 470+ |
| DSA Patterns | 48 Categories |
| Pattern Questions | 2,961+ |
| Company Question Records | 37,700+ |
| Total Indexed Records | 40,670+ |

The dataset is organized for fast company-wise and pattern-wise querying and filtering.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend Framework | Next.js 15 (App Router, React 18, TypeScript) |
| Styling | Tailwind CSS |
| Database | SQLite 3 |
| Database Driver | `better-sqlite3` (WAL Mode) |
| Icons | Lucide React |
| Runtime | Node.js 20+ |
| Deployment | Docker / Render / Railway / VPS |

---

## Architecture

### System Overview (Component Diagram)

```mermaid
flowchart TB
    subgraph Data["Data & Ingestion Layer"]
        CSV1["Company CSVs (470+ orgs)"]
        CSV2["Pattern CSVs (48 topics)"]
        ING["scripts/ingest.ts"]
        DB[("SQLite problems.db (WAL Mode)")]
        CSV1 --> ING
        CSV2 --> ING
        ING --> DB
    end

    subgraph Server["Next.js 15 App Router & APIs"]
        API_C["/api/companies/*"]
        API_P["/api/patterns/*"]
        API_Q["/api/questions/search"]
        API_PL["/api/plan/generate"]
        API_DP["/api/mydp/questions"]
        API_AI["/api/ai/companies"]
        API_AUTH["/api/auth/*"]
        DB --> API_C
        DB --> API_P
        DB --> API_Q
        DB --> API_PL
    end

    subgraph Client["Frontend Views & Local State"]
        PAGES["Company, Pattern, Compare, Practice, Prepare, Progress, Lookup"]
        GRAPH["/custom/graph (GraphStructureCanvas + Tree View)"]
        DP["/custom/dp (CustomDPSection)"]
        LS[("Browser localStorage")]
        API_C --> PAGES
        API_P --> PAGES
        API_Q --> PAGES
        API_PL --> PAGES
        API_AI --> GRAPH
        API_AUTH --> GRAPH
        API_AUTH --> DP
        API_DP --> DP
        PAGES <--> LS
        GRAPH <--> LS
    end

    EXT["Official Problem Links (LeetCode, GFG, AtCoder, CSES, Codeforces)"]
    PAGES --> EXT
    GRAPH --> EXT
```

### How It Works (Request & Interaction Flow)

```mermaid
sequenceDiagram
    actor User
    participant UI as Next.js UI
    participant API as API Routes
    participant DB as SQLite (problems.db)
    participant LS as localStorage

    Note over User,LS: Exploring Company / Pattern Problems
    User->>UI: Open /company/[name] or /patterns/[pattern]
    UI->>API: GET /api/companies/:company/problems (filters, sort, page)
    API->>DB: Indexed SQL query (WAL mode)
    DB-->>API: Matching rows & metadata
    API-->>UI: Paginated JSON response
    User->>UI: Mark problem as Solved
    UI->>LS: Save progress locally

    Note over User,LS: Custom Graph Roadmap (/custom/graph)
    User->>UI: Paste problem URL
    UI->>UI: detectPlatformFromUrl() parses platform & title
    User->>UI: Drag node / toggle TB-LR / collapse topic / log submission
    UI->>LS: Persist positions, status, notes & submissions
```

### Custom Graph Data Model (UML Class Diagram)

```mermaid
classDiagram
    class CustomTopicNode {
        +string id
        +string name
        +string? dayLabel
        +string? parentTopic
        +string? description
    }

    class CustomGraphProblem {
        +string id
        +string title
        +string url
        +number addedAt
        +string? category
        +PlatformType? platform
        +string? difficulty
        +string? notes
        +string[]? tags
        +string? solvedOn
        +boolean? revision
        +SubmissionRecord[]? submissions
    }

    class SubmissionRecord {
        +string id
        +string status
        +string language
        +string? timeComplexity
        +string? spaceComplexity
        +string? submissionUrl
        +string? notes
        +string submittedAt
    }

    CustomTopicNode "1" --> "*" CustomGraphProblem : groups
    CustomGraphProblem "1" --> "*" SubmissionRecord : tracks
    CustomTopicNode "0..1" --> "*" CustomTopicNode : parentTopic
```

---

## Project Structure

```text
LeetCamp/
├── data/
│   ├── problems.db                        # SQLite database (40,670+ records)
│   ├── patterns/                          # 48 DSA Pattern CSV collections
│   └── leetcode-company-wise-problems/    # Raw CSV datasets for 470+ companies
│
├── scripts/
│   └── ingest.ts                          # CSV parser and SQLite ingestion script
│
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── ai/companies/              # AI company suggestions
│   │   │   ├── auth/                      # Guest login & session endpoints
│   │   │   ├── companies/                 # Company directories, compare, problems, patterns & topics
│   │   │   ├── mydp/questions/            # Custom DP questions endpoint
│   │   │   ├── patterns/                  # DSA pattern directories & problem queries
│   │   │   ├── plan/generate/             # Preparation plan generator
│   │   │   ├── questions/search/          # Question lookup search endpoint
│   │   │   └── health/                    # Health check endpoint
│   │   ├── company/[company]/             # Company problem explorer page
│   │   ├── compare/                       # Company comparison page
│   │   ├── custom/
│   │   │   ├── dp/                        # Custom DP tracker page
│   │   │   └── graph/                     # Interactive custom graph roadmap page
│   │   ├── lookup/                        # Question lookup page
│   │   ├── patterns/                      # DSA patterns directory page
│   │   │   └── [pattern]/                 # Pattern problem explorer page
│   │   ├── practice/                      # Practice center page
│   │   ├── prepare/                       # Preparation dashboard page
│   │   ├── progress/                      # Progress dashboard page
│   │   ├── globals.css                    # Global CSS and CRT scanlines
│   │   ├── layout.tsx                     # Root layout
│   │   └── page.tsx                       # Main directory leaderboard
│   │
│   ├── components/
│   │   ├── custom/
│   │   │   ├── CustomDPSection.tsx        # Custom DP tracker UI
│   │   │   ├── CustomGraphSection.tsx     # Custom Graph section (graph/tree toggle, filters, auth)
│   │   │   ├── DPProblemsData.ts          # DP seed dataset
│   │   │   ├── GraphProblemModal.tsx      # Problem detail & submission history modal
│   │   │   ├── GraphProblemsData.ts       # 4-day graph bootcamp seed topics & problems
│   │   │   ├── GraphStructureCanvas.tsx   # Interactive TB/LR graph canvas with drag/zoom/pan
│   │   │   └── graphUtils.ts              # Types, platform metadata & URL auto-detection
│   │   ├── BootSequence.tsx               # Terminal boot animation
│   │   ├── CommandPalette.tsx             # Command palette
│   │   ├── CompanyDirectory.tsx           # Company directory component
│   │   ├── PatternDirectory.tsx           # DSA Pattern directory component
│   │   ├── PatternExplorer.tsx            # Pattern problem explorer table with checkboxes
│   │   ├── ProblemExplorer.tsx            # Company problem table with filters & pagination
│   │   └── Navbar.tsx                     # Unified search bar (Company + Pattern) and header
│   │
│   └── lib/
│       ├── auth.ts                        # Auth helpers
│       ├── customDpDb.ts                  # Custom DP storage helpers
│       ├── db.ts                          # Database connection and queries
│       └── userProgress.ts                # User progress helpers
│
├── Dockerfile
├── docker-compose.yml
├── DEPLOYMENT.md
└── package.json
```

---

## Getting Started

### Requirements

- Node.js 18.18+ or Node.js 20+ (Node v22 recommended)
- npm, yarn, or pnpm

### Clone

```bash
git clone https://github.com/vaibhavkumar955584-hub/LeetCamp.git
cd LeetCamp
```

### Install Dependencies

```bash
npm install
```

### Start Development Server

```bash
npm run dev
```

Open:

```text
http://localhost:3000
```

### Production Build

```bash
npm run build
npm start
```

---

## Data Pipeline

To rebuild the database from the available company and pattern datasets:

```bash
npm run ingest
```

The ingestion pipeline:

1. Discovers company CSV datasets across 470+ organizations
2. Discovers 48 DSA pattern CSV collections
3. Normalizes difficulty, timeframe, frequency, acceptance, and accuracy data
4. Writes records into SQLite with dedicated indexes
5. Builds the database used by the application

---

## API Reference

### Companies
```http
GET /api/companies
GET /api/companies?search=Google
```

### Company Problems
```http
GET /api/companies/:company/problems?difficulty=Easy,Medium&timeframe=30_days&sort=frequency&page=1&limit=50
```

### Company Pattern Cross-References
```http
GET /api/companies/:company/patterns
```

### DSA Patterns Directory
```http
GET /api/patterns
GET /api/patterns?search=Tree
```

### DSA Pattern Problems
```http
GET /api/patterns/:pattern?difficulty=Medium,Hard&company=Amazon&sort=accuracy-desc&page=1&limit=50
```

### Health Check
```http
GET /api/health
```

---

## Deployment

LeetCamp supports containerized deployment.

### Docker

```bash
docker compose up -d --build
```

Deployment instructions for Render, Railway, Fly.io, Linux VPS, PM2, and Nginx are available in [DEPLOYMENT.md](DEPLOYMENT.md).

---

## Contributing

Contributions are welcome. Some areas for enhancement:

- Additional interview data sources and patterns
- Performance optimizations
- New visual analytics and topic mastery graphs
- Community company interview updates

Before opening a pull request, please ensure the project builds cleanly (`npm run build`).

---

## Data and Attribution

The interview-frequency dataset is derived from public community interview archives.

LeetCamp does not store or reproduce proprietary problem descriptions or official solutions.

All problem links point to corresponding official problem pages.

LeetCode is a registered trademark of LeetCode, LLC.

---

## Live Project

- **Try LeetCamp:** https://leet-camp.vercel.app/
- **Source Code:** https://github.com/vaibhavkumar955584-hub/LeetCamp
