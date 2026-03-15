# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## ⚠️ CRITICAL RULE: Documentation First — NO EXCEPTIONS

> **STOP. Before writing a single line of code, Claude Code MUST:**
> 1. Read the `/docs` directory to find all relevant documentation files.
> 2. Review applicable specs, patterns, and architectural decisions.
> 3. Ensure all generated code aligns with what is documented there.

**This rule applies to every code generation task — no exceptions.** Skipping this step and generating code without first consulting `/docs` is a violation of this project's workflow. If no relevant doc exists, note that explicitly before proceeding.

## Commands

```bash
npm run dev      # Start development server (localhost:3000)
npm run build    # Build production bundle
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Tech Stack

- **Next.js 16** with App Router (server components by default)
- **React 19**
- **TypeScript 5** (strict mode)
- **Tailwind CSS v4** via PostCSS
- **ESLint v9** flat config format

## Architecture

This is a Next.js App Router project. All routes and layouts live under `src/app/`. The `@/*` path alias maps to `./src/*`.

- `src/app/layout.tsx` — root layout with Geist font setup and global metadata
- `src/app/page.tsx` — home page (server component)
- `src/app/globals.css` — Tailwind v4 import + CSS custom properties for light/dark theming

Components are server components unless marked `"use client"`. Prefer server components for data fetching and layouts; use client components only when interactivity or browser APIs are needed.
