"use client";

import { useState } from "react";
import { AuthForm } from "@/components/AuthForm";

export default function Home() {
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-4">
      <div className="w-full max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Welcome to <span className="text-blue-600">Journal</span>
          </h1>
          <p className="text-lg text-gray-600 max-w-md mx-auto">
            A simple, beautiful way to capture your thoughts and track your
            mood.
          </p>
        </div>

        <div className="flex justify-center">
          <AuthForm
            mode={authMode}
            onToggleMode={() =>
              setAuthMode(authMode === "signin" ? "signup" : "signin")
            }
          />
        </div>
      </div>
    </div>
  );
}
