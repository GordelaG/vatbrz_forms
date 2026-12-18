import rawPositions from "../../atc-positions.json";

export interface AtcPosition {
  callsign: string;
  name: string;
  freq: string;
}

export const ATC_POSITIONS: readonly AtcPosition[] =
  rawPositions as AtcPosition[];

export function normalizeQuery(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();
}

export function searchAtcPositions(
  query: string,
  limit = 8,
  positions: readonly AtcPosition[] = ATC_POSITIONS,
): AtcPosition[] {
  const normalized = normalizeQuery(query);
  if (!normalized) return [];

  const callsignPrefix: AtcPosition[] = [];
  const callsignContains: AtcPosition[] = [];
  const nameWordPrefix: AtcPosition[] = [];
  const nameContains: AtcPosition[] = [];

  for (const pos of positions) {
    const cs = pos.callsign.toLowerCase();
    const name = normalizeQuery(pos.name);

    if (cs.startsWith(normalized)) {
      callsignPrefix.push(pos);
    } else if (cs.includes(normalized)) {
      callsignContains.push(pos);
    } else if (
      name.startsWith(normalized) ||
      name.includes(" " + normalized)
    ) {
      nameWordPrefix.push(pos);
    } else if (name.includes(normalized)) {
      nameContains.push(pos);
    }
  }

  return [
    ...callsignPrefix,
    ...callsignContains,
    ...nameWordPrefix,
    ...nameContains,
  ].slice(0, limit);
}
