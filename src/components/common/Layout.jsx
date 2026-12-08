import { useRouter } from "next/router";
import AppShell from "./AppShell";

// The signed-in pages get the app shell; the landing page, login/signup and public shelves stand alone.
const BARE = ["/", "/login", "/signup", "/u/[username]", "/404"];

export default function Layout({ children }) {
  const { pathname } = useRouter();
  if (BARE.includes(pathname)) return children;
  return <AppShell>{children}</AppShell>;
}
