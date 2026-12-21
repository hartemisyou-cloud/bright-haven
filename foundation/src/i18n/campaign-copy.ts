// Static per-campaign UI copy. Some campaigns are published in a fixed
// language (e.g. Spanish-language fundraisers) — this keeps the whole
// campaign page, donation sheet and checkout CTA in that language.

import { refundPolicy } from "@/config/refund-policy";

export type CampaignLang = "en" | "es";

const en = {
  campaigns: "Campaigns",
  verifiedCampaign: "Campaign",
  urgent: "Urgent",
  fullyFunded: "Fully funded",
  created: "Created",
  daysLeft: "days left",
  funded: "funded",
  donors: "donors",
  of: "of",
  donateNow: "Donate now — save a life",
  donateAmount: (a: number) => `Donate $${a} — save a life`,
  donate: "Donate",
  donateShort: (a: number) => `Donate $${a}`,
  secureLine: "Secure checkout · SSL encrypted",
  secureDetails: "Verified by a real person on our team.",
  organizedBy: "Organized by",
  memberSince: "Member since",
  beneficiary: "Beneficiary",
  storyTitle: "Their story — in their own words",
  showLess: "Show less",
  readMore: "Read more",
  updates: "Updates",
  peopleSteppingUp: "People already stepping up",
  topDonation: "Top donation",
  mostRecent: "Most recent",
  mostDonated: "Most donated",
  anonymous: "Anonymous",
  seeAll: (n: string) => `See all ${n} donations`,
  reportCampaign: "Report this campaign",
  giveNow: "Give now — every second counts",
  raisedGoal: (g: string) => `raised · goal $${g}`,
  peopleAlreadyGave: "people already gave",
  onlyDaysLeft: (n: number) => `Only ${n} days left`,
  ended: "Ended",
  goalReached: "Goal reached — keep the miracle going",
  shareCta: "Share — one share can save them",
  copyLink: "Copy link",
  copied: "Copied!",
  verifiedByPerson: "",
  thankYou: "You just changed a life. Thank you.",
  relatedTitle: "More people who need you today",
  relatedSameCat: (cat: string) => `Other ${cat} emergencies happening right now.`,
  relatedOther: "Other urgent stories that could use your help.",
  ctaTitle: "Someone you love needs help? Don't wait.",
  ctaBody:
    "Contact us about sharing a campaign.",
  ctaBtn: "Start now — get help fast",
  trustVerified: "Read campaign stories",
  trustProtected: "Secure checkout",
  trustTransparent: "Contact us with questions",
  forWord: "for",
  byWord: "by",
  reportTitle: "Report this campaign",
  reportThanks:
    "This form has not sent a report. Please contact us with the campaign link and your concern.",
  close: "Close",
  reason: "Reason",
  selectReason: "Select a reason",
  reasonFraud: "Suspected fraud",
  reasonMisleading: "Misleading information",
  reasonInappropriate: "Inappropriate content",
  reasonDuplicate: "Duplicate campaign",
  reasonOther: "Other",
  reportDetails: "Additional details (optional)",
  submitReport: "Submit report",
  // Donation sheet
  yourDonation: "Your donation",
  chooseAmount: "Choose an amount to give.",
  yourDetails: "Your details",
  yourName: "Your name",
  namePlaceholder: "Jane Doe",
  donateAnon: "Donate anonymously",
  publicDisplay: "Public display:",
  yourNamePlaceholderShort: "Your name",
  email: "Email",
  messageLabel: "Message (optional)",
  messagePlaceholder: "Leave a word of support (optional)",
  toWord: "to",
  redirecting: "Redirecting to secure checkout…",
  continueCheckout: "Donate",
  everyDollar: "A contribution toward the needs described in this campaign.",
  checkoutNote: "You'll complete payment on a secure checkout page.",
  sslNote: "Secure checkout · SSL encrypted",
  errAmount: "Selected amount is not available. Please choose a preset amount.",
  scrollToDonate: "Scroll to donation panel",
  // Urgency / value nudges
  urgentBanner: "This is not a someday problem. Without help this week, this gets worse — fast.",
  impactLabel: "What your gift does right now",
  impact: (a: number): string =>
    a >= 500
      ? "Covers a critical procedure — this single gift can be the difference between living and losing everything."
      : a >= 250
        ? "Funds a full week of treatment and medication. Nobody gets sent home to suffer."
        : a >= 100
          ? "Pays for a full day of care, transport and medicine. One day they could not afford alone."
          : a >= 50
            ? "Covers medication and a hospital trip. This is the amount that keeps them going."
            : "Helps with essentials — but the goal is still far away, and time is not on their side.",
  nudgeTitle: "Choose an amount that works for you.",
  nudgeBody: "Small gifts help. Bigger gifts save. If you can, make it count today.",
  bumpTo: (a: number) => `Make it $${a} — do more`,
  topGiverTitle: "Your selected contribution.",
  topGiverBody: "This is the level of help that keeps treatment going instead of stopping.",
  finalPush: "If everyone waits for someone else to give, nobody gives. Please don't wait.",
  guaranteeTitle: "Protected by Bright Haven Foundation",
  guaranteeBody: refundPolicy.notice,
};


