import formsConfig from "../../forms.config.json";
import type { AtcReport } from "./atc-report";

export const ATC_REPORT_ENDPOINT = formsConfig.atcReport.endpoint;
export const ATC_REPORT_PAGE_HISTORY = formsConfig.atcReport.pageHistory;
export const COMMON_POSITIONS = formsConfig.atcReport.commonPositions;
export const PORTAL_LINKS = formsConfig.links;

const entries = formsConfig.atcReport.entries;

export function toGoogleForm(data: AtcReport) {
  const [year, month, day] = data.date.split("-");
  const [hour, minute] = data.time.split(":");
  return new URLSearchParams({
    fvv: "1",
    pageHistory: ATC_REPORT_PAGE_HISTORY,
    [entries.cid]: data.cid,
    [entries.name]: data.name,
    [entries.email]: data.email,
    [entries.controllerName]: data.controllerName,
    [entries.controllerCid]: data.controllerCid,
    [entries.position]: data.position,
    [`${entries.date}_year`]: year,
    [`${entries.date}_month`]: month,
    [`${entries.date}_day`]: day,
    [`${entries.time}_hour`]: hour,
    [`${entries.time}_minute`]: minute,
    [entries.rating]: data.rating,
    [entries.comments]: data.comments,
  });
}

/**
 * Submits once directly to Google Forms in `no-cors` mode (required for static
 * hosting without a proxy server). Google Forms does not send CORS headers, so
 * the browser receives an opaque response and cannot inspect the HTML body.
 */
export async function submitAtcReport(
  data: AtcReport,
  fetchImpl: typeof fetch = fetch,
): Promise<{ sentAt: string }> {
  await fetchImpl(ATC_REPORT_ENDPOINT, {
    method: "POST",
    mode: "no-cors",
    cache: "no-store",
    body: toGoogleForm(data),
    signal: AbortSignal.timeout(15000),
  });
  return { sentAt: new Date().toISOString() };
}
