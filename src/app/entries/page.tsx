"use client";

import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Navigation } from "@/components/Navigation";
import {
  Search,
  BookOpen,
  Plus,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import Link from "next/link";
import { getMoodEmoji, formatDate } from "@/lib/utils";

interface Entry {
  id: string;
  title?: string;
  content: string;
  mood: number;
  createdAt: Date;
}

interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  pages: number;
}

export default function EntriesPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [entries, setEntries] = useState<Entry[]>([]);
  const [pagination, setPagination] = useState<PaginationInfo | null>(null);
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/");
      return;
    }

    if (status === "authenticated") {
      fetchEntries(currentPage, debouncedSearch);
    }
  }, [status, currentPage, debouncedSearch, router]);

  const fetchEntries = async (page: number, searchQuery: string) => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams({
        page: page.toString(),
        limit: "10",
      });

      if (searchQuery) {
        params.append("search", searchQuery);
      }

      const response = await fetch(`/api/entries?${params}`);
      if (response.ok) {
        const data = await response.json();
        setEntries(data.entries || []);
        setPagination(data.pagination);
      }
    } catch (error) {
      console.error("Error fetching entries:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
  };

  if (status === "unauthenticated") {
    return null;
  }

  return (
    <div className="min-h-screen">
      <Navigation />
      <div className="container py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-2">
              All Entries
            </h1>
            <p className="text-gray-600">Browse your journal entries.</p>
          </div>
          <Link href="/write" className="btn btn-primary btn-md">
            <Plus className="w-4 h-4 mr-2" />
            New Entry
          </Link>
        </div>

        {/* Search */}
        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search entries..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="input pl-10"
            />
          </div>
        </div>

        {/* Entries */}
        {isLoading ? (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="card p-6 animate-pulse">
                <div className="space-y-3">
                  <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                  <div className="h-4 bg-gray-200 rounded w-full"></div>
                  <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                </div>
              </div>
            ))}
          </div>
        ) : entries.length > 0 ? (
          <>
            <div className="space-y-4">
              {entries.map((entry) => (
                <div key={entry.id} className="card card-hover">
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        <span className="text-xl">
                          {getMoodEmoji(entry.mood)}
                        </span>
                        <div>
                          <div className="text-sm text-gray-500">
                            {formatDate(new Date(entry.createdAt))}
                          </div>
                          <div className="text-sm text-gray-500">
                            Mood: {entry.mood}/10
                          </div>
                        </div>
                      </div>
                    </div>

                    {entry.title && (
                      <h3 className="font-medium text-gray-900 mb-2">
                        {entry.title}
                      </h3>
                    )}

                    <p className="text-gray-700 leading-relaxed">
                      {entry.content.length > 300
                        ? `${entry.content.substring(0, 300)}...`
                        : entry.content}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            {/* Pagination */}
            {pagination && pagination.pages > 1 && (
              <div className="flex items-center justify-between mt-8">
                <div className="text-sm text-gray-600">
                  Showing {entries.length} of {pagination.total} entries
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="btn btn-ghost btn-sm"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    Previous
                  </button>

                  <div className="flex items-center space-x-1">
                    {[...Array(Math.min(5, pagination.pages))].map((_, i) => {
                      const pageNum = i + 1;
                      return (
                        <button
                          key={pageNum}
                          onClick={() => handlePageChange(pageNum)}
                          className={`btn btn-sm ${
                            pageNum === currentPage
                              ? "btn-primary"
                              : "btn-ghost"
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === pagination.pages}
                    className="btn btn-ghost btn-sm"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="card text-center py-12">
            <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              {search ? "No entries found" : "No entries yet"}
            </h3>
            <p className="text-gray-600 mb-6">
              {search
                ? "Try adjusting your search terms."
                : "Start your journaling journey today."}
            </p>
            <Link href="/write" className="btn btn-primary btn-md">
              <Plus className="w-4 h-4 mr-2" />
              Write Your First Entry
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
