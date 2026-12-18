import { getDictionarySync } from "@/lib/i18n";

export const ATC_RATINGS = [
  "Excelente / Excellent",
  "Bom / Good",
  "Regular",
  "Ruim / Bad",
] as const;

export type AtcReport = {
  cid: string;
  name: string;
  email: string;
  controllerName: string;
  controllerCid: string;
  position: string;
  date: string;
  time: string;
  rating: string;
  comments: string;
};

export type ReportErrors = Partial<Record<keyof AtcReport, string>>;

export const emptyReport: AtcReport = {
  cid: "",
  name: "",
  email: "",
  controllerName: "",
  controllerCid: "",
  position: "",
  date: "",
  time: "",
  rating: "",
  comments: "",
};

// Constraints verified against the official VATBRZ Google Form.
export function validateAtcReport(input: unknown, lang = "pt-br") {
  const data = { ...emptyReport };
  const errors: ReportErrors = {};
  const messages = getDictionarySync(lang).atcReport.errors;
  const source =
    input && typeof input === "object"
      ? (input as Record<string, unknown>)
      : {};
  for (const key of Object.keys(data) as (keyof AtcReport)[]) {
    data[key] = typeof source[key] === "string" ? source[key].trim() : "";
  }
  data.position = data.position.toUpperCase();
  const cidInRange = (value: string, max: number) =>
    /^\d{6,7}$/.test(value) && Number(value) >= 800000 && Number(value) <= max;
  if (!cidInRange(data.cid, 3000000)) errors.cid = messages.cid;
  if (data.name.length < 2 || data.name.length > 120)
    errors.name = messages.name;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) || data.email.length > 254)
    errors.email = messages.email;
  if (data.controllerName.length > 120)
    errors.controllerName = messages.controllerName;
  if (data.controllerCid && !cidInRange(data.controllerCid, 2100000))
    errors.controllerCid = messages.controllerCid;
  if (
    !/^[A-Z0-9]{2,}_[A-Z0-9_]+$/.test(data.position) ||
    data.position.length > 40
  )
    errors.position = messages.position;
  const date = new Date(data.date + "T00:00:00Z");
  if (
    !/^\d{4}-\d{2}-\d{2}$/.test(data.date) ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== data.date
  )
    errors.date = messages.date;
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(data.time))
    errors.time = messages.time;
  if (!ATC_RATINGS.some((value) => value === data.rating))
    errors.rating = messages.rating;
  if (data.comments.length < 3 || data.comments.length > 5000)
    errors.comments = messages.comments;
  return { data, errors, valid: Object.keys(errors).length === 0 };
}
