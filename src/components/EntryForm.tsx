"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { MoodSelector } from "@/components/MoodSelector";
import { Save, SaveIcon, Loader2 } from "lucide-react";
import { useDebounce } from "@/hooks/useDebounce";

interface EntryFormData {
  title?: string;
  content: string;
  mood: number;
}

interface EntryFormProps {
  initialData?: Partial<EntryFormData>;
  onSubmit?: (data: EntryFormData) => Promise<void>;
  onAutoSave?: (data: EntryFormData) => Promise<void>;
  isLoading?: boolean;
  submitButtonText?: string;
  showAutoSave?: boolean;
}

export function EntryForm({
  initialData,
  onSubmit,
  onAutoSave,
  isLoading = false,
  submitButtonText = "Save Entry",
  showAutoSave = true,
}: EntryFormProps) {
  const [formData, setFormData] = useState<EntryFormData>({
    title: initialData?.title || "",
    content: initialData?.content || "",
    mood: initialData?.mood || 5,
  });
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isAutoSaving, setIsAutoSaving] = useState(false);
  const [characterCount, setCharacterCount] = useState(0);
  const router = useRouter();

  // Debounce the form data for auto-save
  const debouncedFormData = useDebounce(formData, 3000);

  useEffect(() => {
    setCharacterCount(formData.content.length);
  }, [formData.content]);

  // Auto-save functionality
  useEffect(() => {
    if (!showAutoSave || !onAutoSave) return;

    const autoSave = async () => {
      if (debouncedFormData.content.trim().length === 0) return;

      setIsAutoSaving(true);
      try {
        await onAutoSave(debouncedFormData);
        setLastSaved(new Date());
      } catch (error) {
        console.error("Auto-save failed:", error);
      } finally {
        setIsAutoSaving(false);
      }
    };

    autoSave();
  }, [debouncedFormData, onAutoSave, showAutoSave]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.content.trim()) {
      alert("Please write something before saving.");
      return;
    }

    if (onSubmit) {
      await onSubmit(formData);
    }
  };

  const handleSaveAndContinue = async () => {
    if (!formData.content.trim()) {
      alert("Please write something before saving.");
      return;
    }

    if (onSubmit) {
      await onSubmit(formData);
      // Reset form for new entry
      setFormData({
        title: "",
        content: "",
        mood: 5,
      });
      setLastSaved(null);
      setCharacterCount(0);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Write Your Entry</span>
          {showAutoSave && (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              {isAutoSaving ? (
                <>
                  <Loader2 className="w-3 h-3 animate-spin" />
                  <span>Auto-saving...</span>
                </>
              ) : lastSaved ? (
                <>
                  <SaveIcon className="w-3 h-3" />
                  <span>Saved {lastSaved.toLocaleTimeString()}</span>
                </>
              ) : null}
            </div>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title Field */}
          <div>
            <label htmlFor="title" className="block text-sm font-medium mb-2">
              Title (Optional)
            </label>
            <Input
              id="title"
              type="text"
              value={formData.title}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, title: e.target.value }))
              }
              placeholder="Give your entry a title..."
              className="text-lg"
            />
          </div>

          {/* Mood Selector */}
          <div>
            <label className="block text-sm font-medium mb-3">
              How are you feeling today?
            </label>
            <MoodSelector
              value={formData.mood}
              onChange={(mood) => setFormData((prev) => ({ ...prev, mood }))}
              size="lg"
            />
          </div>

          {/* Content Field */}
          <div>
            <label htmlFor="content" className="block text-sm font-medium mb-2">
              Your Thoughts
            </label>
            <textarea
              id="content"
              value={formData.content}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, content: e.target.value }))
              }
              placeholder="What's on your mind today? Write about your experiences, feelings, or anything you'd like to remember..."
              className="w-full min-h-[300px] p-4 border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent text-base leading-relaxed"
              required
            />
            <div className="flex justify-between items-center mt-2 text-sm text-gray-500">
              <span>{characterCount} characters</span>
              <span
                className={
                  characterCount > 0 ? "text-green-600" : "text-gray-400"
                }
              >
                {characterCount > 0 ? "Ready to save" : "Start writing..."}
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              disabled={isLoading || !formData.content.trim()}
              className="flex-1"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {submitButtonText}
                </>
              )}
            </Button>

            <Button
              type="button"
              variant="outline"
              onClick={handleSaveAndContinue}
              disabled={isLoading || !formData.content.trim()}
              className="flex-1"
            >
              Save & Continue
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
