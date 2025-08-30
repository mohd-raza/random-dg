"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import {
  formatDate,
  formatRelativeDate,
  getMoodEmoji,
  getMoodColor,
} from "@/lib/utils";
import { ChevronDown, ChevronUp, Edit, Trash2, Calendar } from "lucide-react";

interface Entry {
  id: string;
  title?: string;
  content: string;
  mood: number;
  createdAt: Date;
}

interface EntryCardProps {
  entry: Entry;
  onEdit?: (entry: Entry) => void;
  onDelete?: (entryId: string) => void;
  compact?: boolean;
}

export function EntryCard({
  entry,
  onEdit,
  onDelete,
  compact = false,
}: EntryCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const contentPreview =
    entry.content.length > 150
      ? entry.content.substring(0, 150) + "..."
      : entry.content;

  if (compact) {
    return (
      <Card className="hover:shadow-md transition-shadow">
        <CardContent className="p-4">
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">{getMoodEmoji(entry.mood)}</span>
                <span
                  className={`text-sm font-medium ${getMoodColor(entry.mood)}`}
                >
                  Mood: {entry.mood}/10
                </span>
                <span className="text-xs text-gray-500">
                  {formatRelativeDate(entry.createdAt)}
                </span>
              </div>
              {entry.title && (
                <h3 className="font-medium text-gray-900 mb-1">
                  {entry.title}
                </h3>
              )}
              <p className="text-sm text-gray-700">{contentPreview}</p>
            </div>
            <div className="flex gap-1 ml-2">
              {onEdit && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onEdit(entry)}
                  className="h-8 w-8 p-0"
                >
                  <Edit className="h-3 w-3" />
                </Button>
              )}
              {onDelete && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onDelete(entry.id)}
                  className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-3 w-3" />
                </Button>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{getMoodEmoji(entry.mood)}</span>
            <div>
              {entry.title && (
                <h3 className="font-semibold text-gray-900">{entry.title}</h3>
              )}
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <Calendar className="w-4 h-4" />
                <span>{formatDate(entry.createdAt)}</span>
                <span className={`font-medium ${getMoodColor(entry.mood)}`}>
                  Mood: {entry.mood}/10
                </span>
              </div>
            </div>
          </div>
          <div className="flex gap-1">
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onEdit(entry)}
                className="h-8 w-8 p-0"
              >
                <Edit className="h-3 w-3" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => onDelete(entry.id)}
                className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="prose prose-sm max-w-none">
          {isExpanded || entry.content.length <= 150 ? (
            <p className="text-gray-700 whitespace-pre-wrap">{entry.content}</p>
          ) : (
            <p className="text-gray-700">{contentPreview}</p>
          )}
        </div>

        {entry.content.length > 150 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="mt-2 h-8 px-2 text-blue-600 hover:text-blue-700"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-3 h-3 mr-1" />
                Show less
              </>
            ) : (
              <>
                <ChevronDown className="w-3 h-3 mr-1" />
                Read more
              </>
            )}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
