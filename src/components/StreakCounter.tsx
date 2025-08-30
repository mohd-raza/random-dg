"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Flame, Trophy, Target } from "lucide-react";

interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastEntry?: Date;
}

interface StreakCounterProps {
  streak: StreakData | null;
  isLoading?: boolean;
}

export function StreakCounter({ streak, isLoading }: StreakCounterProps) {
  const [animatedStreak, setAnimatedStreak] = useState(0);

  useEffect(() => {
    if (streak?.currentStreak) {
      const timer = setTimeout(() => {
        setAnimatedStreak(streak.currentStreak);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [streak?.currentStreak]);

  if (isLoading) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-500" />
            Current Streak
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-16 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-24"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!streak) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-lg flex items-center gap-2">
            <Flame className="w-5 h-5 text-orange-500" />
            Current Streak
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-gray-400">0</div>
          <p className="text-sm text-gray-600">
            Start writing to build your streak!
          </p>
        </CardContent>
      </Card>
    );
  }

  const getStreakColor = (days: number) => {
    if (days === 0) return "text-gray-400";
    if (days < 7) return "text-orange-500";
    if (days < 30) return "text-yellow-500";
    return "text-green-500";
  };

  const getStreakMessage = (days: number) => {
    if (days === 0) return "Start your journey today!";
    if (days === 1) return "Great start!";
    if (days < 7) return "Keep it up!";
    if (days < 30) return "You're on fire! 🔥";
    if (days < 100) return "Amazing dedication! ⭐";
    return "Legendary! 🏆";
  };

  const isNewRecord =
    streak.currentStreak === streak.longestStreak && streak.currentStreak > 0;

  return (
    <Card
      className={`${isNewRecord ? "ring-2 ring-yellow-400 bg-yellow-50" : ""}`}
    >
      <CardHeader className="pb-2">
        <CardTitle className="text-lg flex items-center gap-2">
          <Flame
            className={`w-5 h-5 ${getStreakColor(streak.currentStreak)}`}
          />
          Current Streak
          {isNewRecord && <Trophy className="w-4 h-4 text-yellow-600" />}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4">
          <div className="text-center">
            <div
              className={`text-3xl font-bold ${getStreakColor(
                streak.currentStreak
              )}`}
            >
              {animatedStreak}
            </div>
            <div className="text-sm text-gray-600">days</div>
          </div>
          <div className="flex-1">
            <p className="text-sm text-gray-700 mb-2">
              {getStreakMessage(streak.currentStreak)}
            </p>
            {streak.longestStreak > streak.currentStreak && (
              <div className="flex items-center gap-1 text-xs text-gray-500">
                <Target className="w-3 h-3" />
                Personal best: {streak.longestStreak} days
              </div>
            )}
          </div>
        </div>
        {isNewRecord && (
          <div className="mt-3 p-2 bg-yellow-100 rounded-md">
            <p className="text-sm text-yellow-800 font-medium">
              🎉 New personal record!
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
