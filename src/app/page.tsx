import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function Home() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 flex items-center justify-center px-4">
      <div className="max-w-2xl mx-auto text-center">
        <h1 className="text-5xl sm:text-6xl font-bold text-white mb-6 tracking-tight">
          World Tracker
        </h1>
        <p className="text-xl sm:text-2xl text-blue-100 mb-4">
          Track everywhere you&apos;ve been. From countries to restaurants.
        </p>
        <p className="text-blue-200 mb-10 max-w-lg mx-auto">
          Log visited countries, states, cities, and places. See your progress,
          plan trips, and share recap pages with friends.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/register"
            className="inline-flex items-center justify-center px-8 py-3.5 bg-white text-blue-700 font-semibold rounded-xl hover:bg-blue-50 transition-colors shadow-lg"
          >
            Get Started
          </Link>
          <Link
            href="/login"
            className="inline-flex items-center justify-center px-8 py-3.5 bg-blue-500/30 text-white font-semibold rounded-xl hover:bg-blue-500/40 transition-colors border border-blue-400/30"
          >
            Sign In
          </Link>
        </div>

        <div className="mt-16 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {[
            { label: "Countries", value: "239" },
            { label: "US States", value: "50" },
            { label: "Major Cities", value: "345+" },
            { label: "Trackers", value: "Custom" },
          ].map((stat) => (
            <div key={stat.label} className="bg-white/10 rounded-xl p-4 backdrop-blur-sm">
              <p className="text-2xl font-bold text-white">{stat.value}</p>
              <p className="text-sm text-blue-200">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
