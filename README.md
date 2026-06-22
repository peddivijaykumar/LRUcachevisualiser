# LRU Cache Visualiser

Interactive LRU cache visualiser built with React, TypeScript, Vite, Tailwind CSS and Framer Motion.

Quick start:

1. Install dependencies

```bash
npm install
```

2. Run dev server

```bash
npm run dev
```

3. Build for production

```bash
npm run build
```

Deployment:
- This is a static client-side app. You can deploy the `dist/` output to Vercel or Netlify. On Vercel, just connect the repo; build command: `npm run build`, output directory: `dist`.

Project structure:

- `src/utils/lru.ts` — LRU cache engine (HashMap + Doubly Linked List)
- `src/store/useStore.ts` — Zustand store for state, history, replay
- `src/components/*` — React UI components
