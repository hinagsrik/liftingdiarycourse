import { db } from "@/db";
import { workouts, workoutExercises, exercises, sets } from "@/db/schema";
import { eq, and, gte, lt } from "drizzle-orm";

export type Workout = typeof workouts.$inferSelect;

export type WorkoutWithDetails = {
  id: number;
  title: string | null;
  startedAt: Date;
  completedAt: Date | null;
  exercises: {
    workoutExerciseId: number;
    order: number;
    name: string;
    sets: {
      setNumber: number;
      reps: number | null;
      weightKg: string | null;
    }[];
  }[];
};

export async function getWorkoutsForUser(
  userId: string,
  date: Date
): Promise<Workout[]> {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);

  const end = new Date(date);
  end.setHours(0, 0, 0, 0);
  end.setDate(end.getDate() + 1);

  return db
    .select()
    .from(workouts)
    .where(
      and(
        eq(workouts.userId, userId),
        gte(workouts.startedAt, start),
        lt(workouts.startedAt, end)
      )
    );
}

type JoinRow = {
  workout: typeof workouts.$inferSelect;
  workoutExercise: typeof workoutExercises.$inferSelect | null;
  exercise: typeof exercises.$inferSelect | null;
  set: typeof sets.$inferSelect | null;
};

function groupWorkoutRows(rows: JoinRow[]): WorkoutWithDetails[] {
  const workoutMap = new Map<number, WorkoutWithDetails>();

  for (const row of rows) {
    if (!workoutMap.has(row.workout.id)) {
      workoutMap.set(row.workout.id, {
        id: row.workout.id,
        title: row.workout.title,
        startedAt: row.workout.startedAt,
        completedAt: row.workout.completedAt,
        exercises: [],
      });
    }
    const workout = workoutMap.get(row.workout.id)!;

    if (!row.workoutExercise || !row.exercise) continue;

    let ex = workout.exercises.find(
      (e) => e.workoutExerciseId === row.workoutExercise!.id
    );
    if (!ex) {
      ex = {
        workoutExerciseId: row.workoutExercise.id,
        order: row.workoutExercise.order,
        name: row.exercise.name,
        sets: [],
      };
      workout.exercises.push(ex);
    }

    if (row.set) {
      ex.sets.push({
        setNumber: row.set.setNumber,
        reps: row.set.reps,
        weightKg: row.set.weightKg,
      });
    }
  }

  return Array.from(workoutMap.values());
}

export async function getWorkoutsWithDetailsForUser(
  userId: string,
  date: Date
): Promise<WorkoutWithDetails[]> {
  const start = new Date(date);
  start.setHours(0, 0, 0, 0);

  const end = new Date(date);
  end.setHours(0, 0, 0, 0);
  end.setDate(end.getDate() + 1);

  const rows = await db
    .select({
      workout: workouts,
      workoutExercise: workoutExercises,
      exercise: exercises,
      set: sets,
    })
    .from(workouts)
    .where(
      and(
        eq(workouts.userId, userId),
        gte(workouts.startedAt, start),
        lt(workouts.startedAt, end)
      )
    )
    .leftJoin(workoutExercises, eq(workoutExercises.workoutId, workouts.id))
    .leftJoin(exercises, eq(exercises.id, workoutExercises.exerciseId))
    .leftJoin(sets, eq(sets.workoutExerciseId, workoutExercises.id))
    .orderBy(workouts.startedAt, workoutExercises.order, sets.setNumber);

  return groupWorkoutRows(rows);
}
