# UI Coding Standards

## Component Library

**ONLY shadcn/ui components must be used for all UI elements in this project.**

- ABSOLUTELY NO custom components should be created
- Every UI element (buttons, inputs, cards, dialogs, tables, etc.) must come from the shadcn/ui library
- If a shadcn/ui component does not exist for a use case, find the closest shadcn/ui primitive and compose using only shadcn/ui building blocks
- Do not wrap shadcn/ui components in custom wrapper components

### Installing shadcn/ui Components

Add components via the CLI before using them:

```bash
npx shadcn@latest add <component-name>
# e.g.
npx shadcn@latest add button
npx shadcn@latest add card
npx shadcn@latest add table
```

Components are installed to `src/components/ui/` and should not be modified.

---

## Date Formatting

All date formatting must use **date-fns**.

### Format

Dates must be displayed in the following format:

```
1st Sep 2025
2nd Aug 2025
3rd Sep 2025
4th Jun 2024
```

This is: `do MMM yyyy` in date-fns format.

### Implementation

```ts
import { format } from "date-fns";

format(new Date("2025-09-01"), "do MMM yyyy"); // → "1st Sep 2025"
format(new Date("2025-08-02"), "do MMM yyyy"); // → "2nd Aug 2025"
```

- Never use `new Date().toLocaleDateString()` or `Intl.DateTimeFormat`
- Never hardcode date strings
- Always use `date-fns` format with `"do MMM yyyy"` for user-facing dates
