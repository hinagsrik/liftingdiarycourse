"use client";

import { useRouter } from "next/navigation";
import { format } from "date-fns";

import { Calendar } from "@/components/ui/calendar";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { WorkoutWithDetails } from "@/data/workouts";

interface DashboardClientProps {
  date: string; // "yyyy-MM-dd"
  workouts: WorkoutWithDetails[];
}

export default function DashboardClient({ date: dateString, workouts }: DashboardClientProps) {
  const router = useRouter();
  const [y, m, d] = dateString.split("-").map(Number);
  const date = new Date(y, m - 1, d); // local midnight — no UTC offset issues

  function handleDateSelect(day: Date | undefined) {
    if (!day) return;
    const y = day.getFullYear();
    const m = String(day.getMonth() + 1).padStart(2, "0");
    const d = String(day.getDate()).padStart(2, "0");
    router.push(`/dashboard?date=${y}-${m}-${d}`);
  }

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      <h1 className="text-2xl font-semibold">Dashboard</h1>

      <div className="flex gap-8 items-start">
        {/* Date Picker */}
        <div className="flex-none">
          <Calendar
            mode="single"
            selected={date}
            onSelect={handleDateSelect}
            className="rounded-md border"
          />
        </div>

        {/* Workout List */}
        <div className="flex-1 min-w-0">
      {workouts.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">
              Workouts — {format(date, "do MMM yyyy")}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground">
              No workouts logged for this date.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {workouts.map((workout) => (
            <Card key={workout.id}>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-base">
                    {workout.title ?? "Untitled Workout"}
                  </CardTitle>
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(workout.startedAt), "h:mm a")}
                  </span>
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  {workout.completedAt ? (
                    <>
                      <span className="text-green-600 font-medium">Completed</span>
                      <span>
                        {Math.round(
                          (new Date(workout.completedAt).getTime() -
                            new Date(workout.startedAt).getTime()) /
                            60000
                        )}{" "}
                        min
                      </span>
                    </>
                  ) : (
                    <span className="text-yellow-600 font-medium">In Progress</span>
                  )}
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {workout.exercises.length === 0 ? (
                  <p className="text-sm text-muted-foreground">No exercises recorded.</p>
                ) : (
                  workout.exercises.map((ex) => (
                    <div key={ex.workoutExerciseId}>
                      <p className="text-sm font-medium mb-1">{ex.name}</p>
                      {ex.sets.length === 0 ? (
                        <p className="text-xs text-muted-foreground">No sets recorded.</p>
                      ) : (
                        <ul className="space-y-0.5">
                          {ex.sets.map((s) => (
                            <li key={s.setNumber} className="text-xs text-muted-foreground">
                              Set {s.setNumber}:{" "}
                              {s.weightKg != null ? `${s.weightKg} kg` : "—"}{" "}
                              × {s.reps != null ? s.reps : "—"} reps
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
        </div>
      </div>
    </div>
  );
}
