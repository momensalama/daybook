# AI Journal

Write journal entries, review mood and sentiment trends, and ask questions about past entries.

This project adapts Scott Moss’s [AI-powered Next.js course project](https://github.com/Hendrixer/fullstack-ai-nextjs). This version uses Groq to generate analysis and answers, Gemini to embed entries for search, and customized Clerk sign-in screens.

![Journal overview](./public/overview.jpg)

## How it works

- The [editor](./app/components/Editor.tsx) autosaves text through a [server action](./utils/actions.ts). Analysis output is validated with Zod in the [AI module](./utils/ai.ts).
- [Prisma queries](./utils/prismaQueries.ts) scope journal data to the signed-in user. The question flow builds an in-memory search index from that user’s entries when needed.
- The UI uses Next.js, React, TypeScript, Tailwind CSS, and Recharts. PostgreSQL stores journal entries and their analyses.

## Run locally

Use a local or disposable PostgreSQL database, a Clerk development application, and your own test API keys.

```sh
git clone https://github.com/momensalama/fullstack-nextjs-journal-ai-app.git
cd fullstack-nextjs-journal-ai-app
npm ci
```

Create a root `.env` file. Use the Clerk publishable and secret keys from your development application.

```dotenv
DATABASE_URL=postgresql://USER:PASSWORD@localhost:5432/journal
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=
CLERK_SECRET_KEY=
GROQ_API_KEY=
GEMINI_API_URL=
```

The current code expects the Gemini **API key** in `GEMINI_API_URL`. Keep those values local.

```sh
npx prisma migrate deploy
npx prisma generate
npm run dev
```

Open [localhost:3000](http://localhost:3000), sign in, and try an entry containing sample text. Journal text is processed by external model providers. Use sample data for demos.

`npm run lint` runs the lint check.
