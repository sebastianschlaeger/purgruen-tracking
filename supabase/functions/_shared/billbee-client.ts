// Shared Billbee API client
// Centralizes auth, fetch, JSON parsing, and error handling for all Billbee API calls.

export const BILLBEE_API_URL = "https://api.billbee.io/api/v1";

// ============= Custom Error Classes =============

export class BillbeeApiError extends Error {
  constructor(public status: number, public body: string) {
    super(`Billbee API error: ${status} - ${body}`);
    this.name = "BillbeeApiError";
  }
}

export class BillbeeAuthError extends BillbeeApiError {
  constructor(status: number, body: string) {
    super(status, body);
    this.name = "BillbeeAuthError";
  }
}

export class BillbeeRateLimitError extends BillbeeApiError {
  constructor(body: string) {
    super(429, body);
    this.name = "BillbeeRateLimitError";
  }
}

// ============= Auth Headers =============

export function getBillbeeHeaders(): Record<string, string> {
  const email = Deno.env.get("BILLBEE_EMAIL");
  const password = Deno.env.get("BILLBEE_PASSWORD");
  const apiKey = Deno.env.get("BILLBEE_API_KEY");

  if (!email || !password || !apiKey) {
    throw new Error("Billbee credentials not configured (BILLBEE_EMAIL, BILLBEE_PASSWORD, BILLBEE_API_KEY)");
  }

  return {
    Authorization: "Basic " + btoa(`${email}:${password}`),
    "X-Billbee-Api-Key": apiKey,
    "Content-Type": "application/json",
  };
}

// ============= Response Handler =============

async function handleResponse<T>(response: Response): Promise<T | null> {
  if (response.ok) {
    return await response.json() as T;
  }

  const body = await response.text();

  if (response.status === 404) {
    return null;
  }

  if (response.status === 401 || response.status === 403) {
    throw new BillbeeAuthError(response.status, body);
  }

  if (response.status === 429) {
    throw new BillbeeRateLimitError(body);
  }

  throw new BillbeeApiError(response.status, body);
}

// ============= API Methods =============

export async function billbeeGet<T>(path: string): Promise<T | null> {
  const headers = getBillbeeHeaders();
  const response = await fetch(`${BILLBEE_API_URL}${path}`, { headers });
  return handleResponse<T>(response);
}

export async function billbeePut<T>(path: string, body: unknown): Promise<T | null> {
  const headers = getBillbeeHeaders();
  const response = await fetch(`${BILLBEE_API_URL}${path}`, {
    method: "PUT",
    headers,
    body: JSON.stringify(body),
  });
  return handleResponse<T>(response);
}
