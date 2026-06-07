# Book Tracker Frontend

Week 5 Lab — CSE 552 Fullstack Software Development in the Age of AI Agents

A Next.js frontend for tracking books and chatting with an AI book assistant powered by Claude.

---

## Tech Stack

- [Next.js](https://nextjs.org/) (App Router)
- TypeScript
- Tailwind CSS

---

## Setup

### 1. Environment variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000
```

Make sure the backend API is running at that address before starting the frontend.

### 2. Install & run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Pages

| Route         | Description                                      |
|---------------|--------------------------------------------------|
| `/`           | Home — book grid with status badges and ratings  |
| `/books`      | Full book list with status filter                |
| `/books/new`  | Add a new book                                   |
| `/books/[id]` | Book detail — update status, rating, or delete   |
| `/chat`       | AI chat assistant                                |

---

## AI Chat Feature

The `/chat` page connects to the backend AI endpoints and supports two modes:

| Mode            | Backend endpoint  | Description                                      |
|-----------------|-------------------|--------------------------------------------------|
| Chat            | `/ai/chat`        | General book discussion                          |
| Recommendations | `/ai/recommend`   | Personalized picks based on your reading history |

### Style Presets

Three system prompt presets can be toggled from the chat UI:

| Preset     | Behaviour                                        |
|------------|--------------------------------------------------|
| Marcus     | Opinionated literature professor persona         |
| Structured | Always formats responses as numbered book cards  |
| Books Only | Redirects off-topic questions back to books      |

Selecting a preset sends a custom `system_prompt` to the backend on each message. Clicking the active preset deselects it and restores the default assistant behaviour.

---

## Project Structure

```text
week-05-frontend/
├── app/
│   ├── layout.tsx          # Root layout with navigation
│   ├── page.tsx            # Home page (book grid)
│   ├── books/
│   │   ├── page.tsx        # Book list
│   │   ├── new/page.tsx    # Add book form
│   │   └── [id]/page.tsx   # Book detail
│   └── chat/
│       └── page.tsx        # AI chat UI
├── .env.local              # NEXT_PUBLIC_API_URL (not committed)
└── tailwind.config.ts
```

---

## Notes

- Each chat mode maintains its own independent conversation history — switching tabs preserves context.
- The `Recommendations` mode works best after adding a few books and marking some as **Read** or **Reading** — the backend injects those into Claude's system prompt.
