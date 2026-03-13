import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { isServiceRole, corsHeaders } from "../_shared/auth.ts";
import { mapStatusToTrigger } from "../_shared/status-labels.ts";

const BATCH_LIMIT = 50;
const MAX_RETRY_ATTEMPTS = 3;

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (!isServiceRole(req)) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  // Get Shopify shipments from last 30 days with email
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString();

  const { data: shipments, error: shipErr } = await supabase
    .from("shipments")
    .select("id, status, order_number, customer_email")
    .eq("sales_channel", "shopify")
    .not("customer_email", "is", null)
    .gte("shipped_date", thirtyDaysAgo)
    .limit(500);

  if (shipErr || !shipments || shipments.length === 0) {
    return new Response(
      JSON.stringify({ processed: 0, message: shipErr?.message || "No shipments found" }),
      { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  // Get all existing notifications for these shipments
  const shipmentIds = shipments.map((s: any) => s.id);
  const { data: existingNotifications } = await supabase
    .from("tracking_notifications")
    .select("shipment_id, trigger, status, attempt_count")
    .in("shipment_id", shipmentIds);

  // Build lookup: shipmentId -> { trigger -> { status, attempts } }
  const notifMap = new Map<string, Map<string, { status: string; attempts: number }>>();
  for (const n of existingNotifications || []) {
    if (!notifMap.has(n.shipment_id)) notifMap.set(n.shipment_id, new Map());
    const existing = notifMap.get(n.shipment_id)!.get(n.trigger);
    // Keep the 'sent' entry if it exists, otherwise keep highest attempt
    if (!existing || n.status === "sent" || n.attempt_count > (existing.attempts || 0)) {
      notifMap.get(n.shipment_id)!.set(n.trigger, {
        status: n.status,
        attempts: n.attempt_count,
      });
    }
  }

  // Determine which notifications to send
  const toSend: { shipmentId: string; trigger: string }[] = [];

  for (const shipment of shipments) {
    const trigger = mapStatusToTrigger(shipment.status);
    if (!trigger) continue;

    const existing = notifMap.get(shipment.id)?.get(trigger);

    if (!existing) {
      // Never sent — send now
      toSend.push({ shipmentId: shipment.id, trigger });
    } else if (existing.status === "failed" && existing.attempts < MAX_RETRY_ATTEMPTS) {
      // Failed but retryable
      toSend.push({ shipmentId: shipment.id, trigger });
    }
    // else: already sent or max retries exceeded — skip

    if (toSend.length >= BATCH_LIMIT) break;
  }

  // Send notifications
  let sent = 0;
  let failed = 0;
  const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
  const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

  for (const { shipmentId, trigger } of toSend) {
    try {
      const res = await fetch(`${supabaseUrl}/functions/v1/send-tracking-email`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${serviceRoleKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ shipmentId, trigger }),
      });
      if (res.ok) {
        sent++;
      } else {
        failed++;
        console.error(`send-tracking-email failed for ${shipmentId}:`, await res.text());
      }
    } catch (e) {
      failed++;
      console.error(`send-tracking-email error for ${shipmentId}:`, e);
    }
  }

  return new Response(
    JSON.stringify({
      processed: toSend.length,
      sent,
      failed,
      totalShopifyShipments: shipments.length,
    }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
});
