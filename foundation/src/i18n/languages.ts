export type Lang = {
  code: string;
  label: string;
  english: string;
  flag: string;
};

export const LANGUAGES: Lang[] = [
  { code: "en", label: "English", english: "English", flag: "🇺🇸" },
  { code: "es", label: "Español", english: "Spanish", flag: "🇪🇸" },
  { code: "pt", label: "Português", english: "Portuguese (Brazil)", flag: "🇧🇷" },
  { code: "fr", label: "Français", english: "French", flag: "🇫🇷" },
  { code: "de", label: "Deutsch", english: "German", flag: "🇩🇪" },
  { code: "it", label: "Italiano", english: "Italian", flag: "🇮🇹" },
  { code: "nl", label: "Nederlands", english: "Dutch", flag: "🇳🇱" },
  { code: "pl", label: "Polski", english: "Polish", flag: "🇵🇱" },
  { code: "tr", label: "Türkçe", english: "Turkish", flag: "🇹🇷" },
  { code: "ar", label: "العربية", english: "Arabic", flag: "🇸🇦" },
  { code: "hi", label: "हिन्दी", english: "Hindi", flag: "🇮🇳" },
  { code: "id", label: "Bahasa Indonesia", english: "Indonesian", flag: "🇮🇩" },
  { code: "ja", label: "日本語", english: "Japanese", flag: "🇯🇵" },
  { code: "ko", label: "한국어", english: "Korean", flag: "🇰🇷" },
  { code: "zh", label: "中文", english: "Simplified Chinese", flag: "🇨🇳" },
  { code: "ru", label: "Русский", english: "Russian", flag: "🇷🇺" },
  { code: "uk", label: "Українська", english: "Ukrainian", flag: "🇺🇦" },
  { code: "sv", label: "Svenska", english: "Swedish", flag: "🇸🇪" },
];

export const RTL_LANGS = new Set(["ar", "he", "fa", "ur"]);

export function isSupported(code?: string | null): code is string {
  if (!code) return false;
  return LANGUAGES.some((l) => l.code === code);
}

export function languageName(code: string) {
  return LANGUAGES.find((l) => l.code === code)?.english ?? "English";
}

/** ISO-3166 country -> language code used by the site. */
export const COUNTRY_TO_LANG: Record<string, string> = {
  US: "en", GB: "en", CA: "en", AU: "en", NZ: "en", IE: "en", ZA: "en", NG: "en",
  KE: "en", UG: "en", GH: "en", PH: "en", SG: "en", IN: "hi",
  ES: "es", MX: "es", AR: "es", CO: "es", CL: "es", PE: "es", VE: "es", EC: "es",
  GT: "es", CU: "es", BO: "es", DO: "es", HN: "es", PY: "es", SV: "es", NI: "es",
  CR: "es", PA: "es", UY: "es", PR: "es",
  BR: "pt", PT: "pt", AO: "pt", MZ: "pt",
  FR: "fr", BE: "fr", CH: "de", LU: "fr", SN: "fr", CI: "fr", CM: "fr", MA: "fr", TN: "fr", DZ: "fr",
  DE: "de", AT: "de",
  IT: "it",
  NL: "nl",
  PL: "pl",
  TR: "tr",
  SA: "ar", AE: "ar", EG: "ar", QA: "ar", KW: "ar", JO: "ar", LB: "ar", IQ: "ar", OM: "ar", BH: "ar", LY: "ar",
  ID: "id",
  JP: "ja",
  KR: "ko",
  CN: "zh", TW: "zh", HK: "zh",
  RU: "ru", BY: "ru", KZ: "ru",
  UA: "uk",
  SE: "sv",
};
