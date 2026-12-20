import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

type Mode = "signin" | "signup" | "forgot";

export const Route = createFileRoute("/auth")({
  validateSearch: (s: Record<string, unknown>): { mode?: "signup" | "forgot" } => {
    const m = s["mode"];
    return m === "signup" || m === "forgot" ? { mode: m } : {};
  },
  head: () => ({
    meta: [
      { title: "Sign in — Bright Haven" },
      { name: "description", content: "Sign in or create your Bright Haven account." },
      { property: "og:title", content: "Sign in — Bright Haven" },
      { property: "og:description", content: "Sign in or create your Bright Haven account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

const COPY: Record<Mode, { title: string; submit: string }> = {
  signin: { title: "Sign in", submit: "Sign in" },
  signup: { title: "Create your account", submit: "Create account" },
  forgot: { title: "Reset your password", submit: "Send reset link" },
};

function AuthPage() {
  const search = Route.useSearch();
  const mode: Mode = search.mode ?? "signin";
  const navigate = useNavigate();
  const { user } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) {
          setError(
            err.code === "email_not_confirmed"
              ? "Please confirm your email address first. The link is in the message we sent you."
              : "That email and password do not match an account.",
          );
          return;
        }
        await navigate({ to: "/account" });
      } else if (mode === "signup") {
        const { data, error: err } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: window.location.origin,
            data: { display_name: name.trim() },
          },
        });
        if (err) {
          setError(err.message);
          return;
        }
        if (data.session) await navigate({ to: "/account" });
        else setNotice("Check your email. Open the confirmation link we sent to finish creating your account.");
      } else {
        const { error: err } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (err) {
          setError(err.message);
          return;
        }
        setNotice("If an account uses that address, a reset link is on its way.");
      }
    } finally {
      setBusy(false);
    }
  }

  if (user && !notice) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
        <h1 className="text-4xl font-medium">You are signed in</h1>
        <p className="mt-3 text-muted-foreground">{user.email}</p>
        <div className="mt-6 flex gap-4">
          <Button asChild className="shadow-none">
            <Link to="/account">My Account</Link>
          </Button>
          <Button asChild variant="outline" className="shadow-none">
            <Link to="/library">My Library</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <p className="kicker text-brand-ink">My Account</p>
      <h1 className="mt-2 text-4xl font-medium">{COPY[mode].title}</h1>

      <form onSubmit={submit} className="mt-8 space-y-5" noValidate={false}>
        {mode === "signup" && (
          <div className="space-y-2">
            <Label htmlFor="auth-name">Name</Label>
            <Input id="auth-name" autoComplete="name" maxLength={80} value={name} onChange={(e) => setName(e.target.value)} />
          </div>
        )}
        <div className="space-y-2">
          <Label htmlFor="auth-email">Email</Label>
          <Input id="auth-email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        {mode !== "forgot" && (
          <div className="space-y-2">
            <Label htmlFor="auth-password">Password</Label>
            <Input
              id="auth-password"
              type="password"
              required
              minLength={8}
              autoComplete={mode === "signup" ? "new-password" : "current-password"}
              aria-describedby={mode === "signup" ? "auth-password-hint" : undefined}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            {mode === "signup" && (
              <p id="auth-password-hint" className="text-sm text-muted-foreground">
                At least 8 characters.
              </p>
            )}
          </div>
        )}
        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="border-l-2 border-brand pl-3 text-sm">
            {notice}
          </p>
        )}
        <Button type="submit" size="lg" disabled={busy} className="w-full shadow-none">
          {busy ? "One moment…" : COPY[mode].submit}
        </Button>
      </form>

      <div className="mt-6 flex flex-col gap-2 text-sm">
        {mode !== "signin" && (
          <Link to="/auth" className="underline underline-offset-4">
            Have an account? Sign in
          </Link>
        )}
        {mode !== "signup" && (
          <Link to="/auth" search={{ mode: "signup" }} className="underline underline-offset-4">
            New here? Create an account
          </Link>
        )}
        {mode === "signin" && (
          <Link to="/auth" search={{ mode: "forgot" }} className="underline underline-offset-4">
            Forgot your password?
          </Link>
        )}
      </div>
    </div>
  );
}
