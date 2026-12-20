import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/use-auth";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Choose a new password — Bright Haven" },
      { name: "description", content: "Set a new password for your Bright Haven account." },
      { property: "og:title", content: "Choose a new password — Bright Haven" },
      { property: "og:description", content: "Set a new password for your Bright Haven account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: ResetPassword,
});

function ResetPassword() {
  const { user, ready } = useAuth();
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    // The recovery link signs the visitor in; the new password is set on that session.
    const { error: err } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (err) {
      setError(err.message);
      return;
    }
    setDone(true);
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16 sm:px-6">
      <p className="kicker text-brand-ink">My Account</p>
      <h1 className="mt-2 text-4xl font-medium">Choose a new password</h1>
      {!ready ? (
        <p className="mt-6 text-muted-foreground">Checking your reset link…</p>
      ) : done ? (
        <div className="mt-6">
          <p role="status">Your password has been changed.</p>
          <Button className="mt-6 shadow-none" onClick={() => void navigate({ to: "/account" })}>
            Go to My Account
          </Button>
        </div>
      ) : !user ? (
        <div className="mt-6">
          <p className="text-muted-foreground">This reset link is missing or has expired.</p>
          <Link to="/auth" search={{ mode: "forgot" }} className="mt-4 inline-block underline decoration-brand decoration-2 underline-offset-4">
            Send a new reset link
          </Link>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-8 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              aria-describedby="new-password-hint"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
            <p id="new-password-hint" className="text-sm text-muted-foreground">
              At least 8 characters.
            </p>
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <Button type="submit" size="lg" disabled={busy} className="w-full shadow-none">
            {busy ? "One moment…" : "Save new password"}
          </Button>
        </form>
      )}
    </div>
  );
}
