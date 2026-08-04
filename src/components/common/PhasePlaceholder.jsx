import ProtectedRoute from "@/components/auth/ProtectedRoute";

export default function PhasePlaceholder({ eyebrow, title, description }) {
  return (
    <ProtectedRoute>
      <section className="mx-auto max-w-5xl py-12">
        <p className="font-poppins text-sm uppercase tracking-[0.2em] text-[#99627A]">{eyebrow}</p>
        <h1 className="mt-2 text-5xl font-semibold text-[#4a2c24]">{title}</h1>
        <div className="mt-8 rounded-2xl border border-dashed border-[#b99777] bg-[#fffaf1] px-6 py-14 text-center shadow-sm">
          <p className="font-poppins text-[#76584d]">{description}</p>
        </div>
      </section>
    </ProtectedRoute>
  );
}
