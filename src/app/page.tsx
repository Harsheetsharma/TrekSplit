import Link from "next/link";
import { ArrowRight, Compass, ReceiptText, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top_left,rgba(20,184,166,.22),transparent_32rem),linear-gradient(135deg,#f8fafc,#ecfeff_55%,#fff7ed)] dark:bg-[radial-gradient(circle_at_top_left,rgba(45,212,191,.18),transparent_32rem),linear-gradient(135deg,#020617,#0f172a_60%,#1f2937)]">
      <section className="mx-auto flex min-h-screen w-full max-w-7xl flex-col justify-between px-5 py-5 sm:px-8">
        <nav className="flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="grid size-9 place-items-center rounded-md bg-primary text-primary-foreground">
              <Compass className="size-5" />
            </span>
            TrekSplit
          </Link>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost">
              <Link href="/login">Log in</Link>
            </Button>
            <Button asChild>
              <Link href="/dashboard">Open app</Link>
            </Button>
          </div>
        </nav>

        <div className="grid gap-10 py-12 md:grid-cols-[1.05fr_.95fr] md:items-center">
          <div className="animate-fade-up space-y-7">
            <p className="w-fit rounded-full border bg-white/70 px-3 py-1 text-sm text-muted-foreground backdrop-blur dark:bg-slate-950/50">
              Open-source travel expense collaboration
            </p>
            <div className="space-y-5">
              <h1 className="max-w-3xl text-5xl font-semibold tracking-normal sm:text-6xl lg:text-7xl">
                TrekSplit
              </h1>
              <p className="max-w-2xl text-lg leading-8 text-muted-foreground">
                Plan shared costs, split fairly, and settle with the fewest payments across treks, vacations,
                events, and weekends away.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/dashboard">
                  Start splitting <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline">
                <Link href="/login">Sign in</Link>
              </Button>
            </div>
          </div>

          <div className="glass animate-fade-up rounded-lg p-4">
            <div className="rounded-md bg-slate-950 p-5 text-slate-50 shadow-2xl">
              <div className="flex items-start justify-between border-b border-white/10 pb-4">
                <div>
                  <p className="text-sm text-teal-200">Himalayan basecamp</p>
                  <h2 className="mt-1 text-2xl font-semibold">₹84,630 total</h2>
                </div>
                <ReceiptText className="size-6 text-amber-300" />
              </div>
              <div className="grid gap-3 py-5">
                {[
                  ["Food", "₹18,700", "bg-teal-400"],
                  ["Travel", "₹31,200", "bg-amber-300"],
                  ["Stay", "₹22,500", "bg-sky-300"],
                  ["Equipment", "₹12,230", "bg-rose-300"],
                ].map(([label, amount, color]) => (
                  <div key={label} className="flex items-center justify-between rounded-md bg-white/8 px-3 py-3">
                    <div className="flex items-center gap-3">
                      <span className={`size-3 rounded-full ${color}`} />
                      <span>{label}</span>
                    </div>
                    <span className="font-medium">{amount}</span>
                  </div>
                ))}
              </div>
              <div className="rounded-md border border-teal-300/25 bg-teal-300/10 p-4">
                <div className="mb-2 flex items-center gap-2 text-teal-100">
                  <ShieldCheck className="size-4" />
                  Settlement optimized
                </div>
                <p className="text-sm text-slate-300">Aarav pays Maya ₹3,800. Nia pays Kabir ₹1,250.</p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-3 pb-4 text-sm text-muted-foreground sm:grid-cols-3">
          <span>Realtime Supabase sync</span>
          <span>Offline-friendly PWA</span>
          <span>MIT licensed and Vercel ready</span>
        </div>
      </section>
    </main>
  );
}
