import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { Resend } from "https://esm.sh/resend@2.0.0";
import { isServiceRole, corsHeaders } from "../_shared/auth.ts";
import { billbeeGet } from "../_shared/billbee-client.ts";
import { renderTrackingEmail } from "../_shared/email-renderer.ts";
import { getStatusLabel } from "../_shared/status-labels.ts";

const FROM_EMAIL = "Purgruen <info@updates.purgruen.de>";

interface SendRequest {
  shipmentId: string;
  trigger: string; // shipped | out_for_delivery | delivered | problem
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  // Auth check — only service role
  if (!isServiceRole(req)) {
    return new Response(JSON.stringify({ error: "Unauthorized" }), {
      status: 401,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  const { shipmentId, trigger }: SendRequest = await req.json();

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  // Load shipment
  const { data: shipment, error: shipErr } = await supabase
    .from("shipments")
    .select("*")
    .eq("id", shipmentId)
    .single();

  if (shipErr || !shipment) {
    return new Response(JSON.stringify({ error: "Shipment not found" }), {
      status: 404,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  // Load order items from Billbee
  let items: { title: string; quantity: number }[] = [];
  if (shipment.billbee_order_id) {
    try {
      const orderData = await billbeeGet<any>(`/orders/${shipment.billbee_order_id}`);
      if (orderData?.Data?.OrderItems) {
        items = orderData.Data.OrderItems
          .filter((item: any) => item.Product?.Title)
          .map((item: any) => ({
            title: item.Product.Title,
            quantity: item.Quantity || 1,
          }));
      }
    } catch (e) {
      console.error("Billbee item load failed:", e);
    }
  }

  // Extract ZIP for tracking URL
  const zipMatch = (shipment.shipping_address || "").match(/\b(\d{5})\b/);
  const zip = zipMatch ? zipMatch[1] : "";

  const trackingUrl = `https://tracking.purgruen.de/t?order=${encodeURIComponent(shipment.order_number)}&zip=${zip}`;

  // Render email
  const statusLabel = getStatusLabel(shipment.status);
  const { subject, html } = renderTrackingEmail({
    trigger,
    orderNumber: shipment.order_number,
    trackingNumber: shipment.tracking_number || "",
    customerName: shipment.customer_name || "Kunde",
    shippingAddress: shipment.shipping_address || "",
    statusDetails: trigger === "problem" ? statusLabel.description : undefined,
    items,
    trackingUrl,
  });

  // Send via Resend
  let resendMessageId: string | null = null;
  let sendStatus: "sent" | "failed" = "sent";
  let sendError: string | null = null;

  const resendApiKey = Deno.env.get("RESEND_API_KEY");
  if (resendApiKey) {
    try {
      const resend = new Resend(resendApiKey);
      const result = await resend.emails.send({
        from: FROM_EMAIL,
        to: [shipment.customer_email],
        subject,
        html,
      });
      resendMessageId = result.data?.id || null;
    } catch (e) {
      console.error("Resend send failed:", e);
      sendStatus = "failed";
      sendError = e instanceof Error ? e.message : String(e);
    }
  } else {
    console.log("RESEND_API_KEY not set, skipping email send");
    sendStatus = "failed";
    sendError = "RESEND_API_KEY not configured";
  }

  // Check if a failed entry already exists for retry
  const { data: existing } = await supabase
    .from("tracking_notifications")
    .select("id, attempt_count")
    .eq("shipment_id", shipmentId)
    .eq("trigger", trigger)
    .eq("status", "failed")
    .order("created_at", { ascending: false })
    .limit(1)
    .single();

  if (existing && sendStatus === "sent") {
    // Upgrade existing failed entry to sent
    await supabase
      .from("tracking_notifications")
      .update({
        status: "sent",
        resend_message_id: resendMessageId,
        error: null,
        attempt_count: existing.attempt_count + 1,
      })
      .eq("id", existing.id);
  } else if (existing && sendStatus === "failed") {
    // Update attempt count
    await supabase
      .from("tracking_notifications")
      .update({
        attempt_count: existing.attempt_count + 1,
        error: sendError,
      })
      .eq("id", existing.id);
  } else {
    // New entry
    await supabase.from("tracking_notifications").insert({
      shipment_id: shipmentId,
      trigger,
      email_to: shipment.customer_email,
      resend_message_id: resendMessageId,
      status: sendStatus,
      error: sendError,
      attempt_count: 1,
    });
  }

  return new Response(
    JSON.stringify({ success: sendStatus === "sent", messageId: resendMessageId }),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
});
