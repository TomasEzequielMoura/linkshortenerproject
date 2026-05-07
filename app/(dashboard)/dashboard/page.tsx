import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

export default async function DashboardPage() {
  const { userId } = await auth();

  if (!userId) {
    redirect("/");
  }

  return (
    <main className="container mx-auto py-8">
      <h1 className="text-4xl font-bold">Dashboard</h1>
      <div className="mt-8 p-4 bg-gray-100 rounded-lg">
        <p className="text-gray-600">Dashboard content coming soon...</p>
      </div>
    </main>
  );
}
