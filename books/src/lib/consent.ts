// The two confirmations shown at checkout. Neither is pre-ticked. The exact wording and
// version are stored with every order, so change the version whenever the wording changes.
export const CONSENT_VERSION = "2026-12-16.4";

export const CONSENT_IMMEDIATE =
  "I ask Bright Haven to make my digital books available immediately after payment is confirmed, before the 14-day withdrawal period has ended.";

export const CONSENT_ACKNOWLEDGEMENT =
  "I understand that, if I am a consumer in the EU or the UK, starting to download a title may cause me to lose my 14-day right of withdrawal for that title only, and only where the applicable law permits and its conditions are met. Titles I have not downloaded are not affected, and a library link alone does not end that right. My other statutory rights are not affected.";

export type ConsentRecord = {
  version: string;
  immediate: string;
  acknowledgement: string;
  acceptedAt: string;
  policyVersions: Record<string, number>;
};
