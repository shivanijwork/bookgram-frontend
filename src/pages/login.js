import { useEffect } from "react";
import { useRouter } from "next/router";
import AuthForm from "@/components/auth/AuthForm";
import { useAuth } from "@/context/AuthContext";

export default function LoginPage() {
  const router = useRouter();
  const { login, isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      const requested = typeof router.query.redirect === "string" && router.query.redirect.startsWith("/") && !router.query.redirect.startsWith("//")
        ? router.query.redirect
        : "/shelf";
      router.replace(requested);
    }
  }, [isAuthenticated, isLoading, router]);

  const handleLogin = async (values) => {
    await login(values);
    const requested = typeof router.query.redirect === "string" && router.query.redirect.startsWith("/") && !router.query.redirect.startsWith("//")
      ? router.query.redirect
      : "/shelf";
    await router.push(requested);
  };

  return <AuthForm mode="login" onSubmit={handleLogin} />;
}
