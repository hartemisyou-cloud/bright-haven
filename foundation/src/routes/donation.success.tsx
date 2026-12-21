import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

const searchSchema = z.object({
  campaign_id: z.string().optional(),
  campaign: z.string().optional(),
});

type Copy = { title: string; thanks: string; body: string; home: string; explore: string };

const COPY: Record<string, Copy> = {
  en: { title: "Thank you", thanks: "Your donation made it through.", body: "Because of you, one more story moves forward today. Every ticket you bought is already on its way to the families who need it.", home: "Back to Bright Haven Foundation", explore: "Explore the campaigns" },
  es: { title: "Gracias", thanks: "Tu donación llegó completa.", body: "Gracias a ti, una historia más avanza hoy. Cada tíquete que compraste ya va de camino a las familias que lo necesitan.", home: "Volver a Bright Haven Foundation", explore: "Explora las campañas" },
  pt: { title: "Obrigado", thanks: "Sua doação chegou inteira.", body: "Por sua causa, uma história avança hoje. Cada tíquete que você comprou já segue para as famílias que precisam.", home: "Voltar à Bright Haven Foundation", explore: "Conheça as campanhas" },
  fr: { title: "Merci", thanks: "Votre don est arrivé intact.", body: "Grâce à vous, une histoire avance aujourd'hui. Chaque ticket que vous avez acheté est déjà en route vers les familles qui en ont besoin.", home: "Retour à Bright Haven Foundation", explore: "Découvrir les campagnes" },
  de: { title: "Danke", thanks: "Deine Spende ist angekommen.", body: "Dank dir rückt heute eine Geschichte weiter. Jedes Ticket ist schon unterwegs zu den Familien, die es brauchen.", home: "Zurück zu Bright Haven Foundation", explore: "Kampagnen entdecken" },
  it: { title: "Grazie", thanks: "La tua donazione è arrivata.", body: "Grazie a te, una storia avanza oggi. Ogni biglietto è già in cammino verso le famiglie che hanno bisogno.", home: "Torna a Bright Haven Foundation", explore: "Scopri le campagne" },
};

export const Route = createFileRoute("/donation/success")({
  validateSearch: searchSchema,
  head: () => ({
    meta: [
      { title: "Thank you — Bright Haven Foundation" },
      { name: "description", content: "Your donation was received. Thank you for moving a story forward." },
      { property: "og:title", content: "Thank you — Bright Haven Foundation" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DonationSuccess,
});

function DonationSuccess() {
  const copy = COPY.en;
  return (
    <main className="flex min-h-[80vh] items-center justify-center px-6 py-24">
      <div className="w-full max-w-2xl rounded-3xl border bg-card px-8 py-14 text-center shadow-sm sm:px-14">
        <img
          src="/logo.png"
          alt="Bright Haven Foundation"
          width={168}
          height={56}
          className="mx-auto h-14 w-auto object-contain"
        />
        <h1 className="mt-8 text-4xl font-semibold tracking-tight">{copy.title}</h1>
        <p className="mt-3 text-lg font-medium opacity-90">{copy.thanks}</p>
        <p className="mx-auto mt-4 max-w-md text-base leading-7 opacity-75">{copy.body}</p>
        <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <a
            href="/"
            className="inline-flex items-center justify-center rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground"
          >
            {copy.home}
          </a>
          <a
            href="/campaigns"
            className="inline-flex items-center justify-center rounded-full border px-6 py-2.5 text-sm font-medium"
          >
            {copy.explore}
          </a>
        </div>
      </div>
    </main>
  );
}
