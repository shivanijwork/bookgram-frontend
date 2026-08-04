import Link from "next/link";

export default function HomePage() {
  return (
    <section className="mx-auto flex min-h-[70vh] max-w-5xl items-center py-12">
      <div className="max-w-2xl">
        <p className="font-poppins text-sm uppercase tracking-[0.25em] text-[#99627A]">A library of your own</p>
        <h1 className="mt-4 text-6xl font-semibold leading-[0.95] text-[#4a2c24] sm:text-7xl">Every book you love, beautifully kept.</h1>
        <p className="mt-6 max-w-xl font-poppins text-lg leading-8 text-[#76584d]">Build your personal collection, shape your reading list, and return to a space designed to feel entirely yours.</p>
        <div className="mt-8 flex flex-wrap gap-4">
          <Link href="/signup" className="button">Start your library</Link>
          <Link href="/login" className="rounded-md border border-[#99627A] px-[22px] py-[10px] font-semibold uppercase text-[#643843] transition hover:bg-[#643843] hover:text-white">Log in</Link>
        </div>
      </div>
    </section>
  );
}
