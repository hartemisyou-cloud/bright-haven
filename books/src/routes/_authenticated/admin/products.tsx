import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState } from "react";

import { AdminPage, input, Loading, Notice, Pill, Section } from "@/components/admin/ui";
import { Button } from "@/components/ui/button";
import { adminCreateProduct, adminSaveCategory, adminProducts, adminReplaceAsset, adminSaveProduct, adminSetKitMembers } from "@/lib/admin.functions";
import { formatPrice, SUBJECTS } from "@/lib/catalog";
import { allowedPrices } from "@/lib/file-rules";

export const Route = createFileRoute("/_authenticated/admin/products")({ component: Products });

type Data = Awaited<ReturnType<typeof adminProducts>>;
type Product = Data["products"][number];

function useRefresh() {
  const qc = useQueryClient();
  const router = useRouter();
  return async () => {
    await Promise.all([qc.invalidateQueries({ queryKey: ["admin"] }), qc.invalidateQueries({ queryKey: ["catalog"] }), qc.invalidateQueries({ queryKey: ["site"] })]);
    await router.invalidate();
  };
}

function FileSlot({ sku, format, file }: { sku: string; format: "pdf" | "epub"; file: Data["files"][number] | undefined }) {
  const upload = useServerFn(adminReplaceAsset);
  const refresh = useRefresh();
  const m = useMutation({
    mutationFn: (f: File) => {
      const body = new FormData();
      body.set("sku", sku);
      body.set("format", format);
      body.set("file", f);
      return upload({ data: body });
    },
    onSuccess: refresh,
  });
  const id = `file-${sku}-${format}`;
  return (
    <div className="text-sm">
      <p>
        <span className="font-semibold">{format.toUpperCase()}</span>{" "}
        {file ? (
          <span className="text-muted-foreground">
            {(file.bytes / 1024).toFixed(0)} KB · sha256 <code className="font-mono text-xs">{file.sha256.slice(0, 12)}…</code>
          </span>
        ) : (
          <Pill tone="wait">Missing</Pill>
        )}
      </p>
      <label htmlFor={id} className="mt-1 block text-xs text-muted-foreground">
        Replace {format.toUpperCase()} (checked before it replaces the stored file)
      </label>
      <input
        id={id}
        type="file"
        accept={format === "pdf" ? "application/pdf,.pdf" : "application/epub+zip,.epub"}
        disabled={m.isPending}
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) m.mutate(f);
          e.target.value = "";
        }}
        className="mt-1 block w-full max-w-xs text-xs"
      />
      {m.isPending && <p className="text-xs text-muted-foreground">Checking and storing…</p>}
      <Notice result={m.data} error={m.isError} />
    </div>
  );
}

