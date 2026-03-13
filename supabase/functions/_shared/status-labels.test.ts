import { assertEquals } from "https://deno.land/std@0.208.0/assert/mod.ts";
import { mapStatusToTrigger } from "./status-labels.ts";

Deno.test("mapStatusToTrigger - in_transit returns shipped", () => {
  assertEquals(mapStatusToTrigger("in_transit"), "shipped");
});

Deno.test("mapStatusToTrigger - out_for_delivery returns out_for_delivery", () => {
  assertEquals(mapStatusToTrigger("out_for_delivery"), "out_for_delivery");
});

Deno.test("mapStatusToTrigger - delivered returns delivered", () => {
  assertEquals(mapStatusToTrigger("delivered"), "delivered");
});

Deno.test("mapStatusToTrigger - failed_attempt returns problem", () => {
  assertEquals(mapStatusToTrigger("failed_attempt"), "problem");
});

Deno.test("mapStatusToTrigger - lost returns problem", () => {
  assertEquals(mapStatusToTrigger("lost"), "problem");
});

Deno.test("mapStatusToTrigger - unknown status returns null", () => {
  assertEquals(mapStatusToTrigger("pre_transit"), null);
});
