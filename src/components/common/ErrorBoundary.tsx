"use client";

import React, { Component, ErrorInfo, ReactNode } from "react";
import { logError } from "@/lib/errors";

interface ErrorBoundaryProps {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: ErrorInfo) => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

/**
 * Error Boundary component to catch React rendering errors
 * Must be a class component as per React requirements
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
    };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    // Update state so the next render will show the fallback UI
    return {
      hasError: true,
      error,
    };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    // Log the error to console
    logError("ErrorBoundary", { error, errorInfo });

    // Call custom error handler if provided
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }
  }

  render() {
    if (this.state.hasError) {
      // Render custom fallback UI if provided
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default error UI
      return <DefaultErrorFallback error={this.state.error} />;
    }

    return this.props.children;
  }
}

/**
 * Default error fallback component
 */
function DefaultErrorFallback({ error }: { error: Error | null }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#060010] p-4">
      <div className="max-w-md w-full space-y-4 text-center">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold text-white">문제가 발생했습니다</h1>
          <p className="text-neutral-400">
            페이지를 표시하는 중 오류가 발생했습니다.
          </p>
        </div>

        {process.env.NODE_ENV === "development" && error && (
          <div className="p-4 bg-red-950/30 border border-red-900/50 rounded-lg text-left">
            <p className="font-mono text-xs text-red-400 break-all">
              {error.message}
            </p>
          </div>
        )}

        <div className="flex gap-3 justify-center">
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
          >
            새로고침
          </button>
          <button
            onClick={() => (window.location.href = "/")}
            className="px-4 py-2 bg-neutral-800 hover:bg-neutral-700 text-white rounded-lg transition-colors"
          >
            홈으로
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Simple error fallback for smaller components
 */
export function SimpleErrorFallback({ error }: { error: Error | null }) {
  return (
    <div className="p-4 bg-red-950/30 border border-red-900/50 rounded-lg">
      <p className="text-sm text-red-400">오류가 발생했습니다</p>
      {process.env.NODE_ENV === "development" && error && (
        <p className="text-xs text-red-400/70 mt-1 font-mono">{error.message}</p>
      )}
    </div>
  );
}