function ProductEditor({ product, data }: { product: Product; data: Data }) {
  const save = useServerFn(adminSaveProduct);
  const setMembers = useServerFn(adminSetKitMembers);
  const refresh = useRefresh();
  const [title, setTitle] = useState(product.title);
  const [category, setCategory] = useState(product.category);
  const [price, setPrice] = useState(product.price_cents);
  const [published, setPublished] = useState(product.published);
  const [sales, setSales] = useState(product.sales_enabled);
  const currentMembers = data.kitItems.filter((k) => k.kit_sku === product.sku).map((k) => k.book_sku);
  const [members, setMembersDraft] = useState(currentMembers.join(", "));
  const m = useMutation({
    mutationFn: () => save({ data: { sku: product.sku, title, category, priceCents: price, published, salesEnabled: sales } }),
    onSuccess: refresh,
  });
  const km = useMutation({
    mutationFn: () => setMembers({ data: { kitSku: product.sku, members: members.split(/[\s,]+/).map((s) => s.trim().toUpperCase()).filter(Boolean) } }),
    onSuccess: refresh,
  });
  const isKit = product.kind === "kit";
  const p = `p-${product.sku}`;
  return (
    <details className="border-b py-3">
      <summary className="grid cursor-pointer grid-cols-[5rem_minmax(0,1fr)_auto] items-center gap-3 text-sm sm:grid-cols-[5rem_minmax(0,1fr)_6rem_auto]">
        <code className="font-mono text-xs">{product.sku}</code>
        <span className="truncate font-display text-base">{product.title}</span>
        <span className="hidden tabular-nums sm:block">{formatPrice(product.price_cents)}</span>
        <span className="flex gap-1">
          {!product.published && <Pill tone="plain">Hidden</Pill>}
          {product.sales_enabled ? <Pill tone="good">On sale</Pill> : <Pill tone="wait">Preview</Pill>}
        </span>
      </summary>
      <form
        className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4"
        onSubmit={(e) => {
          e.preventDefault();
          m.mutate();
        }}
      >
        <label htmlFor={`${p}-title`} className="text-sm sm:col-span-2">
          Title
          <input id={`${p}-title`} required minLength={2} maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} className={`${input} mt-1`} />
        </label>
        <label htmlFor={`${p}-cat`} className="text-sm">
          Category
          <select id={`${p}-cat`} value={category} onChange={(e) => setCategory(e.target.value)} disabled={isKit} className={`${input} mt-1`}>
            {isKit ? <option>Collections</option> : data.categories.map((s) => <option key={s.key}>{s.label}</option>)}
          </select>
        </label>
        <label htmlFor={`${p}-price`} className="text-sm">
          Price (USD)
          <select id={`${p}-price`} value={price} onChange={(e) => setPrice(Number(e.target.value))} className={`${input} mt-1`}>
            {allowedPrices(product.kind).map((c) => (
              <option key={c} value={c}>
                {formatPrice(c)}
              </option>
            ))}
          </select>
        </label>
        <label htmlFor={`${p}-pub`} className="flex items-center gap-2 text-sm">
          <input id={`${p}-pub`} type="checkbox" className="size-4 accent-(--primary)" checked={published} onChange={(e) => setPublished(e.target.checked)} />
          Visible in the shop
        </label>
        <label htmlFor={`${p}-sales`} className="flex items-center gap-2 text-sm">
          <input id={`${p}-sales`} type="checkbox" className="size-4 accent-(--primary)" checked={sales} onChange={(e) => setSales(e.target.checked)} />
          Sales open for this product
        </label>
        <div className="flex items-center gap-3 sm:col-span-2">
          <Button type="submit" size="sm" disabled={m.isPending} className="shadow-none">
            {m.isPending ? "Saving…" : `Save ${product.sku}`}
          </Button>
          <Notice result={m.data} error={m.isError} />
        </div>
      </form>
      {isKit ? (
        <form
          className="mt-5 max-w-xl"
          onSubmit={(e) => {
            e.preventDefault();
            km.mutate();
          }}
        >
          <label htmlFor={`${p}-members`} className="text-sm">
            Books in this kit, in order (SKUs separated by commas)
            <input id={`${p}-members`} value={members} onChange={(e) => setMembersDraft(e.target.value)} className={`${input} mt-1 font-mono`} />
          </label>
          <p className="mt-1 text-xs text-muted-foreground">
            Now: {currentMembers.map((s) => data.products.find((x) => x.sku === s)?.title ?? s).join(" · ") || "no books"}
          </p>
          <div className="mt-2 flex items-center gap-3">
            <Button type="submit" size="sm" variant="outline" disabled={km.isPending} className="shadow-none">
              Save kit contents
            </Button>
            <Notice result={km.data} error={km.isError} />
          </div>
        </form>
      ) : (
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {(["pdf", "epub"] as const).map((f) => (
            <FileSlot key={f} sku={product.sku} format={f} file={data.files.find((a) => a.sku === product.sku && a.format === f)} />
          ))}
        </div>
      )}
    </details>
  );
}

function NewProduct({ data }: { data: Data }) {
  const create = useServerFn(adminCreateProduct);
  const refresh = useRefresh();
  const [kind, setKind] = useState<"book" | "kit">("book");
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>(SUBJECTS[0].label);
  const [price, setPrice] = useState<number>(2000);
  const m = useMutation({
    mutationFn: () => create({ data: { kind, title, category: kind === "kit" ? "Collections" : category, priceCents: price } }),
    onSuccess: refresh,
  });
  return (
    <form
      className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5"
      onSubmit={(e) => {
        e.preventDefault();
        m.mutate();
      }}
    >
      <label htmlFor="new-kind" className="text-sm">
        Type
        <select
          id="new-kind"
          value={kind}
          onChange={(e) => {
            const k = e.target.value === "kit" ? "kit" : "book";
            setKind(k);
            setPrice(allowedPrices(k)[0] ?? 2000);
          }}
          className={`${input} mt-1`}
        >
          <option value="book">Book</option>
          <option value="kit">Kit</option>
        </select>
      </label>
      <label htmlFor="new-title" className="text-sm lg:col-span-2">
        Title
        <input id="new-title" required minLength={2} maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} className={`${input} mt-1`} />
      </label>
      <label htmlFor="new-cat" className="text-sm">
        Category
        <select id="new-cat" value={kind === "kit" ? "Collections" : category} disabled={kind === "kit"} onChange={(e) => setCategory(e.target.value)} className={`${input} mt-1`}>
          {kind === "kit" ? <option>Collections</option> : data.categories.map((s) => <option key={s.key}>{s.label}</option>)}
        </select>
      </label>
      <label htmlFor="new-price" className="text-sm">
        Price (USD)
        <select id="new-price" value={price} onChange={(e) => setPrice(Number(e.target.value))} className={`${input} mt-1`}>
          {allowedPrices(kind).map((c) => (
            <option key={c} value={c}>
              {formatPrice(c)}
            </option>
          ))}
        </select>
      </label>
      <div className="flex items-center gap-3 sm:col-span-2 lg:col-span-5">
        <Button type="submit" size="sm" variant="outline" disabled={m.isPending} className="shadow-none">
          Create (hidden, not on sale)
        </Button>
        <Notice result={m.data} error={m.isError} />
      </div>
    </form>
  );
}

