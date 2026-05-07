import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  return (
    <main className="container mx-auto py-8 px-4">
      <h1 className="text-4xl font-bold text-white">Dashboard</h1>
      <div className="mt-8 p-4 bg-zinc-800 rounded-lg">
        <p className="text-zinc-400">Dashboard content coming soon...</p>
      </div>
    </main>
  );
}