export type CampaignCopy = typeof en;

const es: CampaignCopy = {
  campaigns: "Campañas",
  verifiedCampaign: "Campaña",
  urgent: "Urgente",
  fullyFunded: "Meta alcanzada",
  created: "Creada el",
  daysLeft: "días restantes",
  funded: "recaudado",
  donors: "donadores",
  of: "de",
  donateNow: "Donar ahora — salva una vida",
  donateAmount: (a: number) => `Donar $${a} — salva una vida`,
  donate: "Donar",
  donateShort: (a: number) => `Donar $${a}`,
  secureLine: en.secureLine,
  secureDetails: en.secureDetails,
  organizedBy: "Organizado por",
  memberSince: "Miembro desde",
  beneficiary: "Beneficiario",
  storyTitle: "Su historia — en sus propias palabras",
  showLess: "Ver menos",
  readMore: "Leer más",
  updates: "Actualizaciones",
  peopleSteppingUp: "Personas que ya están ayudando",
  topDonation: "Donación mayor",
  mostRecent: "Más reciente",
  mostDonated: "Más donada",
  anonymous: "Anónimo",
  seeAll: (n: string) => `Ver todas las ${n} donaciones`,
  reportCampaign: "Reportar esta campaña",
  giveNow: "Dona ahora — cada segundo cuenta",
  raisedGoal: (g: string) => `recaudado · meta $${g}`,
  peopleAlreadyGave: "personas ya donaron",
  onlyDaysLeft: (n: number) => `Solo ${n} días restantes`,
  ended: "Finalizada",
  goalReached: "Meta alcanzada — sigamos haciendo el milagro",
  shareCta: "Compartir — un solo compartir puede salvarla",
  copyLink: "Copiar enlace",
  copied: "¡Copiado!",
  verifiedByPerson: "",
  thankYou: "Acabas de cambiar una vida. Gracias.",
  relatedTitle: "Más personas que te necesitan hoy",
  relatedSameCat: (cat: string) => `Otras emergencias de ${cat} ocurriendo ahora mismo.`,
  relatedOther: "Otras historias urgentes que necesitan tu ayuda.",
  ctaTitle: "¿Alguien que amas necesita ayuda? No esperes.",
  ctaBody:
    "Contáctanos para compartir una campaña.",
  ctaBtn: "Comenzar ahora — recibe ayuda rápido",
  trustVerified: "Lee las historias de las campañas",
  trustProtected: "Pago seguro",
  trustTransparent: "Contáctanos si tienes preguntas",
  forWord: "para",
  byWord: "por",
  reportTitle: "Reportar esta campaña",
  reportThanks:
    "Este formulario no ha enviado un reporte. Contáctanos con el enlace y tu consulta.",
  close: "Cerrar",
  reason: "Motivo",
  selectReason: "Selecciona un motivo",
  reasonFraud: "Sospecha de fraude",
  reasonMisleading: "Información engañosa",
  reasonInappropriate: "Contenido inapropiado",
  reasonDuplicate: "Campaña duplicada",
  reasonOther: "Otro",
  reportDetails: "Detalles adicionales (opcional)",
  submitReport: "Enviar reporte",
  yourDonation: "Tu donación",
  chooseAmount: "Elige el monto que deseas donar.",
  yourDetails: "Tus datos",
  yourName: "Tu nombre",
  namePlaceholder: "María Pérez",
  donateAnon: "Donar de forma anónima",
  publicDisplay: "Se mostrará como:",
  yourNamePlaceholderShort: "Tu nombre",
  email: "Correo electrónico",
  messageLabel: "Mensaje (opcional)",
  messagePlaceholder: "Deja unas palabras de apoyo (opcional)",
  toWord: "para",
  redirecting: "Redirigiendo al pago seguro…",
  continueCheckout: "Donar",
  everyDollar: "Una contribución para las necesidades descritas en esta campaña.",
  checkoutNote: "Completarás el pago en una página de pago segura.",
  sslNote: "Pago seguro · Cifrado SSL",
  errAmount: "El monto seleccionado no está disponible. Elige uno de los montos sugeridos.",
  scrollToDonate: "Ir al panel de donación",
  urgentBanner: "Esto no puede esperar. Sin ayuda esta semana, todo empeora — rápido.",
  impactLabel: "Lo que tu donación logra ahora mismo",
  impact: (a: number): string =>
    a >= 500
      ? "Cubre un procedimiento crítico — esta sola donación puede ser la diferencia entre vivir o perderlo todo."
      : a >= 250
        ? "Financia una semana completa de tratamiento y medicamentos. Nadie vuelve a casa a sufrir."
        : a >= 100
          ? "Paga un día completo de atención, transporte y medicina. Un día que no podían costear solos."
          : a >= 50
            ? "Cubre medicamentos y un viaje al hospital. Este es el monto que los mantiene en pie."
            : "Ayuda con lo esencial — pero la meta sigue lejos y el tiempo se agota.",
  nudgeTitle: "Elige un monto adecuado para ti.",
  nudgeBody: "Lo pequeño ayuda. Lo mayor salva. Si puedes, que hoy valga la pena.",
  bumpTo: (a: number) => `Donar $${a} — haz más`,
  topGiverTitle: "Tu contribución seleccionada.",
  topGiverBody: "Este es el nivel de ayuda que mantiene el tratamiento en marcha en lugar de detenerlo.",
  finalPush: "Si todos esperan que otro done, nadie dona. Por favor, no esperes.",
  guaranteeTitle: "Protegido por Bright Haven Foundation",
  guaranteeBody: en.guaranteeBody,
} as CampaignCopy;


