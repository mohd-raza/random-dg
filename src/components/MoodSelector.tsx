"use client";

import { useState } from "react";

interface MoodSelectorProps {
  value: number;
  onChange: (mood: number) => void;
  size?: "sm" | "md" | "lg";
  showLabels?: boolean;
}

const moodEmojis = [
  { value: 1, emoji: "😢", label: "Terrible" },
  { value: 2, emoji: "😞", label: "Bad" },
  { value: 3, emoji: "😕", label: "Okay" },
  { value: 4, emoji: "😐", label: "Neutral" },
  { value: 5, emoji: "🙂", label: "Good" },
  { value: 6, emoji: "😊", label: "Great" },
  { value: 7, emoji: "😄", label: "Happy" },
  { value: 8, emoji: "😃", label: "Very Happy" },
  { value: 9, emoji: "🤩", label: "Excited" },
  { value: 10, emoji: "🥰", label: "Amazing" },
];

export function MoodSelector({
  value,
  onChange,
  size = "md",
  showLabels = true,
}: MoodSelectorProps) {
  const [hoveredMood, setHoveredMood] = useState<number | null>(null);

  const getMoodColor = (mood: number) => {
    if (mood <= 3) return "text-red-500";
    if (mood <= 6) return "text-yellow-500";
    return "text-green-500";
  };

  const getMoodBgColor = (mood: number) => {
    if (mood <= 3) return "bg-red-50 hover:bg-red-100";
    if (mood <= 6) return "bg-yellow-50 hover:bg-yellow-100";
    return "bg-green-50 hover:bg-green-100";
  };

  const sizeClasses = {
    sm: "w-8 h-8 text-sm",
    md: "w-10 h-10 text-base",
    lg: "w-12 h-12 text-lg",
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-center gap-1">
        {moodEmojis.map((mood) => {
          const isSelected = value === mood.value;
          const isHovered = hoveredMood === mood.value;
          const displayMood = isHovered ? mood.value : value;

          return (
            <button
              key={mood.value}
              type="button"
              onClick={() => onChange(mood.value)}
              onMouseEnter={() => setHoveredMood(mood.value)}
              onMouseLeave={() => setHoveredMood(null)}
              className={`
                ${sizeClasses[size]}
                rounded-full transition-all duration-200 flex items-center justify-center
                ${getMoodBgColor(mood.value)}
                ${
                  isSelected || isHovered
                    ? `ring-2 ring-offset-2 ${getMoodColor(
                        mood.value
                      )} scale-110`
                    : "ring-0 scale-100"
                }
                ${isSelected ? "shadow-md" : ""}
              `}
              title={mood.label}
            >
              {mood.emoji}
            </button>
          );
        })}
      </div>

      {showLabels && (
        <div className="flex justify-between text-xs text-gray-500 px-1">
          <span>Terrible</span>
          <span>Amazing</span>
        </div>
      )}

      <div className="text-center">
        <span className={`text-sm font-medium ${getMoodColor(value)}`}>
          {moodEmojis.find((m) => m.value === value)?.label || "Select mood"}
        </span>
      </div>
    </div>
  );
}
