# rajeshkanaka.github.io

Personal site of **Rajesh Pandhare** — technology leader working across AI/ML platforms, database architecture, and engineering leadership.

**Live:** [https://rajeshkanaka.github.io](https://rajeshkanaka.github.io)

## Design

A single-page, typography-first site: warm paper background, Newsreader serif, one quiet accent color, hairline section dividers, and automatic dark mode via `prefers-color-scheme`. Content over decoration.

## Stack

- [TanStack Start](https://tanstack.com/start) + React 19, prerendered to static HTML
- Tailwind CSS v4
- Deployed to GitHub Pages via GitHub Actions (`.github/workflows/deploy.yml`)

## Development

```sh
bun install
bun run dev      # local dev server
bun run build    # static export to dist/client
bun run lint     # eslint + prettier
```

Pushes to `main` build and deploy automatically.