export function campaignHasSourceOnlyCopy(campaignId?: string): boolean {
  if (campaignId === "support-wyatts-battle-against-terminal-cancer") return true;
  if (campaignId === "help-me-threw-my-stage-4-cancer-n-my-child-ill-leave-behind" || campaignId === "NathansBrainTumor" || campaignId === "d8j8nn-urgent-support-for-my-second-heart-surgery") return true;
  if (campaignId === "get-necessities-for-less-privileged-girls") return true;
  return campaignId === "help-grayson-reach-his-surgery-goal" || campaignId === "help-deontae-avoid-being-homeless" || campaignId === "help-baby-gio-fight-stage-4-neuroblastoma-cancer" || campaignId === "help-keep-victoria-safely-housed" || campaignId === "help-louis-get-treatment-and-keep-a-home" || campaignId === "4tjb7-ayudemos-a-adrian" || campaignId === "secure-a-safe-home-for-kids-hope-uganda" || campaignId === "save-the-wookie-grace-connolly-relief-fund";
}

const louis: CampaignCopy = {
  ...en,
  donateNow: "Donate to Help Louis",
  donateAmount: (a: number) => `Donate $${a} to Help Louis`,
  donate: "Donate to Help Louis",
  donateShort: (a: number) => `Donate $${a} to Help Louis`,
  storyTitle: "Louis's story",
  giveNow: "Support Louis",
  shareCta: "Share Louis's campaign",
  secureLine: en.secureLine,
  verifiedByPerson: "",
  everyDollar: "Support the treatment and rent needs described in Louis's public appeal.",
  impactLabel: "Your contribution",
  impact: () => "Contributions support the treatment and rent needs described in Louis's public appeal.",
  messagePlaceholder: "Leave a word of support (optional)",
  sslNote: "SSL encrypted",
  guaranteeTitle: en.guaranteeTitle,
  guaranteeBody: en.guaranteeBody,
  relatedSameCat: (cat: string) => `Other ${cat} campaigns.`,
  relatedOther: "Other campaigns seeking support.",
  ctaTitle: "Someone you love needs help?",
  ctaBody: "Create a campaign to share their story and ask for support.",
  ctaBtn: "Start a campaign",
  trustVerified: "Public source appeal",
  trustProtected: "Secure checkout",
  trustTransparent: "Contact us with questions",
};

