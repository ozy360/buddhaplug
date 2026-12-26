"use client";

import { Eye, EyeOff } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { signIn } from "@/app/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function LoginForm() {
  const params = useSearchParams();
  const [error, setError] = useState<string | null>(null);
  const [visible, setVisible] = useState(false);
  const [pending, startTransition] = useTransition();

  if (params.get("setup") === "db") {
    return (
      <div className="rounded-xl bg-muted p-6 text-sm">
        <p className="font-medium">The database isn&apos;t connected.</p>
        <p className="mt-2 text-muted-foreground">Set MONGODB_URI in the environment, then reload. The shop runs on the starter catalogue until then.</p>
      </div>
    );
  }

  // onSubmit (not a form action) so a failed attempt keeps what was typed.
  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setError(null);
    startTransition(async () => {
      // On success the action redirects to the dashboard; it only returns on failure.
      const res = await signIn(String(form.get("email") ?? ""), String(form.get("password") ?? ""));
      if (res?.error) setError(res.error);
    });
  }

  return (
    <form onSubmit={submit} className="space-y-5">
      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input id="email" name="email" type="email" autoComplete="username" required aria-invalid={Boolean(error)} aria-describedby={error ? "login-error" : undefined} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <Input
            id="password"
            name="password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            autoCapitalize="none"
            spellCheck={false}
            required
            aria-invalid={Boolean(error)}
            aria-describedby={error ? "login-error" : undefined}
            className="pr-11"
          />
          <button
            type="button"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute top-0 right-0 grid size-11 place-items-center rounded-md text-muted-foreground hover:text-foreground"
          >
            {visible ? <EyeOff className="size-5" strokeWidth={1.5} aria-hidden /> : <Eye className="size-5" strokeWidth={1.5} aria-hidden />}
          </button>
        </div>
      </div>
      {error && (
        <p id="login-error" role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
      <Button type="submit" className="mt-2 px-8 sm:w-full" disabled={pending}>
        {pending ? "One moment…" : "Sign in"}
      </Button>
    </form>
  );
}
