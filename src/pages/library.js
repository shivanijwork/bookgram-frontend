import ProtectedRoute from "@/components/auth/ProtectedRoute";
import { useAuth } from "@/context/AuthContext";

export default function LibraryPage() {
  const { user } = useAuth();
  return (
    <ProtectedRoute>
      <section className="mx-auto max-w-6xl py-10">
        <p className="font-poppins text-sm uppercase tracking-[0.2em] text-[#99627A]">Personal collection</p>
        <h1 className="mt-2 text-5xl font-semibold text-[#4a2c24]">{user?.name}&rsquo;s Library</h1>
        <div className="mt-8 rounded-2xl border border-dashed border-[#b99777] bg-[#fffaf1] px-6 py-16 text-center shadow-sm">
          <p className="text-2xl text-[#4a2c24]">Your shelves are ready.</p>
          <p className="mt-2 font-poppins text-sm text-[#76584d]">The book collection module will fill this space in Phase 3.</p>
        </div>
      </section>
    </ProtectedRoute>
  );
}
