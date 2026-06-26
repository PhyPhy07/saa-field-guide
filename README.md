# SAA Field Guide ⚡

A local, interactive reference tool for AWS SAA-C03 study — organized by the
official exam domains, with dedicated head-to-head comparison cards for the
service decisions that actually show up on the exam (RDS vs DynamoDB, ALB vs
NLB, SQS vs SNS vs EventBridge, etc).

90s/2000s neon sticker-sheet aesthetic. Mark each topic as **reviewed** or a
**weak spot** by tapping its sticker — progress is saved locally in your
browser (`localStorage`), just for you, and survives restarts.

## Running it

You'll need Node.js installed (v18+ recommended).

```bash
npm install
npm run dev
```

Then open the URL it prints (usually `http://localhost:5173`).

## Building for production / a standalone build

```bash
npm run build
npm run preview
```

This outputs a static `dist/` folder you could also just open directly or
host anywhere if you ever want to.

## Structure

- `src/data/domains.js` — all the actual AWS content: 4 domains, 16 topics,
  6 comparison cards. **This is the file to edit** if you want to add more
  topics, fix something, or expand a section as you keep studying.
- `src/hooks/useProgress.js` — the localStorage-backed progress tracker.
- `src/components/` — TopicCard, ComparisonCard, StatusSticker, ProgressDial.
- `src/App.jsx` / `src/App.css` — layout, nav, and the bulk of the visual
  styling.

## Adding more content later

Open `src/data/domains.js` — each domain has a `topics` array. Copy an
existing topic object's shape (`title`, `summary`, `points`, `gotchas`) to
add a new one. Comparison cards live in the `COMPARISONS` array at the
bottom of the same file, same idea (`left`, `right`, `verdict`).

No build step needed for content edits — just save the file and Vite hot-
reloads it while `npm run dev` is running.
