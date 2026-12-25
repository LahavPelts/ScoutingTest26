// Author: Lahav Pelts
// EPA ratings from Statbotics (https://www.statbotics.io). Needs internet; the rest of the app doesn't.

export interface TeamEpa {
  total: number;
  auto: number;
  teleop: number;
}

const YEAR = 2025; // Reefscape
const PAGE = 1000;

// A rating is either a plain number or an object with its mean
const rating = (value: any): number | null => {
  const n = typeof value === 'object' && value !== null ? value.mean : value;
  return typeof n === 'number' && Number.isFinite(n) ? n : null;
};

/** Read one team from the response, or null if the ratings aren't where we expect them. */
export const parseTeamEpa = (row: any): TeamEpa | null => {
  const parts = row?.epa?.breakdown ?? {};
  const total = rating(parts.total_points) ?? rating(row?.epa?.total_points) ?? rating(row?.epa_total);
  const auto = rating(parts.auto_points) ?? rating(row?.epa_auto);
  const teleop = rating(parts.teleop_points) ?? rating(row?.epa_teleop);
  return total === null || auto === null || teleop === null ? null : { total, auto, teleop };
};

/** EPA by team number. Throws if Statbotics can't be reached or its format has changed. */
export const fetchEPAData = async (): Promise<Record<string, TeamEpa>> => {
  const map: Record<string, TeamEpa> = {};
  for (let offset = 0; ; offset += PAGE) {
    const response = await fetch(`https://api.statbotics.io/v3/team_years?year=${YEAR}&limit=${PAGE}&offset=${offset}`);
    if (!response.ok) throw new Error(`Statbotics answered with an error (${response.status})`);
    const rows: any[] = await response.json();
    for (const row of rows) {
      const epa = parseTeamEpa(row);
      if (epa) map[String(row.team)] = epa;
    }
    if (rows.length < PAGE) break;
  }
  if (Object.keys(map).length === 0) throw new Error('Statbotics sent no ratings this app can read');
  return map;
};
