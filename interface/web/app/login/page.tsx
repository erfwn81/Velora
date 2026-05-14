"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { AuthCard } from "@/components/auth/auth-card";
import { SocialButtons } from "@/components/auth/social-buttons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useAuth } from "@/lib/auth-store";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const router = useRouter();
  const login = useAuth((s) => s.login);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const emailError = submitted && !EMAIL_RE.test(email) ? "Enter a valid email" : null;
  const passwordError =
    submitted && password.length < 8 ? "Password must be at least 8 characters" : null;
  const formInvalid = !!emailError || !!passwordError;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setError(null);
    if (!EMAIL_RE.test(email) || password.length < 8) return;
    const result = login(email.trim(), password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.replace("/chat");
  };

  return (
    <AuthCard title="Welcome back" subtitle="Sign in to continue to Velora.">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-[var(--text)] mb-1.5">
            Email
          </label>
          <Input
            id="email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            aria-invalid={!!emailError}
            aria-describedby={emailError ? "email-error" : undefined}
          />
          {emailError && (
            <p id="email-error" className="mt-1 text-xs text-[var(--danger)]">
              {emailError}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label htmlFor="password" className="block text-sm font-medium text-[var(--text)]">
              Password
            </label>
            <button
              type="button"
              className="text-xs text-[var(--primary)] hover:underline"
              onClick={() => setError("Password recovery isn't wired up yet.")}
            >
              Forgot password?
            </button>
          </div>
          <Input
            id="password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 8 characters"
            aria-invalid={!!passwordError}
            aria-describedby={passwordError ? "password-error" : undefined}
          />
          {passwordError && (
            <p id="password-error" className="mt-1 text-xs text-[var(--danger)]">
              {passwordError}
            </p>
          )}
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-lg border border-[var(--danger)]/30 bg-[var(--danger)]/10 px-3 py-2 text-sm text-[var(--text)]"
          >
            {error}
          </div>
        )}

        <Button type="submit" className="w-full" disabled={formInvalid && submitted}>
          Sign in
        </Button>

        <div className="relative my-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-[var(--border)]" />
          </div>
          <div className="relative flex justify-center">
            <span className="bg-[var(--surface)] px-2 text-xs text-[var(--text-faint)]">
              or continue with
            </span>
          </div>
        </div>

        <SocialButtons />

        <p className="text-center text-sm text-[var(--text-dim)] pt-1">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="text-[var(--primary)] font-medium hover:underline">
            Register
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
