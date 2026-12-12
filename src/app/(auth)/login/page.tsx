"use client";

import { useActionState } from "react";
import { Droplets } from "lucide-react";
import { loginAction, type ActionResult } from "@/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function LoginPage() {
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(
    loginAction,
    null
  );

  return (
    <main className="flex min-h-screen items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-white/90 p-8 shadow-xl shadow-teal-900/5 backdrop-blur">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-700 text-white">
            <Droplets className="h-6 w-6" />
          </div>
          <h1 className="font-[family-name:var(--font-display)] text-2xl font-semibold">
            Abdul Rehman Water Supply — Login
          </h1>
          <p className="mt-1 text-sm text-[var(--muted-foreground)]">
            Delivery, hisab, aur stock yahan se manage karein
          </p>
        </div>

        <form action={formAction} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              placeholder="Apna email likhein"
              defaultValue="admin@abdulrehman.com"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">Password</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              minLength={6}
              placeholder="Password likhein"
            />
          </div>

          {state && !state.success ? (
            <p className="rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {state.error}
            </p>
          ) : null}

          <Button type="submit" className="w-full" disabled={pending}>
            {pending ? "Login ho raha hai..." : "Login karein"}
          </Button>
        </form>
      </div>
    </main>
  );
}