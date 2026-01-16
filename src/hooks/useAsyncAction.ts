"use client";

import { useState, useCallback } from "react";

/**
 * State for async actions
 */
export interface AsyncActionState {
  isLoading: boolean;
  error: Error | null;
}

/**
 * Return type for useAsyncAction hook
 */
export interface UseAsyncActionReturn<T = void> {
  isLoading: boolean;
  error: Error | null;
  execute: (...args: any[]) => Promise<T | undefined>;
  reset: () => void;
}

/**
 * Custom hook for handling async actions with loading and error states
 *
 * @param asyncFunction - The async function to execute
 * @returns Object containing isLoading, error, execute function, and reset function
 *
 * @example
 * ```tsx
 * const { isLoading, error, execute } = useAsyncAction(async (id: string) => {
 *   const response = await fetch(`/api/users/${id}`, { method: 'DELETE' });
 *   if (!response.ok) throw new Error('Failed to delete');
 * });
 *
 * // In component
 * <button onClick={() => execute(userId)} disabled={isLoading}>
 *   {isLoading ? 'Deleting...' : 'Delete'}
 * </button>
 * ```
 */
export function useAsyncAction<T = void>(
  asyncFunction: (...args: any[]) => Promise<T>
): UseAsyncActionReturn<T> {
  const [state, setState] = useState<AsyncActionState>({
    isLoading: false,
    error: null,
  });

  const execute = useCallback(
    async (...args: any[]): Promise<T | undefined> => {
      setState({ isLoading: true, error: null });

      try {
        const result = await asyncFunction(...args);
        setState({ isLoading: false, error: null });
        return result;
      } catch (error) {
        const errorObj = error instanceof Error ? error : new Error(String(error));
        setState({ isLoading: false, error: errorObj });
        return undefined;
      }
    },
    [asyncFunction]
  );

  const reset = useCallback(() => {
    setState({ isLoading: false, error: null });
  }, []);

  return {
    isLoading: state.isLoading,
    error: state.error,
    execute,
    reset,
  };
}

/**
 * Custom hook for handling async actions with item-specific loading states
 * Useful for lists where individual items can be in loading state
 *
 * @param asyncFunction - The async function to execute, receives itemId as first parameter
 * @returns Object containing loadingIds, error, execute function, and reset function
 *
 * @example
 * ```tsx
 * const { loadingIds, error, execute } = useAsyncActionWithId(async (id: string) => {
 *   await fetch(`/api/users/${id}`, { method: 'DELETE' });
 * });
 *
 * // In list rendering
 * users.map(user => (
 *   <button onClick={() => execute(user.id)} disabled={loadingIds.has(user.id)}>
 *     {loadingIds.has(user.id) ? <Spinner /> : 'Delete'}
 *   </button>
 * ))
 * ```
 */
export function useAsyncActionWithId<T = void>(
  asyncFunction: (id: string, ...args: any[]) => Promise<T>
): {
  loadingIds: Set<string>;
  error: Error | null;
  execute: (id: string, ...args: any[]) => Promise<T | undefined>;
  reset: () => void;
} {
  const [loadingIds, setLoadingIds] = useState<Set<string>>(new Set());
  const [error, setError] = useState<Error | null>(null);

  const execute = useCallback(
    async (id: string, ...args: any[]): Promise<T | undefined> => {
      setLoadingIds((prev) => new Set(prev).add(id));
      setError(null);

      try {
        const result = await asyncFunction(id, ...args);
        setLoadingIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
        return result;
      } catch (error) {
        const errorObj = error instanceof Error ? error : new Error(String(error));
        setError(errorObj);
        setLoadingIds((prev) => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
        return undefined;
      }
    },
    [asyncFunction]
  );

  const reset = useCallback(() => {
    setLoadingIds(new Set());
    setError(null);
  }, []);

  return {
    loadingIds,
    error,
    execute,
    reset,
  };
}
