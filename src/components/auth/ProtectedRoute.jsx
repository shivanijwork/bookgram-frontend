import { useEffect } from "react";
import { useRouter } from "next/router";
import { useAuth } from "@/context/AuthContext";

export default function ProtectedRoute({ children }) {
  const router = useRouter();
  const { isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.replace(`/login?redirect=${encodeURIComponent(router.asPath)}`);
    }
  }, [isAuthenticated, isLoading, router]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="flex min-h-[55vh] items-center justify-center" role="status">
        <div className="h-9 w-9 animate-spin rounded-full border-4 border-[#d7c0a5] border-t-[#643843]" />
        <span className="sr-only">Restoring your library session</span>
      </div>
    );
  }

  return children;
}
