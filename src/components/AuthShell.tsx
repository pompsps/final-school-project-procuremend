import Link from "next/link";

export function AuthShell({
  children,
  hero = false,
}: {
  children: React.ReactNode;
  hero?: boolean;
}) {
  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="relative hidden flex-col  bg-(--forest) p-12  text-white lg:flex justify-end gap-60">
        <div className="flex flex-col">
          <Link href="/" className="font-display text-7xl my-10">
            Procuremend.
          </Link>
          <p className="text-xs tracking-[0.25em] text-white/60">
            BUILT FOR WHAT&apos;S NEXT
          </p>
          <p className="mt-2 text-xs tracking-[0.25em] text-accent">
            ONE PLACE. EVERY PROJECT.
          </p>
          <h1 className="font-display mt-6 text-4xl leading-[1.05]">
            Good work starts <em className="text-accent">together.</em>
          </h1>
          <p className="mt-6 max-w-md text-white/70">
            Bring every contract, purchase, and project milestone into focus. So
            your team can spend less time chasing details and more time
            building.
          </p>
          {hero && (
            <dl className="mt-10 flex gap-10">
              {[
                ["24+", "active projects"],
                ["186", "trusted partners"],
                ["98%", "on-time delivery"],
              ].map(([n, l]) => (
                <div key={l}>
                  <dt className="font-display text-3xl">{n}</dt>
                  <dd className="text-sm text-white/60">{l}</dd>
                </div>
              ))}
            </dl>
          )}
        </div>
        <p className="text-sm text-white/50">A better way to build.</p>
      </section>
      <section className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <Link href="/" className="font-display mb-8 block text-2xl lg:hidden">
            Procuremend.
          </Link>
          {children}
          <p className="mt-10 text-center text-xs text-stone-500">
            © 2026 Procuremend ·{" "}
            <a
              href="mailto:support@fieldwork.example"
              className="hover:underline">
              Need help?
            </a>
          </p>
        </div>
      </section>
    </main>
  );
}
