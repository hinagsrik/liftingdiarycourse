import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { getWorkoutsWithDetailsForUser } from "@/data/workouts";
import DashboardClient from "./DashboardClient";

interface DashboardPageProps {
  searchParams: Promise<{ date?: string }>;
}

export default async function DashboardPage({ searchParams }: DashboardPageProps) {
  const { userId } = await auth();
  if (!userId) redirect("/sign-in");

  const { date: dateParam } = await searchParams;
  const date = dateParam
    ? (([y, m, d]) => new Date(y, m - 1, d))(dateParam.split("-").map(Number))
    : new Date();

  const workouts = await getWorkoutsWithDetailsForUser(userId, date);

  const dateString = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;

  return <DashboardClient date={dateString} workouts={workouts} />;
}
