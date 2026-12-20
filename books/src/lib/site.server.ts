import { publicSupabase } from "./catalog.server";
import { EMPTY_SETTINGS, type MerchantSettings, type Policy, type PolicySummary, type Site } from "./site";

type SettingsRow = {
  legal_name: string;
  trading_name: string;
  registration_number: string;
  tax_number: string;
  registered_address: string;
  support_email: string;
  privacy_email: string;
  governing_law: string;
  about: string;
  eligible_countries: string[];
  // Missing in contract snapshots taken before these columns existed.
  business_phone?: string | null;
  business_country?: string | null;
};

export const SETTINGS_COLUMNS =
  "legal_name,trading_name,registration_number,tax_number,registered_address,support_email,privacy_email,governing_law,about,eligible_countries,business_phone,business_country";

export function toSettings(row: SettingsRow | null): MerchantSettings {
  if (!row) return EMPTY_SETTINGS;
  return {
    legalName: row.legal_name,
    tradingName: row.trading_name,
    registrationNumber: row.registration_number,
    taxNumber: row.tax_number,
    registeredAddress: row.registered_address,
    supportEmail: row.support_email,
    privacyEmail: row.privacy_email,
    governingLaw: row.governing_law,
    about: row.about,
    eligibleCountries: row.eligible_countries,
    businessPhone: row.business_phone ?? "",
    businessCountry: row.business_country ?? "",
  };
}

export async function fetchSettings(): Promise<MerchantSettings> {
  const { data, error } = await publicSupabase().from("merchant_settings").select(SETTINGS_COLUMNS).maybeSingle();
  if (error) throw new Error("Could not load the site settings");
  return toSettings(data);
}

export async function fetchSite(): Promise<Site> {
  const supabase = publicSupabase();
  const [settings, policies, categories] = await Promise.all([
    supabase.from("merchant_settings").select(SETTINGS_COLUMNS).maybeSingle(),
    supabase.from("policies").select("slug,title,summary,version,updated_at").order("position"),
    supabase.from("categories").select("key,label,line,position,visible").order("position"),
  ]);
  if (settings.error || policies.error || categories.error) throw new Error("Could not load the site settings");
  const list: PolicySummary[] = policies.data.map((p) => ({
    slug: p.slug,
    title: p.title,
    summary: p.summary,
    version: p.version,
    updatedAt: p.updated_at,
  }));
  return { settings: toSettings(settings.data), policies: list, subjects: categories.data };
}

export async function fetchPolicy(slug: string): Promise<Policy | null> {
  const { data, error } = await publicSupabase()
    .from("policies")
    .select("slug,title,summary,body,version,updated_at")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error("Could not load this page");
  if (!data) return null;
  return {
    slug: data.slug,
    title: data.title,
    summary: data.summary,
    body: data.body,
    version: data.version,
    updatedAt: data.updated_at,
  };
}
