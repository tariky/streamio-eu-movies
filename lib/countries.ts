export const EU_COUNTRIES = ["FR", "DE", "IT", "ES", "GB"] as const;

export type EUCountry = (typeof EU_COUNTRIES)[number];

export function getCountriesParam(): string {
  return EU_COUNTRIES.join("|");
}
