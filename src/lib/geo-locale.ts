import type { Lang } from "./i18n";

export const BRAZIL_TIMEZONES = new Set<string>([
  "America/Araguaina",
  "America/Bahia",
  "America/Belem",
  "America/Boa_Vista",
  "America/Campo_Grande",
  "America/Cuiaba",
  "America/Eirunepe",
  "America/Fortaleza",
  "America/Maceio",
  "America/Manaus",
  "America/Noronha",
  "America/Porto_Velho",
  "America/Recife",
  "America/Rio_Branco",
  "America/Santarem",
  "America/Sao_Paulo",
  "Brazil/Acre",
  "Brazil/DeNoronha",
  "Brazil/East",
  "Brazil/West",
]);

const GENERIC_UTC_ZONES = new Set<string>([
  "UTC",
  "Etc/UTC",
  "Etc/GMT",
  "GMT",
  "Etc/Universal",
  "Universal",
]);

export const GEO_ENDPOINTS = [
  "https://api.country.is/",
  "https://get.geojs.io/v1/ip/country.json",
] as const;

export function parseQueryLang(search: string): Lang | null {
  try {
    const params = new URLSearchParams(search);
    const raw = params.get("lang")?.trim().toLowerCase();
    if (raw === "pt-br" || raw === "pt") return "pt-br";
    if (raw === "en") return "en";
    return null;
  } catch {
    return null;
  }
}

export function langFromCountryCode(country: unknown): Lang | null {
  if (typeof country !== "string") return null;
  const code = country.trim().toUpperCase();
  if (!/^[A-Z]{2}$/.test(code)) return null;
  return code === "BR" ? "pt-br" : "en";
}

export function detectLocaleFallback(options?: {
  timeZone?: string | null;
  languages?: readonly string[];
}): Lang {
  const tz = options?.timeZone?.trim();
  if (tz) {
    if (BRAZIL_TIMEZONES.has(tz)) return "pt-br";
    if (!GENERIC_UTC_ZONES.has(tz)) return "en";
  }

  const langs = options?.languages ?? [];
  for (const entry of langs) {
    const normalized = String(entry ?? "")
      .trim()
      .toLowerCase();
    if (!normalized) continue;
    if (normalized === "pt-br" || normalized === "pt") return "pt-br";
    return "en";
  }

  return "en";
}

interface GeoFetchOptions {
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

async function fetchCountryCode(
  endpoint: string,
  { fetchImpl = fetch, timeoutMs = 1200 }: GeoFetchOptions,
): Promise<string | null> {
  const controller =
    typeof AbortController !== "undefined" ? new AbortController() : undefined;
  const timer = controller
    ? setTimeout(() => controller.abort(), timeoutMs)
    : undefined;

  try {
    const response = await fetchImpl(endpoint, {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
      signal: controller?.signal,
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { country?: unknown } | null;
    return typeof data?.country === "string" ? data.country : null;
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export async function detectVisitorLang(options?: {
  search?: string;
  timeZone?: string | null;
  languages?: readonly string[];
  fetchImpl?: typeof fetch;
  endpoints?: readonly string[];
  primaryTimeoutMs?: number;
  fallbackTimeoutMs?: number;
}): Promise<Lang> {
  const queryLang = options?.search ? parseQueryLang(options.search) : null;
  if (queryLang) return queryLang;

  const endpoints = options?.endpoints ?? GEO_ENDPOINTS;
  const fetchImpl =
    options?.fetchImpl ?? (typeof fetch === "function" ? fetch : undefined);

  if (fetchImpl) {
    for (let i = 0; i < endpoints.length; i++) {
      const timeoutMs =
        i === 0
          ? (options?.primaryTimeoutMs ?? 1200)
          : (options?.fallbackTimeoutMs ?? 900);
      const country = await fetchCountryCode(endpoints[i], {
        fetchImpl,
        timeoutMs,
      });
      const lang = langFromCountryCode(country);
      if (lang) return lang;
    }
  }

  const timeZone =
    options?.timeZone !== undefined
      ? options.timeZone
      : (() => {
          try {
            return Intl.DateTimeFormat().resolvedOptions().timeZone;
          } catch {
            return undefined;
          }
        })();

  const languages =
    options?.languages !== undefined
      ? options.languages
      : typeof navigator !== "undefined"
        ? navigator.languages?.length
          ? navigator.languages
          : navigator.language
            ? [navigator.language]
            : []
        : [];

  return detectLocaleFallback({ timeZone, languages });
}
