# Kora Pulse — What-If Simulator & Digital Twin

\<p align="center">   \*\*A decision-support workspace for campaign simulation, creative intelligence, and governed marketing decisions.\*\* \</p>

\<p align="center">   ![React]\([https://img.shields.io/badge/React-19-61DAFB?logo=react](https://img.shields.io/badge/React-19-61DAFB?logo=react))   ![TypeScript]\([https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript](https://img.shields.io/badge/TypeScript-7-3178C6?logo=typescript))   ![Vite]\([https://img.shields.io/badge/Vite-8-646CFF?logo=vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite))   ![Tailwind]\([https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss))   ![Gemini]\([https://img.shields.io/badge/AI-Google_Gemini-8E75B2?logo=googlegemini](https://img.shields.io/badge/AI-Google_Gemini-8E75B2?logo=googlegemini)) \</p>

---

## Overview

**Kora Pulse** is a campaign decision-support dashboard built around a marketing digital twin. It allows users to explore hypothetical campaign conditions, compare outcomes, inspect channel and creative performance, and record decisions through a governance workflow.

The project uses React, TypeScript, Express, Firebase Authentication, and PostgreSQL.

> Note: Projected figures are illustrative model outputs, not guaranteed business results or live advertising-platform metrics.

## Features

- **What-if simulator:** Conservative, Growth, Stress, and Custom scenarios.
- **Campaign metrics:** Spend, revenue, ROAS, CPA, orders, return rate, and reserve.
- **Campaign audit:** Review channel and ad-set performance.
- **Creative intelligence:** Inspect creative performance and fatigue indicators.
- **Governance controls:** L1, L2, and L3 autonomy levels.
- **Emergency pause:** Pause simulated execution and record the event.
- **Decision reports:** Review governance history and approve pending entries.
- **CSV export:** Export audit and governance information.
- **Authentication:** Google sign-in using Firebase.
- **Workspace persistence:** Save account settings and governance logs in PostgreSQL.

## Technology Stack

| Layer          | Technologies                            |
| -------------- | --------------------------------------- |
| Frontend       | React 19, TypeScript, Vite              |
| Styling        | Tailwind CSS 4                          |
| Icons          | Lucide React                            |
| Server         | Node.js, Express                        |
| Authentication | Firebase Authentication, Firebase Admin |
| Database       | PostgreSQL, Drizzle ORM                 |
| AI integration | Google GenAI SDK                        |

## Project Structure

```text
.
├── server.ts
├── index.html
├── package.json
├── vite.config.ts
├── firebase-applet-config.json
├── src/
│   ├── App.tsx
│   ├── main.tsx
│   ├── index.css
│   ├── components/
│   ├── data/
│   ├── db/
│   ├── lib/
│   ├── middleware/
│   └── types/
└── .env.example
```

## Getting Started

### Prerequisites

- Node.js (current LTS recommended)
- Bun or npm
- Firebase project with Google Authentication
- PostgreSQL database
- Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/nalintiwari36-coder/hackerank-problemstatement.git
cd hackerank-problemstatement
```

### 2. Install dependencies

Using Bun:

```bash
bun install
```

Or npm:

```bash
npm install
```

### 3. Configure environment variables

Copy the example file:

```bash
cp .env.example .env
```

Configure:

| Variable         | Purpose                  |
| ---------------- | ------------------------ |
| `GEMINI_API_KEY` | Gemini API access        |
| `APP_URL`        | Application hosting URL  |
| `SQL_HOST`       | PostgreSQL host          |
| `SQL_USER`       | PostgreSQL username      |
| `SQL_PASSWORD`   | PostgreSQL password      |
| `SQL_DB_NAME`    | PostgreSQL database name |

Configure Firebase client settings in `firebase-applet-config.json` and Firebase Admin credentials securely for the server.

**Never commit real API keys, database passwords, or service-account credentials.**

### 4. Start development server

```bash
bun run dev
```

Or:

```bash
npm run dev
```

The server uses port `3000` by default. Set `PORT` to change it.

### 5. Production build

```bash
bun run build
bun run start
```

## Application Sections

| Section               | Description                                  |
| --------------------- | -------------------------------------------- |
| Simulator             | Compare scenarios and customize assumptions. |
| Campaign Audit        | Review campaign and channel performance.     |
| Creative Intelligence | Analyze creative performance and fatigue.    |
| Decision Report       | Review governance events and export CSV.     |

## Simulation Scenarios

- **Conservative:** Baseline assumptions.
- **Growth:** Higher-spend growth scenario.
- **Stress:** Tests adverse CPA and return-rate changes.
- **Custom:** Adjust spend, CPA shock, frequency cap, and return-rate shock.

The current sample model includes a $45,000 spend cap and an 8% return-rate guardrail. These are application parameters, not universal marketing benchmarks.

## Governance Levels

| Level | Workflow                             |
| ----- | ------------------------------------ |
| L1    | Analysis and advisory only           |
| L2    | Human approval required              |
| L3    | Bounded automated execution workflow |

## API Endpoints

| Method | Endpoint                          | Description                  |
| ------ | --------------------------------- | ---------------------------- |
| GET    | `/api/workspace`                  | Load user workspace          |
| PUT    | `/api/workspace/theme`            | Save theme                   |
| PUT    | `/api/workspace/config`           | Save simulator configuration |
| POST   | `/api/workspace/logs`             | Create governance log        |
| PATCH  | `/api/workspace/logs/:id/approve` | Approve a governance entry   |

All these endpoints require a valid Firebase ID token.

## Security Notes

- Browser local storage provides a local fallback.
- Signed-in workspace data is stored in PostgreSQL.
- Server endpoints verify Firebase ID tokens.
- Keep secrets outside source control.
- Validate model assumptions against real campaign data before operational decisions.

## Contributing

Contributions are welcome!

1. Fork this repository.
2. Create a feature branch.
3. Make your changes.
4. Run `bun run lint` and `bun run build`.
5. Commit and push your changes.
6. Open a Pull Request.

## Future Improvements

- Live advertising-platform integrations.
- Automated tests for simulation and governance logic.
- Improved model explainability.
- Deployment and database migration documentation.

## License

No license file is currently included. Contact the repository owner before reusing or redistributing this project.

---

\<p align="center">
&#x20; Built to make campaign decisions more measurable, explainable, and accountable.
\</p>
