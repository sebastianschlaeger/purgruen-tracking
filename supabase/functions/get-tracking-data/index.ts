import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { corsHeaders } from "../_shared/auth.ts";
import { billbeeGet } from "../_shared/billbee-client.ts";

// Simple in-memory rate limiter
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();
const RATE_LIMIT = 20; // requests per minute
const RATE_WINDOW = 60_000; // 1 minute

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_WINDOW });
    return true;
  }
  entry.count++;
  return entry.count <= RATE_LIMIT;
}

function extractZip(address: string): string | null {
  const match = address.match(/\b(\d{5})\b/);
  return match ? match[1] : null;
}

interface BillbeeOrderItem {
  Product?: { Title?: string };
  Quantity?: number;
}

interface BillbeeOrderResponse {
  Data?: {
    OrderItems?: BillbeeOrderItem[];
  };
}

Deno.serve(async (req: Request) => {
  // CORS preflight
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const url = new URL(req.url);
  const orderNumber = url.searchParams.get("order");
  const zip = url.searchParams.get("zip");

  if (!orderNumber || !zip) {
    return new Response(
      JSON.stringify({ error: "order and zip parameters required" }),
      { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  // Rate limiting
  const clientIp = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (!checkRateLimit(clientIp)) {
    return new Response(
      JSON.stringify({ error: "Too many requests. Please try again later." }),
      { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL")!,
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
  );

  // Find shipments for this order
  const { data: shipments, error: shipErr } = await supabase
    .from("shipments")
    .select("id, order_number, tracking_number, customer_name, customer_email, shipping_address, status, status_details, billbee_order_id")
    .eq("order_number", orderNumber)
    .eq("sales_channel", "shopify");

  if (shipErr || !shipments || shipments.length === 0) {
    return new Response(
      JSON.stringify({ error: "Bestellung nicht gefunden. Bitte ueberpruefe deine Daten." }),
      { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  // Validate ZIP against shipping address
  const firstShipment = shipments[0];
  const addressZip = extractZip(firstShipment.shipping_address || "");
  if (!addressZip || addressZip !== zip) {
    return new Response(
      JSON.stringify({ error: "Bestellung nicht gefunden. Bitte ueberpruefe deine Daten." }),
      { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }

  // Get tracking history for all shipments
  const shipmentIds = shipments.map((s: any) => s.id);
  const { data: history } = await supabase
    .from("tracking_history")
    .select("shipment_id, status, status_details, dhl_event_timestamp, dhl_raw_data, created_at")
    .in("shipment_id", shipmentIds)
    .order("dhl_event_timestamp", { ascending: false });

  // Load order items from Billbee
  let items: { title: string; quantity: number }[] = [];
  const billbeeOrderId = firstShipment.billbee_order_id;
  if (billbeeOrderId) {
    try {
      const orderData = await billbeeGet<BillbeeOrderResponse>(`/orders/${billbeeOrderId}`);
      if (orderData?.Data?.OrderItems) {
        items = orderData.Data.OrderItems
          .filter((item: BillbeeOrderItem) => item.Product?.Title)
          .map((item: BillbeeOrderItem) => ({
            title: item.Product!.Title!,
            quantity: item.Quantity || 1,
          }));
      }
    } catch (e) {
      console.error("Failed to load Billbee order items:", e);
      // Non-critical, continue without items
    }
  }

  // Build response
  const result = shipments.map((shipment: any) => {
    const shipmentHistory = (history || [])
      .filter((h: any) => h.shipment_id === shipment.id)
      .map((h: any) => ({
        status: h.status,
        description: h.status_details,
        timestamp: h.dhl_event_timestamp,
        ...(h.dhl_raw_data?.location && { location: h.dhl_raw_data.location }),
      }));

    return {
      order_number: shipment.order_number,
      tracking_number: shipment.tracking_number,
      status: shipment.status,
      status_details: shipment.status_details,
      customer_name: shipment.customer_name,
      shipping_address: shipment.shipping_address,
      items,
      timeline: shipmentHistory,
    };
  });

  // Log visit (fire and forget)
  supabase
    .from("tracking_page_visits")
    .insert({
      shipment_id: firstShipment.id,
      user_agent: req.headers.get("user-agent"),
      referrer: req.headers.get("referer"),
    })
    .then(() => {});

  return new Response(
    JSON.stringify(result.length === 1 ? result[0] : result),
    { status: 200, headers: { ...corsHeaders, "Content-Type": "application/json" } }
  );
});