function Products() {
  const load = useServerFn(adminProducts);
  const q = useQuery({ queryKey: ["admin", "products"], queryFn: () => load() });
  return (
    <AdminPage
      title="Products & files"
      intro="Titles, prices on the seven fixed levels, visibility, sales, kit contents and the private PDF and EPUB files. Opening sales for a product does not by itself open checkout: Stripe and the eligible countries must also be set."
    >
      <Loading state={q} />
      {q.data && (
        <>
          <Section title="Books">
            {q.data.products.filter((p) => p.kind === "book").map((p) => (
              <ProductEditor key={`${p.sku}-${p.title}-${p.price_cents}-${p.published}-${p.sales_enabled}`} product={p} data={q.data} />
            ))}
          </Section>
          <Section title="Kits">
            {q.data.products.filter((p) => p.kind === "kit").map((p) => (
              <ProductEditor key={`${p.sku}-${p.title}-${p.price_cents}-${p.published}-${p.sales_enabled}`} product={p} data={q.data} />
            ))}
          </Section>
          <Section title="Categories">
            <div className="space-y-5">
              {q.data.categories.map((c) => <CategoryEditor key={`${c.key}-${c.label}-${c.line}-${c.position}-${c.visible}`} initial={c} />)}
              <CategoryEditor />
            </div>
          </Section>
          <Section title="New product">
            <NewProduct data={q.data} />
          </Section>
        </>
      )}
    </AdminPage>
  );
}

function CategoryEditor({ initial }: { initial?: Data["categories"][number] }) {
  const save = useServerFn(adminSaveCategory);
  const refresh = useRefresh();
  const [key, setKey] = useState(initial?.key ?? "");
  const [label, setLabel] = useState(initial?.label ?? "");
  const [line, setLine] = useState(initial?.line ?? "");
  const [position, setPosition] = useState(initial?.position ?? 6);
  const [visible, setVisible] = useState(initial?.visible ?? true);
  const m = useMutation({ mutationFn: () => save({ data: { key, label, line, position, visible } }), onSuccess: refresh });
  const id = initial?.key ?? "new";
  return (
    <form className="grid gap-3 border-b pb-5 sm:grid-cols-2 lg:grid-cols-5" onSubmit={(e) => { e.preventDefault(); m.mutate(); }}>
      <label className="text-sm" htmlFor={`cat-key-${id}`}>Key<input id={`cat-key-${id}`} className={`${input} mt-1`} required pattern="[a-z][a-z0-9-]{0,49}" value={key} disabled={Boolean(initial)} onChange={(e) => setKey(e.target.value)} /></label>
      <label className="text-sm" htmlFor={`cat-name-${id}`}>Name<input id={`cat-name-${id}`} className={`${input} mt-1`} required minLength={2} maxLength={60} value={label} onChange={(e) => setLabel(e.target.value)} /></label>
      <label className="text-sm lg:col-span-2" htmlFor={`cat-line-${id}`}>Shelf introduction<input id={`cat-line-${id}`} className={`${input} mt-1`} maxLength={200} value={line} onChange={(e) => setLine(e.target.value)} /></label>
      <label className="text-sm" htmlFor={`cat-order-${id}`}>Order<input id={`cat-order-${id}`} className={`${input} mt-1`} type="number" min={0} max={1000} required value={position} onChange={(e) => setPosition(Number(e.target.value))} /></label>
      <div className="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-5">
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} />Show in navigation</label>
        <Button size="sm" type="submit" disabled={m.isPending} variant="outline" className="shadow-none">{initial ? `Save category ${initial.key}` : "Add category"}</Button>
        <Notice result={m.data} error={m.isError} />
      </div>
    </form>
  );
}