export function campaignCopy(lang?: CampaignLang, campaignId?: string): CampaignCopy {
  if (campaignId === "support-wyatts-battle-against-terminal-cancer") return wyatt;
  if (campaignId === "help-me-threw-my-stage-4-cancer-n-my-child-ill-leave-behind") return cancerNovember9;
  if (campaignId === "NathansBrainTumor") return nathanNovember9;
  if (campaignId === "d8j8nn-urgent-support-for-my-second-heart-surgery") return heartNovember9;

  if (campaignId === "get-necessities-for-less-privileged-girls") return girls;
  if (campaignId === "help-grayson-reach-his-surgery-goal") return grayson;
  if (campaignId === "help-deontae-avoid-being-homeless") return deontae;
  if (campaignId === "help-baby-gio-fight-stage-4-neuroblastoma-cancer") return gio;
  if (campaignId === "help-keep-victoria-safely-housed") return victoria;
  if (campaignId === "save-the-wookie-grace-connolly-relief-fund") return grace;
  if (campaignId === "secure-a-safe-home-for-kids-hope-uganda") return kidsHope;
  if (campaignId === "4tjb7-ayudemos-a-adrian") return adrian;
  if (campaignId === "help-louis-get-treatment-and-keep-a-home") return louis;
  return lang === "es" ? es : en;
}

const adrian: CampaignCopy = {
  ...es,
  donateNow: "Donar para ayudar a Adrian",
  donateAmount: (a: number) => `Donar $${a} para ayudar a Adrian`,
  giveNow: "Ayuda a Adrian",
  shareCta: "Compartir la campaña de Adrian",
  verifiedByPerson: "",
  everyDollar: "Tu contribución apoya el medicamento y los controles médicos descritos en la campaña de Adrian.",
  impactLabel: "Tu contribución",
  impact: () => "Las contribuciones apoyan el medicamento Exjade y los controles médicos descritos en la campaña de Adrian.",
  sslNote: "Cifrado SSL",
  relatedSameCat: (cat: string) => `Otras campañas de ${cat}.`,
  relatedOther: "Otras campañas que necesitan apoyo.",
  trustVerified: "Campaña de una fuente pública",
};

const kidsHope: CampaignCopy = {
  ...en,
  verifiedByPerson: "",
  everyDollar: "Support the land purchase and safe-home needs described in Kids Hope Uganda's appeal.",
  impactLabel: "Your contribution",
  impact: () => "Contributions support the land purchase and safe-home needs described in Kids Hope Uganda's appeal.",
  sslNote: "SSL encrypted",
  trustVerified: "Public source appeal",
};

const grace: CampaignCopy = {
  ...en,
  verifiedByPerson: "",
  everyDollar: "Support Grace's rent, health insurance, groceries, medical bills and living expenses during cancer treatment.",
  impactLabel: "Your contribution",
  impact: () => "Contributions support the treatment and living expenses described in Grace's appeal.",
  sslNote: "SSL encrypted",
  trustVerified: "Public source appeal",
};

const victoria: CampaignCopy = {
  ...louis,
  donateNow: "Donate to Help Victoria",
  donateAmount: (a: number) => `Donate $${a} to Help Victoria`,
  donate: "Donate to Help Victoria",
  donateShort: (a: number) => `Donate $${a} to Help Victoria`,
  storyTitle: "Victoria's story",
  giveNow: "Support Victoria",
  shareCta: "Share Victoria's campaign",
  everyDollar: "Support the rent and safe-housing needs described in Victoria's appeal.",
  impact: () => "Contributions support the rent and safe-housing needs described in Victoria's appeal.",
};

const grayson: CampaignCopy = {
  ...louis,
  donateNow: "Donate to Help Grayson",
  donateAmount: (a: number) => `Donate $${a} to Help Grayson`,
  donate: "Donate to Help Grayson",
  donateShort: (a: number) => `Donate $${a} to Help Grayson`,
  storyTitle: "Grayson's story",
  giveNow: "Support Grayson",
  shareCta: "Share Grayson's campaign",
  everyDollar: "Support the surgery funds described in Grayson's appeal.",
  impact: () => "Contributions support Grayson's brain tumor surgery fund.",
};

const deontae: CampaignCopy = {
  ...louis,
  donateNow: "Donate to Help Deontae",
  donateAmount: (a: number) => `Donate $${a} to Help Deontae`,
  donate: "Donate to Help Deontae",
  donateShort: (a: number) => `Donate $${a} to Help Deontae`,
  storyTitle: "Deontae's story",
  giveNow: "Support Deontae",
  shareCta: "Share Deontae's campaign",
  everyDollar: "Support the housing, moving and living expenses described in Deontae's appeal.",
  impact: () => "Contributions support housing and essential expenses for Deontae and his family.",
};

