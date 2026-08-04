import { useEffect } from "react";
import { useRouter } from "next/router";
import AuthForm from "@/components/auth/AuthForm";
import { useAuth } from "@/context/AuthContext";

export default function SignupPage() {
  const router = useRouter();
  const { register, isAuthenticated, isLoading } = useAuth();

  useEffect(() => {
    if (!isLoading && isAuthenticated) router.replace("/library");
  }, [isAuthenticated, isLoading, router]);

  const handleSignup = async (values) => {
    await register(values);
    await router.push("/library");
  };

  return <section className="flex min-h-[70vh] items-center py-10"><AuthForm mode="signup" onSubmit={handleSignup} /></section>;
}
