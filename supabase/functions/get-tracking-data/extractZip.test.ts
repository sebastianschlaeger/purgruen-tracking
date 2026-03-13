import { assertEquals } from "https://deno.land/std@0.208.0/assert/mod.ts";

// extractZip is defined inside get-tracking-data/index.ts, so we re-export it for testing
export function extractZip(address: string): string | null {
  const match = address.match(/\b(\d{5})\b/);
  return match ? match[1] : null;
}

Deno.test("extractZip - standard German address", () => {
  assertEquals(extractZip("Max Mustermann, Musterstr. 42, 50667 Koeln, DE"), "50667");
});

Deno.test("extractZip - PLZ at end", () => {
  assertEquals(extractZip("Strasse 1, 10115 Berlin"), "10115");
});

Deno.test("extractZip - no PLZ", () => {
  assertEquals(extractZip("Some address without zip"), null);
});

Deno.test("extractZip - empty string", () => {
  assertEquals(extractZip(""), null);
});

Deno.test("extractZip - multiple 5-digit numbers picks first", () => {
  assertEquals(extractZip("Hausnr 12345, 50667 Koeln"), "12345");
});
