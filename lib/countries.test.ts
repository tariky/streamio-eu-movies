import { test, expect } from "bun:test";
import { EU_COUNTRIES, getCountriesParam } from "./countries";

test("EU_COUNTRIES contains top 5 European countries", () => {
  expect(EU_COUNTRIES).toContain("FR");
  expect(EU_COUNTRIES).toContain("DE");
  expect(EU_COUNTRIES).toContain("IT");
  expect(EU_COUNTRIES).toContain("ES");
  expect(EU_COUNTRIES).toContain("GB");
  expect(EU_COUNTRIES.length).toBe(5);
});

test("getCountriesParam returns pipe-separated string", () => {
  expect(getCountriesParam()).toBe("FR|DE|IT|ES|GB");
});
