interface StatusLabel {
  label: string;
  description: string;
  icon: string;
  color: string;
}

const STATUS_LABELS: Record<string, StatusLabel> = {
  pending: {
    label: "Wird vorbereitet",
    description: "Deine Bestellung wird gerade fuer den Versand vorbereitet.",
    icon: "📋",
    color: "gray",
  },
  in_transit: {
    label: "Unterwegs",
    description: "Dein Paket ist unterwegs zu dir.",
    icon: "📦",
    color: "orange",
  },
  out_for_delivery: {
    label: "In Zustellung",
    description: "Dein Paket wird heute zugestellt.",
    icon: "🚚",
    color: "blue",
  },
  delivered: {
    label: "Zugestellt",
    description: "Dein Paket wurde erfolgreich zugestellt.",
    icon: "✅",
    color: "green",
  },
  awaiting_pickup: {
    label: "Bereit zur Abholung",
    description: "Dein Paket liegt zur Abholung bereit.",
    icon: "📬",
    color: "blue",
  },
  failed_attempt: {
    label: "Zustellversuch fehlgeschlagen",
    description: "Der Zustellversuch war leider nicht erfolgreich. Bitte kontaktiere uns, falls du Hilfe benoetigst.",
    icon: "⚠️",
    color: "red",
  },
  damaged: {
    label: "Beschaedigt",
    description: "Es gab leider ein Problem mit deiner Sendung. Bitte kontaktiere uns unter info@purgruen.de.",
    icon: "⚠️",
    color: "red",
  },
  lost: {
    label: "Verloren",
    description: "Deine Sendung konnte leider nicht zugestellt werden. Bitte kontaktiere uns unter info@purgruen.de.",
    icon: "⚠️",
    color: "red",
  },
  returned: {
    label: "Zurueckgesendet",
    description: "Deine Sendung wurde an uns zurueckgesendet. Bitte kontaktiere uns unter info@purgruen.de.",
    icon: "↩️",
    color: "red",
  },
  unknown: {
    label: "Status unbekannt",
    description: "Der aktuelle Status deiner Sendung ist nicht verfuegbar.",
    icon: "❓",
    color: "gray",
  },
};

export function getStatusLabel(status: string): StatusLabel {
  return STATUS_LABELS[status] || STATUS_LABELS.unknown;
}

export function getEmailSubject(trigger: string, orderNumber: string): string {
  const subjects: Record<string, string> = {
    shipped: "Deine Bestellung ist unterwegs!",
    out_for_delivery: "Dein Paket wird heute zugestellt!",
    delivered: "Dein Paket wurde zugestellt!",
    problem: `Info zu deiner Sendung ${orderNumber}`,
  };
  return subjects[trigger] || `Update zu deiner Bestellung ${orderNumber}`;
}

export function getEmailHeadline(trigger: string): string {
  const headlines: Record<string, string> = {
    shipped: "Deine Bestellung ist unterwegs!",
    out_for_delivery: "Dein Paket wird heute zugestellt!",
    delivered: "Dein Paket wurde zugestellt!",
    problem: "Info zu deiner Sendung",
  };
  return headlines[trigger] || "Update zu deiner Bestellung";
}

export function getEmailMessage(trigger: string, statusDetails?: string): string {
  const messages: Record<string, string> = {
    shipped: "Wir haben deine Bestellung an DHL uebergeben.",
    out_for_delivery: "Dein Paket ist in Zustellung und kommt heute an.",
    delivered: "Deine Bestellung wurde erfolgreich an dich geliefert.",
    problem: statusDetails
      ? `Es gibt ein Update zu deiner Sendung: ${statusDetails}`
      : "Es gibt ein Update zu deiner Sendung. Bitte kontaktiere uns bei Fragen.",
  };
  return messages[trigger] || "Es gibt ein Update zu deiner Bestellung.";
}

export function getEmailIcon(trigger: string): string {
  const icons: Record<string, string> = {
    shipped: "📦",
    out_for_delivery: "🚚",
    delivered: "✅",
    problem: "⚠️",
  };
  return icons[trigger] || "📦";
}

export function mapStatusToTrigger(status: string): string | null {
  if (status === "in_transit") return "shipped";
  if (status === "out_for_delivery") return "out_for_delivery";
  if (status === "delivered") return "delivered";
  if (["failed_attempt", "damaged", "lost", "returned"].includes(status)) return "problem";
  return null;
}
