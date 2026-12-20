import { isSupported } from "./languages";

const SKIP_TAGS = new Set([
  "SCRIPT", "STYLE", "NOSCRIPT", "CODE", "PRE", "TEXTAREA", "SVG", "PATH", "CANVAS", "IFRAME",
]);

const ATTR_TARGETS = ["placeholder", "aria-label", "title", "alt"] as const;

const originals = new WeakMap<Node, string>();
/** Last value this engine wrote into a node — used to ignore our own mutations. */
const written = new WeakMap<Node, string>();
const attrOriginals = new WeakMap<Element, Record<string, string>>();

/** Strings that are pure numbers/symbols/currency don't need translation. */
function translatable(text: string) {
  const t = text.trim();
  if (t.length < 2) return false;
  if (!/[a-zA-Z]/.test(t)) return false;
  if (/^[\d\s$€£%.,:/+\-–—#*()]+$/.test(t)) return false;
  return true;
}

function shouldSkip(el: Element | null): boolean {
  let node: Element | null = el;
  while (node) {
    if (SKIP_TAGS.has(node.tagName?.toUpperCase?.() ?? "")) return true;
    if (node.getAttribute?.("data-no-translate") !== null && node.hasAttribute?.("data-no-translate"))
      return true;
    node = node.parentElement;
  }
  return false;
}

function collectTextNodes(root: Node): Text[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const out: Text[] = [];
  let n = walker.nextNode();
  while (n) {
    const text = n.nodeValue ?? "";
    if (translatable(text) && !shouldSkip(n.parentElement)) out.push(n as Text);
    n = walker.nextNode();
  }
  return out;
}

function collectAttrElements(root: Node): Element[] {
  const scope: Element[] = [];
  if (root instanceof Element) scope.push(root);
  const all = (root instanceof Element || root instanceof Document
    ? root.querySelectorAll("[placeholder],[aria-label],[title],[alt]")
    : []) as NodeListOf<Element>;
  all.forEach((el) => scope.push(el));
  return scope.filter(
    (el) =>
      !shouldSkip(el) &&
      ATTR_TARGETS.some((a) => translatable(el.getAttribute(a) ?? "")),
  );
}

/* ---------------- cache ---------------- */

const memory = new Map<string, Map<string, string>>();

function cacheKey(lang: string) {
  return `hu-i18n8-${lang}`;
}

function getCache(lang: string) {
  let m = memory.get(lang);
  if (m) return m;
  m = new Map();
  try {
    localStorage.removeItem(`fh-i18n-${lang}`); // drop legacy (possibly poisoned) cache
    // Old translations may reinstate unsupported claims; do not migrate them.
    const raw = localStorage.getItem(cacheKey(lang));
    if (raw)
      Object.entries(JSON.parse(raw) as Record<string, string>).forEach(([k, v]) => {
        if (typeof v === "string" && v.trim() && v.trim() !== k) m?.set(k, v);
      });
  } catch {
    /* ignore */
  }
  memory.set(lang, m);
  return m;
}


let saveTimer: ReturnType<typeof setTimeout> | undefined;
function persist(lang: string) {
  clearTimeout(saveTimer);
  saveTimer = setTimeout(() => {
    try {
      const m = memory.get(lang);
      if (!m) return;
      localStorage.setItem(cacheKey(lang), JSON.stringify(Object.fromEntries(m)));
    } catch {
      /* quota — ignore */
    }
  }, 800);
}

/* ---------------- network ---------------- */

/** How many times each string has been attempted (per language). */
const attempts = new Map<string, Map<string, number>>();
/** Per-string promise so concurrent passes share the same request. */
const inflight = new Map<string, Promise<void>>();

const BATCH_SIZE = 80;
const MAX_ATTEMPTS = 2;
const MAX_CONCURRENT = 4;
let active = 0;
const queue: Array<() => void> = [];

function attemptMap(lang: string) {
  let s = attempts.get(lang);
  if (!s) {
    s = new Map();
    attempts.set(lang, s);
  }
  return s;
}

function runQueued<T>(task: () => Promise<T>) {
  return new Promise<void>((resolve) => {
    const start = () => {
      active++;
      task()
        .catch(() => undefined)
        .finally(() => {
          active--;
          resolve();
          const next = queue.shift();
          if (next) next();
        });
    };
    if (active < MAX_CONCURRENT) start();
    else queue.push(start);
  });
}

async function fetchBatch(lang: string, texts: string[]) {
  const cache = getCache(lang);
  const res = await fetch("/api/public/translate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ lang, texts }),
  });
  if (!res.ok) return;
  const json = (await res.json()) as { translations?: Array<string | null> };
  const list = json.translations ?? [];
  let got = 0;
  texts.forEach((t, i) => {
    const v = list[i];
    // A successful translation may legitimately equal the source (names,
    // brands and locations). Failed items are returned as null by the API.
    if (typeof v === "string" && v.trim()) {
      cache.set(t, v);
      got++;
    }
  });
  if (got) persist(lang);
}

function wait(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

async function fetchBatchWithRetry(lang: string, texts: string[]) {
  let unresolved = texts;

  for (let attempt = 1; attempt <= MAX_ATTEMPTS && unresolved.length; attempt++) {
    await fetchBatch(lang, unresolved);
    const cache = getCache(lang);
    unresolved = unresolved.filter((text) => !cache.has(text));
    if (unresolved.length && attempt < MAX_ATTEMPTS) await wait(150);
  }
}

async function ensureTranslations(lang: string, unique: string[], onProgress?: () => void) {
  const cache = getCache(lang);
  const tries = attemptMap(lang);

  const waits: Promise<void>[] = [];
  const missing: string[] = [];

  for (const t of unique) {
    if (cache.has(t)) continue;
    const pending = inflight.get(`${lang}::${t}`);
    if (pending) {
      waits.push(pending);
      continue;
    }
    if ((tries.get(t) ?? 0) >= MAX_ATTEMPTS) continue;
    missing.push(t);
  }

  for (let i = 0; i < missing.length; i += BATCH_SIZE) {
    const chunk = missing.slice(i, i + BATCH_SIZE);
    const p = runQueued(() => fetchBatchWithRetry(lang, chunk));
    chunk.forEach((t) => {
      tries.set(t, MAX_ATTEMPTS);
      inflight.set(`${lang}::${t}`, p);
    });
    p.finally(() => chunk.forEach((t) => inflight.delete(`${lang}::${t}`)));
    if (onProgress) void p.then(onProgress);
    waits.push(p);
  }

  if (waits.length) await Promise.all(waits);
}



/** True when a mutation record is just this engine writing its own output. */
export function isSelfMutation(record: MutationRecord) {
  if (record.type !== "characterData") return false;
  return written.get(record.target) === record.target.nodeValue;
}

/** Pre-warms the cache with the translations the server already produced. */
export function seedTranslated(lang: string, map: Record<string, string>) {
  const cache = getCache(lang);
  Object.entries(map).forEach(([source, translation]) => {
    if (source.trim() && typeof translation === "string" && translation.trim())
      cache.set(source.trim(), translation);
  });
  persist(lang);
}

/* ---------------- apply / restore ---------------- */

export function restoreOriginals(root: Node = document.body) {
  collectTextNodesAll(root).forEach((node) => {
    const o = originals.get(node);
    if (o !== undefined) node.nodeValue = o;
  });
  document.querySelectorAll("*").forEach((el) => {
    const o = attrOriginals.get(el);
    if (!o) return;
    Object.entries(o).forEach(([attr, value]) => el.setAttribute(attr, value));
  });
}

function collectTextNodesAll(root: Node): Text[] {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const out: Text[] = [];
  let n = walker.nextNode();
  while (n) {
    out.push(n as Text);
    n = walker.nextNode();
  }
  return out;
}

/** Applies whatever is already cached to the live DOM. No network. */
export function applyCached(lang: string, root: Node = document.body): void {
  if (!isSupported(lang) || lang === "en") return;
  const cache = getCache(lang);

  collectTextNodes(root).forEach((node) => {
    if (!originals.has(node)) originals.set(node, node.nodeValue ?? "");
    const original = originals.get(node) ?? "";
    const translated = cache.get(original.trim());
    if (!translated) return;
    const leading = original.match(/^\s*/)?.[0] ?? "";
    const trailing = original.match(/\s*$/)?.[0] ?? "";
    const nextValue = `${leading}${translated}${trailing}`;
    if (node.nodeValue !== nextValue) {
      node.nodeValue = nextValue;
      written.set(node, nextValue);
    }
  });

  collectAttrElements(root).forEach((el) => {
    let store = attrOriginals.get(el);
    if (!store) {
      store = {};
      ATTR_TARGETS.forEach((attr) => {
        const value = el.getAttribute(attr);
        if (value && translatable(value) && store) store[attr] = value;
      });
      attrOriginals.set(el, store);
    }
    Object.entries(store).forEach(([attr, value]) => {
      const translated = cache.get(value.trim());
      if (translated && el.getAttribute(attr) !== translated) el.setAttribute(attr, translated);
    });
  });
}

export async function translateTree(lang: string, root: Node = document.body): Promise<number> {
  if (!isSupported(lang) || lang === "en") return 0;

  const nodes = collectTextNodes(root);
  const elements = collectAttrElements(root);
  if (!nodes.length && !elements.length) return 0;


  const pending = new Set<string>();

  nodes.forEach((node) => {
    if (!originals.has(node)) originals.set(node, node.nodeValue ?? "");
    pending.add((originals.get(node) ?? "").trim());
  });

  elements.forEach((el) => {
    let store = attrOriginals.get(el);
    if (!store) {
      store = {};
      ATTR_TARGETS.forEach((a) => {
        const v = el.getAttribute(a);
        if (v && translatable(v) && store) store[a] = v;
      });
      attrOriginals.set(el, store);
    }
    Object.values(store).forEach((v) => pending.add(v.trim()));
  });

  const unique = [...pending].filter(Boolean);
  const applyCachedTranslations = () => applyCached(lang, root);

  await ensureTranslations(lang, unique, applyCachedTranslations);
  applyCachedTranslations();

  // How many distinct strings are still untranslated (caller may re-run).
  const cache = getCache(lang);
  return unique.filter((t) => !cache.has(t)).length;
}