const gio: CampaignCopy = {
  ...louis,
  donateNow: "Donate to Help Gio",
  donateAmount: (a: number) => `Donate $${a} to Help Gio`,
  donate: "Donate to Help Gio",
  donateShort: (a: number) => `Donate $${a} to Help Gio`,
  storyTitle: "Gio's story",
  giveNow: "Support Gio",
  shareCta: "Share Gio's campaign",
  everyDollar: "Support the transportation, living and treatment-related expenses described in Gio's appeal.",
  impact: () => "Contributions support Gio's family during his cancer treatment.",
};

const girls: CampaignCopy = {
  ...en,
  donateNow: "Donate to Support the Girls",
  donateAmount: (a: number) => `Donate $${a} to Support the Girls`,
  donate: "Donate to Support the Girls",
  donateShort: (a: number) => `Donate $${a}`,
  storyTitle: "Their story",
  giveNow: "Support the girls",
  shareCta: "Share this campaign",
  verifiedByPerson: "",
  everyDollar: "Support the basic necessities described in this appeal for girls in Uganda.",
  impactLabel: "Your contribution",
  impact: () => "Contributions support basic necessities for less privileged girls in Uganda.",
  sslNote: "SSL encrypted",
  trustVerified: "Public source appeal",
};

const ES_CATEGORIES: Record<string, string> = {
  Health: "Salud",
  "Children & Family": "Niños y Familia",
  "Animals & Pets": "Animales y Mascotas",
  "Disaster Relief": "Ayuda en Desastres",
  Education: "Educación",
  Community: "Comunidad",
  Environment: "Medio Ambiente",
  Emergency: "Emergencia",
  Housing: "Vivienda",
};

export function categoryLabel(category: string, lang?: CampaignLang) {
  return lang === "es" ? ES_CATEGORIES[category] ?? category : category;
}

const cancerNovember9: CampaignCopy = {
  ...louis,
  donateNow: "Donate to Help Bernadette",
  donateAmount: (a: number) => `Donate $${a} to Help Bernadette`,
  donate: "Donate to Help Bernadette",
  donateShort: (a: number) => `Donate $${a} to Help Bernadette`,
  storyTitle: "Bernadette's story",
  giveNow: "Support Bernadette",
  shareCta: "Share Bernadette's campaign",
  everyDollar: "Contributions support Bernadette and her children's needs described in her cancer appeal.",
  impact: () => "Contributions support Bernadette and her children's needs described in her cancer appeal.",
};

const nathanNovember9: CampaignCopy = {
  ...louis,
  donateNow: "Donate to Help Nathan",
  donateAmount: (a: number) => `Donate $${a} to Help Nathan`,
  donate: "Donate to Help Nathan",
  donateShort: (a: number) => `Donate $${a} to Help Nathan`,
  storyTitle: "Nathan's story",
  giveNow: "Support Nathan",
  shareCta: "Share Nathan's campaign",
  everyDollar: "Contributions support the treatment and living expenses described in Nathan's appeal.",
  impact: () => "Contributions support the treatment and living expenses described in Nathan's appeal.",
};

const heartNovember9: CampaignCopy = {
  ...louis,
  donateNow: "Donate to Help Georgina",
  donateAmount: (a: number) => `Donate $${a} to Help Georgina`,
  donate: "Donate to Help Georgina",
  donateShort: (a: number) => `Donate $${a} to Help Georgina`,
  storyTitle: "Georgina's story",
  giveNow: "Support Georgina",
  shareCta: "Share Georgina's campaign",
  everyDollar: "Contributions support the second heart surgery described in Georgina's appeal.",
  impact: () => "Contributions support the second heart surgery described in Georgina's appeal.",
};

const wyatt: CampaignCopy = {
  ...louis,
  donateNow: "Donate to Help Wyatt",
  donateAmount: (a: number) => `Donate $${a} to Help Wyatt`,
  donate: "Donate to Help Wyatt",
  donateShort: (a: number) => `Donate $${a} to Help Wyatt`,
  storyTitle: "Wyatt's story",
  giveNow: "Support Wyatt",
  shareCta: "Share Wyatt's campaign",
  everyDollar: "Support the medical and transportation expenses described in Wyatt's appeal.",
  impact: () => "Contributions support the medical and transportation expenses described in Wyatt's appeal.",
};
