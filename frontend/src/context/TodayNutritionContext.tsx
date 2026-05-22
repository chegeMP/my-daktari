import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useAuth } from "./AuthContext";
import { api } from "../lib/api";
import type { TodayNutritionSummary } from "../types";

interface TodayNutritionContextValue {
  summary: TodayNutritionSummary | null;
  loading: boolean;
  error: string | null;
  refreshTodaySummary: (force?: boolean) => Promise<void>;
  invalidateTodaySummary: () => void;
}

const TodayNutritionContext = createContext<TodayNutritionContextValue | null>(null);

export function TodayNutritionProvider({ children }: { children: ReactNode }) {
  const { accessToken } = useAuth();
  const [summary, setSummary] = useState<TodayNutritionSummary | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cacheVersion, setCacheVersion] = useState(0);
  const cachedTokenRef = useRef<string | null>(null);

  const invalidateTodaySummary = useCallback(() => {
    cachedTokenRef.current = null;
    setSummary(null);
    setError(null);
    setCacheVersion((v) => v + 1);
  }, []);

  const refreshTodaySummary = useCallback(
    async (force = false) => {
      if (!accessToken) {
        invalidateTodaySummary();
        return;
      }

      if (!force && cachedTokenRef.current === accessToken) {
        return;
      }

      setLoading(true);
      setError(null);
      try {
        const data = await api.todayNutrition(accessToken);
        setSummary(data);
        cachedTokenRef.current = accessToken;
      } catch (e) {
        const msg = e instanceof Error ? e.message : "Failed to load";
        setError(msg);
        setSummary(null);
        cachedTokenRef.current = null;
      } finally {
        setLoading(false);
      }
    },
    [accessToken, invalidateTodaySummary],
  );

  useEffect(() => {
    if (!accessToken) {
      cachedTokenRef.current = null;
      setSummary(null);
      setError(null);
      return;
    }
    if (cachedTokenRef.current === accessToken) return;
    void refreshTodaySummary();
  }, [accessToken, cacheVersion, refreshTodaySummary]);

  const value = useMemo(
    () => ({
      summary,
      loading,
      error,
      refreshTodaySummary,
      invalidateTodaySummary,
    }),
    [summary, loading, error, refreshTodaySummary, invalidateTodaySummary],
  );

  return (
    <TodayNutritionContext.Provider value={value}>{children}</TodayNutritionContext.Provider>
  );
}

export function useTodayNutrition() {
  const ctx = useContext(TodayNutritionContext);
  if (!ctx) throw new Error("useTodayNutrition must be used within TodayNutritionProvider");
  return ctx;
}
