import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";
import { languageName, isSupported } from "@/i18n/languages";

const schema = z.object({
  lang: z.string().min(2).max(8),
  texts: z.array(z.string().min(1).max(4000)).min(1).max(80),
});

const SYSTEM = `You are a professional localization engine for a US non-profit crowdfunding website (Bright Haven Foundation).
Rules:
- Translate each input string into the target language, preserving tone: warm, urgent, trustworthy.
- Keep proper nouns, people's names, city names, brand names ("Bright Haven Foundation") untranslated.
- Keep numbers, currency symbols, percentages, dates and punctuation exactly as-is.
- Preserve leading/trailing spaces and capitalization style of each string.
- Never add explanations. Never merge or split strings.
- Return ONLY a JSON object: {"t": ["...", "..."]} with exactly the same number of items, in the same order.`;

export const Route = createFileRoute("/api/public/translate")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const apiKey = process.env.LOVABLE_API_KEY;
        if (!apiKey) {
          return Response.json({ ok: false, error: "not_configured" }, { status: 200 });
        }

        let body;
        try {
          body = schema.parse(await request.json());
        } catch {
          return Response.json({ ok: false, error: "invalid_payload" }, { status: 400 });
        }

        if (!isSupported(body.lang) || body.lang === "en") {
          return Response.json({ ok: true, translations: body.texts });
        }

        try {
          const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
            method: "POST",
            headers: {
              "Lovable-API-Key": apiKey,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              model: "google/gemini-2.5-flash",
              temperature: 0.1,
              messages: [
                { role: "system", content: SYSTEM },
                {
                  role: "user",
                  content: `Target language: ${languageName(body.lang)}.\nStrings:\n${JSON.stringify(body.texts)}`,
                },
              ],
            }),
          });

          if (!res.ok) {
            console.error("translate upstream", res.status, await res.text());
            return Response.json({ ok: false, translations: body.texts.map(() => null) }, { status: 200 });
          }

          const json = (await res.json()) as {
            choices?: Array<{ message?: { content?: string } }>;
          };
          const raw = json.choices?.[0]?.message?.content ?? "";
          const cleaned = raw.replace(/```json/gi, "").replace(/```/g, "").trim();
          const start = cleaned.indexOf("{");
          const end = cleaned.lastIndexOf("}");
          const parsed = JSON.parse(cleaned.slice(start, end + 1)) as { t?: unknown };
          const out = Array.isArray(parsed.t) ? parsed.t : [];

          // Return null only when the model didn't produce a usable result.
          // An unchanged value can be valid for names, brands and locations.
          const translations = body.texts.map((_original, i) => {
            const v = out[i];
            return typeof v === "string" && v.trim() ? v : null;
          });

          return Response.json(
            { ok: true, translations },
            { headers: { "cache-control": "public, max-age=86400" } },
          );
        } catch (err) {
          console.error("translate failed", err);
          return Response.json({ ok: false, translations: body.texts.map(() => null) }, { status: 200 });
        }

      },
    },
  },
});
