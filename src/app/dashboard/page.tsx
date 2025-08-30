"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Navigation } from "@/components/Navigation";
import { PenTool, BookOpen, BarChart3, Flame } from "lucide-react";
import { getMoodEmoji, formatRelativeDate } from "@/lib/utils";

interface Entry {
  id: string;
  title?: string;
  content: string;
  mood: number;
  createdAt: Date;
}

interface Stats {
  totalEntries: number;
  currentStreak: number;
  averageMood: number;
}

export default function Dashboard() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [stats, setStats] = useState<Stats>({
    totalEntries: 0,
    currentStreak: 0,
    averageMood: 0,
  });
  const [recentEntries, setRecentEntries] = useState<Entry[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
      return;
    }

    if (status === "authenticated") {
      fetchData();
    }
  }, [status, router]);

  const fetchData = async () => {
    try {
      const [entriesRes, streakRes] = await Promise.all([
        fetch("/api/entries?limit=3"),
        fetch("/api/streaks"),
      ]);

      if (entriesRes.ok) {
        const entriesData = await entriesRes.json();
        setRecentEntries(entriesData.entries || []);

        const totalEntries = entriesData.pagination?.total || 0;
        const averageMood =
          entriesData.entries?.length > 0
            ? Math.round(
                (entriesData.entries.reduce(
                  (sum: number, entry: Entry) => sum + entry.mood,
                  0
                ) /
                  entriesData.entries.length) *
                  10
              ) / 10
            : 0;

        setStats((prev) => ({ ...prev, totalEntries, averageMood }));
      }

      if (streakRes.ok) {
        const streakData = await streakRes.json();
        setStats((prev) => ({
          ...prev,
          currentStreak: streakData.currentStreak || 0,
        }));
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (status === "loading" || isLoading) {
    return (
      <div className="min-h-screen">
        <Navigation />
        <div className="container py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-64"></div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="h-24 bg-gray-200 rounded"></div>
              <div className="h-24 bg-gray-200 rounded"></div>
              <div className="h-24 bg-gray-200 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="min-h-screen">
      <Navigation />
      <div className="container py-8">
        {/* Welcome */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">
            Welcome back,{" "}
            {session.user?.name || session.user?.email?.split("@")[0]}
          </h1>
          <p className="text-gray-600">
            Here's what's happening with your journal.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="card card-hover p-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <BookOpen className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Entries</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stats.totalEntries}
                </p>
              </div>
            </div>
          </div>

          <div className="card card-hover p-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Flame className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Current Streak</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stats.currentStreak} days
                </p>
              </div>
            </div>
          </div>

          <div className="card card-hover p-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <BarChart3 className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Average Mood</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {stats.averageMood}/10
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <Link
            href="/write"
            className="btn btn-primary btn-lg inline-flex items-center space-x-2"
          >
            <PenTool className="w-5 h-5" />
            <span>Write New Entry</span>
          </Link>
        </div>

        {/* Recent Entries */}
        <div className="card">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Recent Entries
              </h2>
              <Link
                href="/entries"
                className="text-sm text-blue-600 hover:text-blue-700"
              >
                View all
              </Link>
            </div>
          </div>

          <div className="p-6">
            {recentEntries.length > 0 ? (
              <div className="space-y-4">
                {recentEntries.map((entry) => (
                  <div
                    key={entry.id}
                    className="border-l-4 border-blue-200 pl-4"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <span className="text-lg">
                            {getMoodEmoji(entry.mood)}
                          </span>
                          <span className="text-sm text-gray-500">
                            {formatRelativeDate(new Date(entry.createdAt))}
                          </span>
                        </div>
                        {entry.title && (
                          <h3 className="font-medium text-gray-900 mb-1">
                            {entry.title}
                          </h3>
                        )}
                        <p className="text-gray-700 text-sm line-clamp-2">
                          {entry.content.substring(0, 150)}
                          {entry.content.length > 150 && "..."}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No entries yet
                </h3>
                <p className="text-gray-600 mb-4">
                  Start your journaling journey today.
                </p>
                <Link href="/write" className="btn btn-primary btn-md">
                  Write Your First Entry
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
