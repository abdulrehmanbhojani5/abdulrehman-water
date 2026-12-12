import Link from "next/link";
import { Droplets, ArrowRight, ShieldCheck, Boxes, LineChart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function HomePage() {
  const session = await auth();
  if (session?.user) redirect("/dashboard");

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,_rgba(15,118,110,0.18),_transparent_55%),linear-gradient(180deg,#ecfeff_0%,#f8fafc_45%,#e0f2fe_100%)]" />
      <div className="absolute -right-24 top-24 h-80 w-80 rounded-full bg-teal-300/20 blur-3xl" />
      <div className="absolute -left-16 bottom-10 h-72 w-72 rounded-full bg-cyan-400/15 blur-3xl" />

      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-700 text-white">
            <Droplets className="h-5 w-5" />
          </div>
          <span className="font-[family-name:var(--font-display)] text-xl font-semibold tracking-tight">
            Abdul Rehman Water Supply
          </span>
        </div>
        <div className="flex items-center gap-3">
          <Button asChild>
            <Link href="/login">
              Sign in
              <ArrowRight className="h-4 w-4" />
            </Link>
          </Button>
        </div>
      </header>

      <section className="mx-auto grid w-full max-w-6xl gap-12 px-6 pb-20 pt-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:pt-16">
        <div>
          <p className="mb-4 inline-flex items-center rounded-full border border-teal-200 bg-white/70 px-3 py-1 text-xs font-medium text-teal-800 backdrop-blur">
            Built for Vercel + MongoDB Atlas
          </p>
          <h1 className="font-[family-name:var(--font-display)] text-4xl font-semibold leading-tight tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Water Supply Management
          </h1>
          <p className="mt-4 max-w-xl text-lg text-slate-600">
            Run your water can delivery business with precise customer ledgers,
            inventory tracking, and profit that comes from sales—not cash
            collections alone.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link href="/login">
                Sign in to dashboard
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-[2rem] border border-teal-100 bg-gradient-to-br from-teal-800 via-cyan-800 to-slate-900 p-8 text-white shadow-2xl shadow-teal-900/20">
          <div className="absolute inset-0 bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%22120%22 viewBox=%220 0 120 120%22><path fill=%22none%22 stroke=%22rgba(255,255,255,0.08)%22 stroke-width=%222%22 d=%22M0 60 Q30 20 60 60 T120 60%22/></svg>')] opacity-70" />
          <div className="relative space-y-6">
            <Feature
              icon={ShieldCheck}
              title="Accurate ledgers"
              text="Deliveries debit, payments credit, advances stay as customer credit."
            />
            <Feature
              icon={Boxes}
              title="Live inventory"
              text="Track filled, empty, and cans currently with customers."
            />
            <Feature
              icon={LineChart}
              title="True profit"
              text="Revenue from deliveries, costs preserved historically, expenses separate."
            />
          </div>
        </div>
      </section>
    </main>
  );
}

function Feature({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof ShieldCheck;
  title: string;
  text: string;
}) {
  return (
    <div className="flex gap-4 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white/10">
        <Icon className="h-5 w-5" />
      </div>
      <div>
        <p className="font-medium">{title}</p>
        <p className="mt-1 text-sm text-teal-50/80">{text}</p>
      </div>
    </div>
  );
}
