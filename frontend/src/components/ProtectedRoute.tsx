import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { SkeletonCard } from "./Skeleton";

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, accessToken, loading } = useAuth();

  if (loading) {
    return (
      <div className="page page-loading" aria-busy="true" aria-label="Loading app">
        <SkeletonCard />
        <SkeletonCard />
      </div>
    );
  }

  if (!user || !accessToken) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
