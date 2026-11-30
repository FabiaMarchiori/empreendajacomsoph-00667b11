import { describe, expect, it } from "vitest";
import { canCreateAccount, legalRegistrationMetadata, REGISTRATION_LEGAL_VERSIONS } from "./registrationPolicy";

describe("cadastro jurídico", () => {
  it("não permite cadastro sem maioridade e concordância com os termos", () => {
    expect(canCreateAccount({termsAccepted:false,adultConfirmed:true,marketingOptIn:true})).toBe(false);
    expect(canCreateAccount({termsAccepted:true,adultConfirmed:false,marketingOptIn:false})).toBe(false);
    expect(() => legalRegistrationMetadata({termsAccepted:false,adultConfirmed:true,marketingOptIn:false})).toThrow("LEGAL_ACCEPTANCE_REQUIRED");
  });
  it("não transforma marketing opcional em pré-requisito", () => {
    expect(canCreateAccount({termsAccepted:true,adultConfirmed:true,marketingOptIn:false})).toBe(true);
    expect(legalRegistrationMetadata({termsAccepted:true,adultConfirmed:true,marketingOptIn:false}))
      .toEqual({
        legal_terms_accepted:true,
        legal_terms_version:REGISTRATION_LEGAL_VERSIONS.terms,
        legal_privacy_version:REGISTRATION_LEGAL_VERSIONS.privacy,
        legal_adult_18_declared:true,
        legal_marketing_opt_in:false,
      });
  });
  it("grava marketing verdadeiro apenas quando marcado explicitamente", () => {
    expect(legalRegistrationMetadata({termsAccepted:true,adultConfirmed:true,marketingOptIn:true}).legal_marketing_opt_in).toBe(true);
  });
});
