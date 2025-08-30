"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";
import { BarChart3, TrendingUp, Flame, Calendar } from "lucide-react";
import { getMoodEmoji } from "@/lib/utils";

interface InsightsData {
  totalEntries: number;
  averageMood: number;
  currentStreak: number;
  longestStreak: number;
  moodDistribution: Record<number, number>;
}

export default function InsightsPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [insights, setInsights] = useState<InsightsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
      return;
    }

    if (status === "authenticated") {
      fetchInsights();
    }
  }, [status, router]);

  const fetchInsights = async () => {
    try {
      const [entriesRes, streakRes] = await Promise.all([
        fetch("/api/entries?limit=1000"),
        fetch("/api/streaks"),
      ]);

      let data: InsightsData = {
        totalEntries: 0,
        averageMood: 0,
        currentStreak: 0,
        longestStreak: 0,
        moodDistribution: {},
      };

      if (entriesRes.ok) {
        const entriesData = await entriesRes.json();
        const entries = entriesData.entries || [];

        data.totalEntries = entries.length;

        if (entries.length > 0) {
          const totalMood = entries.reduce(
            (sum: number, entry: any) => sum + entry.mood,
            0
          );
          data.averageMood = Math.round((totalMood / entries.length) * 10) / 10;

          entries.forEach((entry: any) => {
            data.moodDistribution[entry.mood] =
              (data.moodDistribution[entry.mood] || 0) + 1;
          });
        }
      }

      if (streakRes.ok) {
        const streakData = await streakRes.json();
        data.currentStreak = streakData.currentStreak || 0;
        data.longestStreak = streakData.longestStreak || 0;
      }

      setInsights(data);
    } catch (error) {
      console.error("Error fetching insights:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (status === "unauthenticated") {
    return null;
  }

  if (isLoading) {
    return (
      <div className="min-h-screen">
        <Navigation />
        <div className="container py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 rounded w-64"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-24 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <Navigation />
      <div className="container py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-gray-900 mb-2">
            Insights
          </h1>
          <p className="text-gray-600">
            Your journaling patterns and progress.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="card p-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-blue-100 rounded-lg">
                <BarChart3 className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Entries</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {insights?.totalEntries || 0}
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-green-100 rounded-lg">
                <TrendingUp className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Average Mood</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {insights?.averageMood || 0}/10
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Flame className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Current Streak</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {insights?.currentStreak || 0} days
                </p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center space-x-4">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Calendar className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Best Streak</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {insights?.longestStreak || 0} days
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Mood Distribution */}
        {insights?.moodDistribution &&
          Object.keys(insights.moodDistribution).length > 0 && (
            <div className="card">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-lg font-semibold text-gray-900">
                  Mood Distribution
                </h2>
              </div>
              <div className="p-6">
                <div className="space-y-4">
                  {Object.entries(insights.moodDistribution)
                    .sort(([a], [b]) => Number(b) - Number(a))
                    .map(([mood, count]) => (
                      <div
                        key={mood}
                        className="flex items-center justify-between"
                      >
                        <div className="flex items-center space-x-3">
                          <span className="text-lg">
                            {getMoodEmoji(Number(mood))}
                          </span>
                          <span className="text-sm font-medium">
                            Mood {mood}/10
                          </span>
                        </div>
                        <div className="flex items-center space-x-3">
                          <div className="w-24 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-blue-500 h-2 rounded-full transition-all"
                              style={{
                                width: `${
                                  (count / insights.totalEntries) * 100
                                }%`,
                              }}
                            />
                          </div>
                          <span className="text-sm text-gray-600 w-8 text-right">
                            {count}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          )}

        {/* Motivational Message */}
        {insights && insights.totalEntries > 0 && (
          <div className="card bg-blue-50 border-blue-200 mt-8">
            <div className="p-6 text-center">
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Great Progress! 🎉
              </h3>
              <p className="text-gray-700">
                You've written {insights.totalEntries} entries with an average
                mood of {insights.averageMood}/10.
                {insights.totalEntries >= 7 &&
                  " You're building a great habit!"}
                {insights.totalEntries >= 30 && " Amazing consistency!"}
                {insights.totalEntries >= 100 && " You're a journaling pro!"}
              </p>
            </div>
          </div>
        )}

        {insights?.totalEntries === 0 && (
          <div className="card text-center py-12">
            <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No data yet
            </h3>
            <p className="text-gray-600">
              Start writing entries to see your insights.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
