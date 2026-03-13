-- Tracking notifications log
CREATE TABLE IF NOT EXISTS public.tracking_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id UUID NOT NULL REFERENCES public.shipments(id) ON DELETE CASCADE,
  trigger TEXT NOT NULL CHECK (trigger IN ('shipped', 'out_for_delivery', 'delivered', 'problem')),
  email_to TEXT NOT NULL,
  resend_message_id TEXT,
  status TEXT NOT NULL CHECK (status IN ('sent', 'failed')),
  error TEXT,
  attempt_count INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Only one successful notification per (shipment, trigger)
CREATE UNIQUE INDEX idx_tracking_notifications_unique
  ON public.tracking_notifications(shipment_id, trigger)
  WHERE status = 'sent';

-- Fast lookup by shipment
CREATE INDEX idx_tracking_notifications_shipment
  ON public.tracking_notifications(shipment_id);

-- RLS
ALTER TABLE public.tracking_notifications ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access for tracking_notifications"
  ON public.tracking_notifications
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');

-- Tracking page visits analytics
CREATE TABLE IF NOT EXISTS public.tracking_page_visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shipment_id UUID NOT NULL REFERENCES public.shipments(id) ON DELETE CASCADE,
  visited_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  user_agent TEXT,
  referrer TEXT
);

CREATE INDEX idx_tracking_page_visits_shipment
  ON public.tracking_page_visits(shipment_id);

ALTER TABLE public.tracking_page_visits ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Service role full access for tracking_page_visits"
  ON public.tracking_page_visits
  USING (auth.role() = 'service_role')
  WITH CHECK (auth.role() = 'service_role');
