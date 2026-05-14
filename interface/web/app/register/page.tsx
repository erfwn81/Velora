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

export default function RegisterPage() {
  const router = useRouter();
  const register = useAuth((s) => s.register);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const nameError = submitted && name.trim().length < 1 ? "Name is required" : null;
  const emailError =
    submitted && !EMAIL_RE.test(email) ? "Enter a valid email" : null;
  const passwordError =
    submitted && password.length < 8 ? "Password must be at least 8 characters" : null;
  const confirmError =
    submitted && password !== confirm ? "Passwords do not match" : null;
  const invalid =
    !!nameError || !!emailError || !!passwordError || !!confirmError;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setError(null);
    if (
      name.trim().length < 1 ||
      !EMAIL_RE.test(email) ||
      password.length < 8 ||
      password !== confirm
    ) {
      return;
    }
    const result = register(name.trim(), email.trim(), password);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.replace("/chat");
  };

  return (
    <AuthCard title="Create your account" subtitle="Start working with Velora's agents.">
      <form onSubmit={onSubmit} className="space-y-4" noValidate>
        <div>
          <label htmlFor="name" className="block text-sm font-medium text-[var(--text)] mb-1.5">
            Full name
          </label>
          <Input
            id="name"
            autoComplete="name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Jane Doe"
            aria-invalid={!!nameError}
            aria-describedby={nameError ? "name-error" : undefined}
          />
          {nameError && (
            <p id="name-error" className="mt-1 text-xs text-[var(--danger)]">
              {nameError}
            </p>
          )}
        </div>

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
          <label htmlFor="password" className="block text-sm font-medium text-[var(--text)] mb-1.5">
            Password
          </label>
          <Input
            id="password"
            type="password"
            autoComplete="new-password"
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

        <div>
          <label htmlFor="confirm" className="block text-sm font-medium text-[var(--text)] mb-1.5">
            Confirm password
          </label>
          <Input
            id="confirm"
            type="password"
            autoComplete="new-password"
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            placeholder="Repeat your password"
            aria-invalid={!!confirmError}
            aria-describedby={confirmError ? "confirm-error" : undefined}
          />
          {confirmError && (
            <p id="confirm-error" className="mt-1 text-xs text-[var(--danger)]">
              {confirmError}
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

        <Button type="submit" className="w-full" disabled={invalid && submitted}>
          Create account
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
          Already have an account?{" "}
          <Link href="/login" className="text-[var(--primary)] font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </form>
    </AuthCard>
  );
}
