import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { formatPrice } from "@/lib/catalog";
import { STATUS_LABEL, type OrderStatus } from "@/lib/payment-rules";

export const Route = createFileRoute("/_authenticated/account")({
  head: () => ({
    meta: [
      { title: "My Account — Bright Haven" },
      { name: "description", content: "Your Bright Haven profile and orders." },
      { property: "og:title", content: "My Account — Bright Haven" },
      { property: "og:description", content: "Your Bright Haven profile and orders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Account,
});

function ProfileForm({ userId }: { userId: string }) {
  const queryClient = useQueryClient();
  const profile = useQuery({
    queryKey: ["profile", userId],
    queryFn: async () => {
      const { data, error } = await supabase.from("profiles").select("display_name").eq("id", userId).maybeSingle();
      if (error) throw error;
      return data?.display_name ?? "";
    },
  });
  const [draft, setDraft] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const save = useMutation({
    mutationFn: async (displayName: string) => {
      const { error } = await supabase.from("profiles").update({ display_name: displayName || null }).eq("id", userId);
      if (error) throw error;
    },
    onSuccess: async () => {
      setSaved(true);
      await queryClient.invalidateQueries({ queryKey: ["profile", userId] });
    },
  });
  function submit(e: FormEvent) {
    e.preventDefault();
    setSaved(false);
    save.mutate((draft ?? profile.data ?? "").trim().slice(0, 80));
  }
  return (
    <form onSubmit={submit} className="mt-4 max-w-sm space-y-3">
      <div className="space-y-2">
        <Label htmlFor="display-name">Name</Label>
        <Input
          id="display-name"
          autoComplete="name"
          maxLength={80}
          disabled={profile.isPending}
          value={draft ?? profile.data ?? ""}
          onChange={(e) => setDraft(e.target.value)}
        />
      </div>
      <Button type="submit" variant="outline" disabled={save.isPending || profile.isPending} className="shadow-none">
        {save.isPending ? "Saving…" : "Save name"}
      </Button>
      {saved && (
        <p role="status" className="text-sm">
          Saved.
        </p>
      )}
      {(save.isError || profile.isError) && (
        <p role="alert" className="text-sm text-destructive">
          We could not reach your profile. Please try again.
        </p>
      )}
    </form>
  );
}

function Orders() {
  const orders = useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("orders")
        .select("id,order_number,status,total_cents,created_at,order_items(sku,title,price_cents)")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });
  if (orders.isPending) return <p className="mt-4 text-muted-foreground">Loading your orders…</p>;
  if (orders.isError) {
    return (
      <p role="alert" className="mt-4 text-destructive">
        We could not load your orders. Please try again.
      </p>
    );
  }
  if (orders.data.length === 0) {
    return (
      <p className="mt-4 max-w-prose text-muted-foreground">
        You have no orders yet.
      </p>
    );
  }
  return (
    <ul className="mt-4 divide-y border-y">
      {orders.data.map((o) => (
        <li key={o.id} className="py-4">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="font-medium">
              {o.order_number ? (
                <Link
                  to="/orders/$orderNumber"
                  params={{ orderNumber: o.order_number }}
                  className="underline decoration-brand decoration-2 underline-offset-4"
                >
                  {o.order_number}
                </Link>
              ) : (
                "Order"
              )}
              <span className="ml-3 text-muted-foreground">
                {new Date(o.created_at).toLocaleDateString("en-US", { dateStyle: "long" })}
              </span>
              <span className="ml-3 kicker text-muted-foreground">{STATUS_LABEL[o.status as OrderStatus] ?? o.status}</span>
            </p>
            <p className="font-display text-xl tabular-nums">{formatPrice(o.total_cents)}</p>
          </div>
          <ul className="mt-2 text-sm text-muted-foreground">
            {o.order_items.map((i) => (
              <li key={i.sku} className="flex justify-between gap-4">
                <span>{i.title}</span>
                <span className="tabular-nums">{formatPrice(i.price_cents)}</span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

function Account() {
  const { user } = Route.useRouteContext();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  async function signOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <p className="kicker text-brand-ink">My Account</p>
      <h1 className="mt-2 text-4xl font-medium sm:text-5xl">Your account</h1>
      <p className="mt-3 text-muted-foreground">Signed in as {user.email}</p>

      <section aria-labelledby="profile" className="mt-10 border-t pt-8">
        <h2 id="profile" className="text-2xl font-medium">
          Profile
        </h2>
        <ProfileForm userId={user.id} />
      </section>

      <section aria-labelledby="orders" className="mt-10 border-t pt-8">
        <h2 id="orders" className="text-2xl font-medium">
          Orders
        </h2>
        <Orders />
      </section>

      <section aria-labelledby="more" className="mt-10 flex flex-wrap items-center gap-4 border-t pt-8">
        <h2 id="more" className="sr-only">
          More
        </h2>
        <Button asChild variant="outline" className="shadow-none">
          <Link to="/library">My Library</Link>
        </Button>
        <Button asChild variant="outline" className="shadow-none">
          <Link to="/auth" search={{ mode: "forgot" }}>
            Change password by email
          </Link>
        </Button>
        <Button type="button" variant="ghost" onClick={() => void signOut()}>
          Sign out
        </Button>
      </section>
    </div>
  );
}
