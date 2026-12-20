import { createFileRoute } from "@tanstack/react-router"
import { campaignCode } from "@/lib/campaign-code"
import { cleanAttributionValue, cleanFbcValue } from "@/lib/attribution-core"
import { registerAttribution, newAlias, clientContextFrom, isRegistrableCampaign } from "@/lib/hub-attribution"

export type CentralCheckoutBody = {
  idempotencyKey: string
  lines: { sku: string; quantity: number }[]
  context: Record<string, string | number>
}

export function resolveCentralUrl(value: string | undefined): string | null {
  if (!value) return null
  let u: URL
  try { u = new URL(value) } catch { return null }
  if (u.protocol !== "https:" || u.username || u.password || u.search || u.hash) return null
  if (u.pathname !== "/" && u.pathname !== "") return null
  return u.origin + "/api/public/checkout/start"
}

const START_TIMEOUT_MS = 8000
const MAX_ATTEMPTS = 3
export type CentralStartResult = { ok: true; checkoutUrl: string } | { ok: false; status: number }

export async function startCentralCheckout(args: {
  startUrl: string; secret: string; body: CentralCheckoutBody
}): Promise<CentralStartResult> {
  const serialized = JSON.stringify(args.body)
  let lastStatus = 0
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    lastStatus = 0
    try {
      const res = await fetch(args.startUrl, {
        method: "POST",
        headers: { Authorization: `Bearer ${args.secret}`, "Content-Type": "application/json" },
        body: serialized,
        signal: AbortSignal.timeout(START_TIMEOUT_MS),
      })
      lastStatus = res.status
      const payload = (await res.json().catch(() => null)) as Record<string, unknown> | null
      if (res.status === 200) {
        const checkoutUrl = payload?.checkoutUrl
        if (typeof checkoutUrl === "string" && /^https?:\/\//.test(checkoutUrl)) return { ok: true, checkoutUrl }
        return { ok: false, status: 200 }
      }
      if (res.status === 202) {
        const raw = typeof payload?.retryAfterMs === "number" ? payload.retryAfterMs : 100
        await new Promise((r) => setTimeout(r, Math.min(5000, Math.max(100, raw))))
        continue
      }
      const transient = lastStatus === 0 || lastStatus === 408 || lastStatus === 429 || lastStatus >= 500
      if (!transient) return { ok: false, status: lastStatus }
    } catch {
      lastStatus = 0
    }
    if (attempt < MAX_ATTEMPTS) await new Promise((r) => setTimeout(r, 400 * attempt))
  }
  return { ok: false, status: lastStatus }
}

const PRESETS = [20, 30, 50, 100, 250, 500]
const ATTR_KEYS = ["utm_source","utm_medium","utm_campaign","utm_content","utm_term","utm_id","src","sck","csid","fbclid","gclid","ttclid","fbp","fbc"] as const

function randomHex(length: number): string {
  const bytes = new Uint8Array(Math.ceil(length / 2))
  crypto.getRandomValues(bytes)
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("").slice(0, length)
}

export const Route = createFileRoute("/api/create-checkout-session")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const body = (await request.json().catch(() => ({}))) as {
          campaignId?: string | number; amount?: number; attribution?: Record<string, unknown>
        }
        const { campaignId, amount, attribution } = body ?? {}
        const startUrl = resolveCentralUrl(process.env.CENTRAL_URL)
        const key = process.env.CENTRAL_CHECKOUT_KEY
        if (!startUrl || !key) return Response.json({ error: "Checkout is not configured" }, { status: 503 })
        const amt = Math.round(amount ?? 20)
        if (!PRESETS.includes(amt)) return Response.json({ error: "Invalid amount" }, { status: 400 })
        const orderId = `ord_${randomHex(32)}`
        const alias = newAlias()
        const rawCampaign = typeof attribution?.utm_campaign === "string" && attribution.utm_campaign ? attribution.utm_campaign : null
        const cleanedCampaign = rawCampaign ? cleanAttributionValue(rawCampaign) : undefined
        const utmCampaign = rawCampaign && cleanedCampaign && isRegistrableCampaign(rawCampaign, cleanedCampaign) ? cleanedCampaign : null
        const context: Record<string, string | number> = {
          amount_cents: amt * 100,
          currency: "usd",
          cancel_url: `${new URL(request.url).origin}/donation/cancelled?campaign_id=${campaignCode(String(campaignId ?? ""))}`,
        }
        const client = clientContextFrom(request.headers)
        if (client.client_ip_address) context.client_ip_address = client.client_ip_address
        if (client.client_user_agent) context.client_user_agent = client.client_user_agent
        if (client.landing_page) context.landing_page = client.landing_page
        const src = attribution ?? {}
        for (const k of ATTR_KEYS) {
          if (k === "fbc") { const fbc = cleanFbcValue(src.fbc); if (fbc) context.fbc = fbc; continue }
          if (k === "utm_campaign") { if (utmCampaign) context.utm_campaign = alias; continue }
          const v = cleanAttributionValue(src[k])
          if (v) context[k] = v
        }
        const reg = await registerAttribution({ orderId, alias, amountCents: amt * 100, utmCampaign, ...client })
        if (!reg.ok && utmCampaign !== null)
          return Response.json({ error: "Could not start checkout — please try again" }, { status: 503 })
        const result = await startCentralCheckout({
          startUrl, secret: key,
          body: { idempotencyKey: orderId, lines: [{ sku: `MRS-TICKET-${amt}`, quantity: 1 }], context },
        })
        if (result.ok) return Response.json({ url: result.checkoutUrl, orderId })
        console.error("Central checkout failed", { status: result.status })
        return Response.json({ error: "Could not start checkout" }, { status: 502 })
      },
    },
  },
})
