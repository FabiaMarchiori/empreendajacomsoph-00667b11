/**
 * Versions match the public legal documents in docs/legal.
 * Update these constants whenever a legally material document revision ships.
 * Keep changes to this file reviewed together with the published documents.
 */
export const REGISTRATION_LEGAL_VERSIONS = Object.freeze({
  terms: "1.1",
  privacy: "1.1",
  ageThreshold: 18,
} as const);

export type RegistrationChoices = {
  termsAccepted: boolean;
  adultConfirmed: boolean;
  marketingOptIn: boolean;
};

export function canCreateAccount(choices: RegistrationChoices): boolean {
  return choices.termsAccepted === true && choices.adultConfirmed === true;
}

export function legalRegistrationMetadata(choices: RegistrationChoices) {
  if (!canCreateAccount(choices)) throw new Error("LEGAL_ACCEPTANCE_REQUIRED");
  return {
    legal_terms_accepted: true,
    legal_terms_version: REGISTRATION_LEGAL_VERSIONS.terms,
    legal_privacy_version: REGISTRATION_LEGAL_VERSIONS.privacy,
    legal_adult_18_declared: true,
    legal_marketing_opt_in: choices.marketingOptIn === true,
  };
}
