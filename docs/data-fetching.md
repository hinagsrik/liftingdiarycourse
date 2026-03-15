# Data Fetching Standards

## ⚠️ CRITICAL: Server Components Only

**ALL data fetching in this app MUST be done exclusively via React Server Components.**

- ❌ NEVER fetch data in client components (`"use client"`)
- ❌ NEVER fetch data via Next.js Route Handlers (`/app/api/...`)
- ❌ NEVER use `useEffect` + `fetch` or SWR/React Query for data loading
- ✅ ALWAYS fetch data in server components by calling helper functions from the `/data` directory

This is non-negotiable. If a component needs data and is a client component, lift the data fetch up to the nearest server component ancestor and pass data down as props.

---

## Database Queries — `/data` Directory

**ALL database queries must be implemented as helper functions inside the `/data` directory.**

### Rules

- ✅ Use **Drizzle ORM** for all queries — typed, composable, safe
- ❌ NEVER write raw SQL strings (`db.execute(sql\`...\`)`  or similar)
- ❌ NEVER query the database directly inside a component or page file
- Each helper function should have a single, clearly named responsibility (e.g. `getWorkoutsForUser`, `getWorkoutById`)

### Example Structure

```
src/
  data/
    workouts.ts     # e.g. getWorkoutsForUser(), getWorkoutById()
    exercises.ts    # e.g. getExercisesForWorkout()
```

### Example Helper Function

```ts
// src/data/workouts.ts
import { db } from "@/db";
import { workouts } from "@/db/schema";
import { eq, and } from "drizzle-orm";

export async function getWorkoutsForUser(userId: string, date: Date) {
  return db
    .select()
    .from(workouts)
    .where(
      and(
        eq(workouts.userId, userId),
        eq(workouts.date, date)
      )
    );
}
```

---

## ⚠️ CRITICAL: User Data Isolation

**A logged-in user must ONLY ever be able to access their own data.**

### Rules

- Every query that returns user-specific data **MUST** filter by `userId`
- The `userId` must **always** come from the authenticated session (via Clerk), never from a URL param, query string, or request body
- Never trust client-supplied IDs for scoping data — always resolve the user from the server-side session first

### Correct Pattern

```ts
// In a server component page
import { auth } from "@clerk/nextjs/server";
import { getWorkoutsForUser } from "@/data/workouts";

export default async function DashboardPage() {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const workouts = await getWorkoutsForUser(userId, new Date());
  // ...
}
```

### Why This Matters

Failing to scope queries by `userId` would allow any authenticated user to read or modify another user's data — a serious security vulnerability. The Clerk session is the only trusted source of identity on the server.
