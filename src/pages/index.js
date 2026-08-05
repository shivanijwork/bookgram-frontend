import Link from "next/link";
import Image from "next/image";

export default function HomePage() {
  return (
    <section className="vintage-home">
      <div className="vintage-home__glow" />
      <div className="vintage-home__copy">
        <p>A quiet corner for every kind of nerd</p>
        <h1>Let your nerd soul feel at home.</h1>
        <span>Keep every story you obsess over in a library built for the curious, cozy, gloriously nerdy part of you.</span>
        <div><Link href="/signup" className="vintage-primary">Give your nerd a home</Link><Link href="/login" className="vintage-secondary">Enter the reading room</Link></div>
      </div>
      <div className="vintage-home__books" aria-hidden="true"><Image src="/vintage-book-spines.png" alt="" width={1536} height={1024} priority /></div>
    </section>
  );
}
