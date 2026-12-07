# Daybook

Daybook is a responsive journal with autosave, AI reflections, mood history, and questions about your past entries.

[Open Daybook](https://daybook.momensalama712.workers.dev)

![Daybook landing page with a sample journal entry](./public/overview.jpg)

## What you can do

- **Write and reflect.** Entries autosave while you write. AI reflections run in the background, so you can keep writing or open the **AI reflection** tab when the mood, theme, and sentiment are ready. If generation fails, you can retry it from the same tab.
- **Look back.** The journal groups entries by date. Mood history plots individual sentiment scores and shows the entry time when you select a point. Dates and times use UTC.
- **Ask your journal.** Answers draw on excerpts from your entries and link to the entries reviewed. A question about your total entry count uses the database directly, including drafts.

<details>
<summary>Mobile editor preview</summary>

<img src="./docs/images/mobile-reflection.png" alt="Daybook’s mobile editor showing the AI reflection tab with a summary, mood, theme, and sentiment score" width="375" />

</details>

## Run locally

You’ll need Node.js 22 or newer, a PostgreSQL database, a [Clerk development application](https://clerk.com/docs/guides/development/managing-environments), and a Groq API key or a local Ollama model.

```sh
git clone https://github.com/momensalama/daybook.git
cd daybook
npm ci
```

Create a `.env` file in the repository root with your PostgreSQL connection string and Clerk development keys.

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/daybook
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
GROQ_API_KEY=
```

Daybook uses Groq by default. Set `GROQ_MODEL` to override `openai/gpt-oss-120b`. Set `GEMINI_API_KEY` to enable optional semantic search on larger sets of excerpts.

```sh
npx prisma migrate deploy
npx prisma generate
npm run dev
```

Open [localhost:3000](http://localhost:3000), sign up, and write a sample entry. Try asking **How many entries do I have?** or a question about what you wrote.

### Run AI locally with Ollama

Start [Ollama](https://docs.ollama.com/api/openai-compatibility) and pull a model.

```sh
ollama pull qwen2.5:1.5b
```

Use these model settings in `.env`. Leave `GEMINI_API_KEY` unset to keep reflection and question processing on your machine. Clerk still handles sign-in.

```dotenv
GROQ_API_KEY=ollama
JOURNAL_AI_BASE_URL=http://127.0.0.1:11434/v1
GROQ_MODEL=qwen2.5:1.5b
```

### Enable the prefilled demo sign-in

Create a dedicated [Clerk development test user](https://clerk.com/docs/guides/development/testing/test-emails-and-phones) with a `+clerk_test` email and a password. Set `DAYBOOK_DEMO_EMAIL` and `DAYBOOK_DEMO_PASSWORD` locally. The prefilled form is enabled only with a Clerk development publishable key. The credentials are visible to visitors, so use a disposable account and sample entries.

## Implementation

Daybook uses Next.js App Router, React, TypeScript, Tailwind CSS, Recharts, Clerk, and Prisma with PostgreSQL. Server actions scope entry reads and writes to the authenticated account. The [reflection workflow](./utils/actions.ts) saves revisions before calling the model and checks that each result still matches the saved revision. The [AI module](./utils/ai.ts) validates the model’s reflection with Zod and selects excerpts for journal questions.

```sh
npm run lint
npx tsc --noEmit
npm run build
```

For a hosted deployment, apply the Prisma migrations to the deployment database and generate the Prisma client before building.

### Cloudflare Workers

Generate the Prisma client and build the Worker with OpenNext.

```sh
npx prisma generate
DAYBOOK_WORKERS_BUILD=1 npx opennextjs-cloudflare build
npx opennextjs-cloudflare preview
```

Set `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` in the build environment. Configure Worker secrets for `CLERK_SECRET_KEY`, `DATABASE_URL`, and `GROQ_API_KEY`. Use the existing hosted PostgreSQL database and a model endpoint reachable from Cloudflare. Add the Worker hostname to the appropriate Clerk instance before testing sign-in.

After building with the production publishable key, deploy with `npx opennextjs-cloudflare deploy`. Keep secrets in Cloudflare's Worker settings.

## Credits

Daybook adapts Scott Moss’s [AI-powered Next.js course project](https://github.com/Hendrixer/fullstack-ai-nextjs).
